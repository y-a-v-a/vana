import { test } from "node:test";
import assert from "node:assert/strict";
import { activeJuryModel, describeJury, JuryConfigSchema, loadConfig, type JuryConfig } from "./config.ts";

const jury: JuryConfig = {
  provider: "anthropic",
  anthropic: { model: "claude-x", effort: "medium" },
  openrouter: { model: "vendor/y" },
};

test("jury.provider alone decides which model judges", () => {
  assert.equal(activeJuryModel(jury), "claude-x");
  assert.equal(activeJuryModel({ ...jury, provider: "openrouter" }), "vendor/y");
});

test("describeJury names the provider, and the effort only where it applies", () => {
  assert.equal(describeJury(jury), "anthropic:claude-x (medium)");
  assert.equal(describeJury({ ...jury, provider: "openrouter" }), "openrouter:vendor/y");
});

test("an unknown jury provider is refused", () => {
  assert.equal(JuryConfigSchema.safeParse({ ...jury, provider: "minimax" }).success, false);
});

test("the repo config keeps both juries filled in, so switching is one word", () => {
  const { jury: live } = loadConfig().models;
  assert.ok(live.anthropic.model && live.openrouter.model);
});
