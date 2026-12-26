# ARCHITECTURE — vana

The **as-built** description of the system. For the design rationale and the
decision log see [`PLAN.md`](PLAN.md); for the artistic rubric the agents apply
see [`identity/DNA.md`](identity/DNA.md).

vana is a local, interval-driven agent that generates web artworks in the
y-a-v-a artistic DNA, has each one graded by an independent AI jury, gates on a
hard human approval, and publishes the approved subset to `vana.y-a-v-a.org`.
The harness encodes **no taste of its own** — it *applies* `identity/DNA.md`.

## The loop

```
              identity/DNA.md  +  catalogue.json   (operating system + dedup corpus)
                                    │
                                    ▼
        GENERATOR — Claude Opus (Agent SDK)         writes a self-contained candidate:
        VANA_ANTHROPIC_API_KEY (first-party API)     index.html + motivation.md + meta.json
                                    │
                                    ▼
        JURY — models.jury.provider                  applies DNA §8 → gates + 0–5 scores
        anthropic (Opus, current) | openrouter       (harness computes weighting + verdict)
                                    │
                 reject / gate-fail │ strong | borderline
            ┌───────────────────────┴───────────────────────┐
            ▼                                                ▼
   workspace/rejected/<id>                         workspace/pending/<id>
   (archived, discarded)                           + auto git commit & push
                                                            │
                                                            ▼
                          EMAIL (authenticated SMTP, agent@vincentbruijn.nl)
                          → Tailscale link to the local approval dashboard
                                                            │
                                            Vincent opens on iOS/Mac over Tailscale
                                                            ▼
                          APPROVAL DASHBOARD (local node:http server, port 4737)
                          renders the work (iframe) + motivation + jury verdict
                          [ Approve ]                       [ Reject ]
                              │                                 │
                              ▼                                 ▼
                  workspace/published/<id>            workspace/rejected/<id>
                  + git commit & push                + git commit & push
                              │
                              ▼
        push to GitHub → Vercel (native Git integration) → build:site → vana.y-a-v-a.org
                          (serves only published/, assembled minus jury.json)
```

### Loop control (time-budgeted, loop-until-pass)

Each wake runs until a candidate passes **or** a budget is hit:

```
wake:
  start a 20-min wall-clock timer and the cost meter
  repeat:
    generate candidate           (~3-4 min, ~$0.37-0.79 Opus)
    jury candidate               (~15s, ~$0.23 Opus medium; ~$0.02 MiniMax)
    if passes gate  → pending/, commit+push, email, STOP
    if time budget exceeded → STOP (nothing this wake)
    if $ fuse tripped → STOP
    else → archive to rejected/, continue
  sleep until the next wake (every 48h)
```

## Components (`src/`)

| Module | Responsibility |
|---|---|
| `config.ts` | Loads `vana.config.json` (zod-validated, absolute paths) + secrets/SMTP from env |
| `dna.ts` | Reads `identity/DNA.md` — the operating system for both agents |
| `catalogue.ts` | `catalogue.json`: living index seeded from DNA §7; `catalogueDigest()` for prompts, `upsertEntry()` for lifecycle; G6 dedup source |
| `ids.ts` | `slugify` + `makeId` → candidate id `<UTC-date>-<title-slug>` |
| `generator.ts` | Runs Opus via the Agent SDK (`claude_code` preset + DNA appended, Read/Write tools, `cwd`-scoped) to write the candidate; prompt = DNA + catalogue digest + **recent artist guidance**; `validateSelfContained()` blocks any external request; returns provider-accurate `total_cost_usd` |
| `guidance.ts` | `identity/guidance.md` — artist guidance accumulated from reject-with-note. The **generator** reads recent entries each round and heeds them; the **jury never reads it**. Human-editable. |
| `jury.ts` | One tool-less model call applying DNA §8, to Claude (Agent SDK) or OpenRouter (JSON mode) per `models.jury.provider`; returns the verdict and its cost; the **model supplies gate booleans + 0–5 scores**, the **harness computes** weighting (§8.2), gate-first logic and thresholds (§8.1/§8.3), and the verdict |
| `cost.ts` | `CostMeter` (persists daily spend to `.vana-state.json`); OpenRouter pricing lookup; `fuseCheck` (per-wake + per-day ceilings) |
| `loop.ts` | `runWake()` — the orchestration above; routes to pending/rejected; writes `jury.json`; upserts the catalogue; `npm run once` entrypoint |
| `git.ts` | Scoped stage (`workspace/` + `catalogue.json`) + commit + optional push; tolerant of an empty commit |
| `smtp.ts` | Dependency-free SMTP-over-implicit-TLS (465) client: RFC 2047 subject, base64 body, 20s timeout, AUTH LOGIN |
| `notify.ts` | `buildEmail()` + `sendCandidateEmail()`; the email is the ping, the dashboard is the gate (the loop never reads an inbox) |
| `dashboard.ts` | `node:http` server: lists `pending/`, renders a candidate (work iframe + motivation + jury), Approve / Reject (**optional learning note**) / **Refine** (feedback textarea); status pages for decided candidates; serves `/work` |
| `promote.ts` | `decide(id, approve|reject, {note})` — moves pending→published/rejected, updates the catalogue, commits + pushes. On reject-with-note, saves `rejection.md` and appends the note to `guidance.md`. **Approve is the only writer to `published/`.** |
| `refine.ts` | `runRefine(id, feedback)` — the agent reworks a pending candidate **in place** from human feedback, re-juries it, logs the feedback (`refinements.md`), commits + pushes, emails. Stays in `pending/` for the gate; serialized with the wake via the lock; respects the $ fuse |
| `lock.ts` | tiny in-process mutex (`withLock`) so a refine and a scheduled wake never run at once |
| `site.ts` | `buildSite()` — assembles `dist-site/` for Vercel; copies per-work `index.html` + `motivation.md` + `meta.json` + WebP thumbnails, **never `jury.json`** (nor the full-size PNG); writes the catalogue index with lazy-loaded, `srcset`-responsive, content-hash cache-busted thumbnails |
| `screenshot.ts` | Headless Chrome over CDP: captures each published work into a drawn browser frame (`screenshot.png`, 1280×800, the archival master) and has Chrome downscale + encode `screenshot-{480,960}.webp` for the catalogue. Runs on approve (best-effort) and via `npm run screenshots` |
| `daemon.ts` | The long-running process: serves the dashboard continuously **and** self-schedules wakes; launchd target |

