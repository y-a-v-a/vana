# vana

**An autonomous agent that makes art in my own artistic DNA, judges it, and — only with my nod — publishes it.**

Live at **[vana.y-a-v-a.org](https://vana.y-a-v-a.org)**.

> The purpose is to have agents run my creative output, as an artwork. It is one
> of the answers to the question: *what should I build now, and how can I apply
> agents into my world now that I have a lot of tokens?* The question became:
> what to do now…? **Think big.**

vana draws a "DNA" from twenty years of my web-native work ([`identity/DNA.md`](identity/DNA.md)),
uses it as the seed for new pieces, runs each through a valuation gate (an
independent AI jury), and surfaces the ones that pass for a human yes/no before
publishing. Every run produces a triple: **a motivation, the work itself, and a
jury report.** The harness encodes no taste of its own — it *applies* the DNA.

## How it works

```
DNA  →  generate (Claude Opus)  →  jury (a separate model call)  →  hard human gate  →  publish
        a self-contained web work    scores it against the DNA   I approve from my   to vana.y-a-v-a.org
                                                                  phone over Tailscale
```

- **Generator** — Claude Opus 5.6 writes a single self-contained `index.html` (plus a
  motivation), in the DNA, with zero external requests.
- **Jury** — a separate model call grades it against the DNA's rubric: currently
  Claude Opus 5.5 at medium effort, switchable to a different vendor via OpenRouter
  ([how](#switching-the-jury)). The harness, not the model, computes the gates and the verdict.
- **Hard gate** — nothing goes live without my approval. The jury's verdict stays
  private; the work, and its motivation, go public.
- **Autonomous** — a daemon wakes every two days, bounded by a time + dollar
  budget, and emails me when something clears the gate.

The full as-built design is in **[ARCHITECTURE.md](ARCHITECTURE.md)**; the decision
log and build history are in **[PLAN.md](PLAN.md)**.

## Teaching it: rejection notes

A note left when rejecting a work is added to
[`identity/guidance.md`](identity/guidance.md). The generator reads the latest 150
notes on every run and treats them as binding direction; the jury never sees them.

- **Write notes that generalise.** The generator gets only the note, the work's
  title and the date. "Too illustrative: the mechanism shows the idea instead of
  doing it" teaches more than "don't like this one".
- **No lesson, no note.** Rejecting without a note is fine, and the work still
  counts as "do not duplicate".
- **Prune.** After a long review, boil the notes in `guidance.md` down to a handful
  of principles. Keep each one under its own `## ` heading: text without one is
  ignored.

Only rejection notes carry over to new works. Refine feedback applies to that one
piece, and approvals teach nothing.

## Switching the jury

The jury runs either on Claude (Anthropic API) or on any OpenRouter model. Both are
configured in [`vana.config.json`](vana.config.json); `provider` picks the active one:

```json
"jury": {
  "provider": "anthropic",
  "anthropic": { "model": "claude-opus-5-5", "effort": "medium" },
  "openrouter": { "model": "minimax/minimax-m3" }
}
```

**Back to OpenRouter:** set `"provider": "openrouter"`. **Back to Claude:** set it to
`"anthropic"`. Then:

```sh
npm run test:live        # one real call to the jury you just selected
npm run daemon:restart   # the daemon reads the config only at startup
npm run daemon:logs      # the "up." line shows jury=openrouter:minimax/minimax-m3
```

Restart between wakes (`npm run status`), since a restart kills one in progress.

- **Keys:** `anthropic` uses `VANA_ANTHROPIC_API_KEY`, the generator's key;
  `openrouter` needs `OPENROUTER_API_KEY`.
- **Cost:** roughly $0.23 per verdict on Opus 5.5 medium, $0.02 on MiniMax M3.
- **Independence:** on `anthropic`, two versions of the same model family make and
  judge the work (Opus 5.6 and Opus 5.5). The jury runs in a fresh session and never sees the generator's reasoning, but only
  `openrouter` gives a second vendor's opinion.
- **Scores:** the `thresholds` were tuned on MiniMax M3, so another jury may pass more
  or fewer works. `jury_model` in each `jury.json` records who judged.

## Run it

```sh
npm install
cp .env.example .env        # then fill in keys (or use your shell env)
npm test                    # dependency-less node:test suite
npm run once                # run one generate → jury → (maybe) email cycle
npm run status              # health check
```

Going autonomous (launchd) and publishing (Vercel) are documented in
[`ops/DAEMON.md`](ops/DAEMON.md) and [`ops/DEPLOY.md`](ops/DEPLOY.md).

## Manifesto, in passing

- *There is no "art piece", only change. The pixels are the message.*
- *We echo the internet through our filters; as the web changes, our websites change.*
- *The web gives to us, we give back to the web.*
- Open license by default · no cookies · no tracking.

Now with a machine that can make, judge, and ship — and a human who still decides.

---

© 2026 Vincent Bruijn (y-a-v-a) · [y-a-v-a.org](https://y-a-v-a.org)
