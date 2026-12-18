import { test } from "node:test";
import assert from "node:assert/strict";
import { juryCandidate, computeWeightedTotal, MAX_WEIGHTED, GATE_IDS } from "./jury.ts";
import type { GeneratedFiles } from "./generator.ts";
import { loadConfig } from "./config.ts";

// TIER 1 — opt-in live contract test. Makes ONE real call to the configured
// jury (`models.jury.provider`) to confirm its model still exists, still returns
// parseable JSON, and that our extractJson + zod schema + verdict assembly all hold
// against the real API. Run with `npm run test:live`. NOT part of `npm test`
// (the filename is *.live.ts, not *.test.ts) so it never runs in CI or on a
// normal change. Skips cleanly when that provider's key is absent.

const KEY = loadConfig().models.jury.provider === "anthropic" ? "VANA_ANTHROPIC_API_KEY" : "OPENROUTER_API_KEY";

const SCORE_KEYS = ["novelty", "nuance", "narrative", "craft", "wit"] as const;

const fixture: GeneratedFiles = {
  html: `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>This Page Intentionally Left</title>
<style>html,body{height:100%;margin:0}body{display:grid;place-items:center;background:#fff;color:#111;font:300 6vw/1 Georgia,serif}</style></head>
<body><p>This page intentionally left.</p>
<footer style="position:fixed;bottom:1rem;left:1rem;font:11px monospace;color:#999">y-a-v-a · CC BY-SA 4.0</footer></body></html>`,
  motivation: `The boilerplate disclaimer "this page intentionally left blank" is truncated mid-sentence so the page itself becomes the absence it announces (P1 — the mechanism is the joke). Smallest possible build (P3); dry, double-coded (P9). Answers the printing-convention readymade, recontextualized as a served web page.`,
  meta: {
    title: "This Page Intentionally Left",
    summary: 'The "intentionally left blank" disclaimer, truncated so the page is the absence.',
    mechanism: "A served page whose only content is the self-referential, truncated disclaimer.",
    principles: ["P1", "P3", "P9"],
    references: ['the "this page intentionally left blank" printing convention'],
    license: "CC BY-SA 4.0",
  },
};

test(
  "live jury contract: a real call to the configured jury returns a usable verdict",
  { skip: process.env[KEY] ? false : `${KEY} not set` },
  async () => {
    const { verdict, costUsd } = await juryCandidate("2026-06-16-live-contract", fixture);

    // gates are booleans
    for (const g of GATE_IDS) {
      assert.equal(typeof verdict.gates[g], "boolean", `gate ${g}`);
    }
    // scores are integers in 0..5
    for (const k of SCORE_KEYS) {
      const s = verdict.scores[k];
      assert.ok(Number.isInteger(s) && s >= 0 && s <= 5, `score ${k}=${s}`);
    }
    // the harness — not the model — computed the total and verdict, consistently
    assert.equal(verdict.weighted_total, computeWeightedTotal(verdict.scores));
    assert.ok(verdict.weighted_total >= 0 && verdict.weighted_total <= MAX_WEIGHTED);
    assert.ok(["strong", "borderline", "reject"].includes(verdict.verdict));
    assert.equal(verdict.work_id, "2026-06-16-live-contract");
    assert.ok(verdict.rationale.length > 0, "rationale present");
    assert.ok(costUsd > 0, "cost reported");

    console.error(
      `[test:live] ${verdict.jury_model}: ${verdict.verdict} ${verdict.weighted_total}/50 ` +
        `($${costUsd.toFixed(4)})`,
    );
  },
);