Pure logic (ids, self-containment, weighting/thresholds, JSON extraction, email
and SMTP message building, rendering, site assembly) is unit-tested with
`node:test` + `node:assert` — no test framework dependency. `npm test`.

## Data & lifecycle

```
workspace/
  .work/<tmp>/      generator staging (unique mkdtemp; gitignored)
  pending/<id>/     awaiting human approval   { index.html, motivation.md, meta.json, jury.json }
  published/<id>/   approved (served publicly){ index.html, motivation.md, meta.json, jury.json,
                                                screenshot.png, screenshot-480.webp, screenshot-960.webp }
  rejected/<id>/    archived, discarded       { index.html, motivation.md, meta.json, jury.json }
catalogue.json      every work + status (historical | pending | published | rejected)
.vana-state.json    daily $ spend for the fuse (gitignored)
```

A candidate is built in `.work/`, juried, then atomically `rename`d into
`pending/` or `rejected/`. Approval renames `pending/`→`published/`. The repo is
the source of truth; the public site is the *assembled, approved* subset.

## Process model

There are two ways a wake runs, and they are **separate OS processes**:

- **The daemon** (`daemon.ts`, under launchd) — one persistent process that
  **owns the dashboard** (binds port 4737) and self-schedules wakes. An
  in-process flag prevents it overlapping its *own* wakes.
- **`npm run once`** — a short-lived process that runs a single wake and exits.
  It does **not** start a dashboard (no port binding), so it never clashes with
  the daemon's gateway.

They are independent processes that share on-disk state (the git repo,
`catalogue.json`, `.vana-state.json`). If a manual `once` is fired in the same
~4-minute window as a scheduled daemon wake, they can race on the git
index/push and those files (symptom: a git `index.lock` or a rejected push in
one of them — recoverable, not corrupting). The window is small (the daemon
wakes a few minutes at a time); `npm run status` shows whether a wake is in flight.
A cross-process lockfile would make this airtight but was judged unnecessary.

## The two agents (division of labour)

The generator is `claude-opus-5-6` (via the Agent SDK, which gives it a real
file-writing tool loop). The jury is one structured call with no tools, to the
provider selected by `models.jury.provider` in `vana.config.json`:

- `anthropic` (current, since 2026-12-19): `claude-opus-5-5` at medium effort, on
  Vana's own key, in a fresh session that shares nothing with the generator's.
- `openrouter`: `minimax/minimax-m3`, a different vendor.

The original design was **two vendors, always**, so no model grades its own
output. The `anthropic` jury suspends that: generator and jury then come from the
same vendor and model family (Opus 5.6 and Opus 5.5). See [Switching the jury](README.md#switching-the-jury). Crucially the jury only supplies *judgements*; all arithmetic and the pass/fail decision
are computed deterministically in `jury.ts`, so the gate is testable and not at
the mercy of a model doing weighted sums.

Cost: generation is ~$0.37–0.79/work; a verdict is ~$0.23 on the Opus jury and
~$0.02 on MiniMax. At one wake an hour the $50/day fuse can trip before the day is
out; later wakes then stop at once until the next UTC day.

## Budget, scheduling, resilience

- **Time budget:** 20 min wall-clock per wake (loop-until-pass within it).
- **$ fuse:** $5/wake and $50/day, computed from real token usage (`total_cost_usd`
  for the generator, and for an `anthropic` jury, OpenRouter pricing × usage for an `openrouter` one). A trip stops the wake.
- **Schedule:** every 48 hours (`interval` in `vana.config.json`), via the
  daemon's own timer. Counted from the end of the previous wake, or from a restart.
- **Resilience:** launchd `RunAtLoad` + `KeepAlive` restart the daemon on crash
  and on reboot. Secrets reach it from `~/.config/vana/secrets.env`; the plist
  also runs `zsh -lc`, so `.zshenv` is sourced for anything not in that file.

## Configuration & secrets

- `vana.config.json` — interval, work budget, `$` fuse, model ids + jury provider, lifecycle
  paths, `thresholds`, dashboard port + tailnet host, email recipient, git remote/branch.
- Secrets from `~/.config/vana/secrets.env` (chmod 600, loaded with override so it
  beats `.zshenv`; path overridable via `VANA_SECRETS_FILE`) or the environment:
  `VANA_ANTHROPIC_API_KEY` (generator and `anthropic` jury — a Vana-only key, passed to the Agent SDK
  subprocess as `ANTHROPIC_API_KEY` with `ANTHROPIC_BASE_URL`/`ANTHROPIC_AUTH_TOKEN`
  stripped and `settingSources: []`, so it always hits the first-party API),
  `OPENROUTER_API_KEY` (`openrouter` jury), and `ONI_MAIL_SERVER` / `ONI_MAIL_ADDRESS` /
  `ONI_MAIL_PASSWORD` (SMTP, port 465). No secrets in the repo or the plist.

## Infrastructure

- **Host:** a Mac Mini ("the-machine"); `node` at `/usr/local/bin/node`, run with `tsx`.
- **Reachability:** the dashboard is private behind **Tailscale** (no auth of its
  own — the tailnet is the perimeter); reached at `the-machine.taile14d0c.ts.net:4737`.
- **Email:** authenticated SMTP from `agent@vincentbruijn.nl` via `mail.oni.nl:465`.
- **Publish:** GitHub (`y-a-v-a/vana`) → Vercel native Git integration
  (build `npm run build:site`, output `dist-site`) → `vana.y-a-v-a.org`.

## Operating it

| Command | Purpose |
|---|---|
| `npm run check` | typecheck + tests (incl. hermetic dashboard smoke) + `build:site` — the CI gate; run after any change |
| `npm test` / `npm run typecheck` | the unit suite / type check alone |
| `npm run test:live` | opt-in: one real call to the configured jury (~$0.23 Opus, ~$0.02 MiniMax) to verify the live contract — run after touching the jury |
| `npm run once` | run one wake now, on demand |
| `npm run status` | health: launchd state, dashboard, recent wakes, today's spend, pending |
| `npm run daemon:start` / `:stop` / `:restart` | launchd lifecycle (restart after a code change) |
| `npm run daemon:logs` | tail the live log |
| `npm run build:site` | assemble `dist-site/` locally |
| `npm run screenshots` | backfill missing screenshots + thumbnails (`-- --force` recaptures all; `-- --thumbs` re-derives all thumbnails from the PNGs) |
| `npm run verify:deploy` | post-deploy smoke: curls the live site for catalogue 200, CSP (strict on works, `img-src 'self'` only on the catalogue), work + motivation, thumbnail caching, and `jury.json` 404 |

See [`ops/DAEMON.md`](ops/DAEMON.md) and [`ops/DEPLOY.md`](ops/DEPLOY.md).

## Invariants

- **The hard gate is sacred** — nothing reaches `published/` (and the live site)
  without an Approve click. The loop is write-only to `pending/` and `rejected/`.
- **The jury is a separate call** — it never sees the generator's session. Two
  vendors is the default design, suspended while `models.jury.provider` is `anthropic`.
- **Self-contained, enforced in layers** — `validateSelfContained` (a regex
  denylist) is a fast first pass that rejects obvious external requests at
  generation time; the real guarantee is a restrictive **CSP + sandboxed iframe**
  at render time (dashboard `/work` response and `vercel.json` on the public site),
  so a vector the regex misses still cannot reach the network. An HTML
  parser-based validator is a possible future third layer.
- **`jury.json` is private** — committed as the record, never published to the site.
- **DNA.md is the only taste authority for the gate** — tune the jury rubric there.
  `guidance.md` (from reject-with-note) steers the **generator** only; the jury
  never reads it, so accumulated guidance can't drift the gate.
- **Untrusted ids are validated** — an HTTP-supplied candidate id must pass
  `isValidId` (the exact generated shape, no `.`/`/`/`\`) before it is joined into
  any lifecycle path (dashboard routes, `promote.decide`).
- **The budget is a fuse, not a target** — time first, dollars as the backstop.
