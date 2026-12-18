import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadDotenv } from "dotenv";
import { z } from "zod";
import { DAY_NAMES } from "./schedule.ts";

// Repo root = parent of src/. All config paths resolve relative to it.
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

loadDotenv({ path: resolve(ROOT, ".env") });

// Vana's own secrets live outside the repo and outside the shell profile, so the
// agent can use keys dedicated to it. Loaded with `override` so they win over
// anything `.zshenv` exported. Missing file = no-op (CI, tests).
export const SECRETS_FILE =
  process.env.VANA_SECRETS_FILE?.trim() || resolve(homedir(), ".config/vana/secrets.env");
loadDotenv({ path: SECRETS_FILE, override: true });

const EffortSchema = z.enum(["low", "medium", "high", "xhigh", "max"]);

/**
 * Who judges. `provider` is the switch; both blocks stay filled in so flipping
 * it is a one-word edit.
 */
export const JuryConfigSchema = z.object({
  provider: z.enum(["anthropic", "openrouter"]),
  anthropic: z.object({ model: z.string().min(1), effort: EffortSchema.optional() }),
  openrouter: z.object({ model: z.string().min(1) }),
});
export type JuryConfig = z.infer<typeof JuryConfigSchema>;

/** Model id of the active jury, as recorded in `jury.json`. */
export function activeJuryModel(jury: JuryConfig): string {
  return jury[jury.provider].model;
}

/** Human-readable active jury for the daemon log, e.g. "anthropic:claude-opus-5-5 (medium)". */
export function describeJury(jury: JuryConfig): string {
  const effort = jury.provider === "anthropic" ? ` (${jury.anthropic.effort ?? "default"})` : "";
  return `${jury.provider}:${activeJuryModel(jury)}${effort}`;
}

const ConfigSchema = z.object({
  interval: z.object({ hours: z.number().positive() }),
  // Weekly wake schedule. When present it replaces `interval`, which stays as
  // the fallback for anyone who wants plain "every N hours".
  schedule: z
    .object({
      days: z.array(z.enum(DAY_NAMES)).min(1),
      // Local wall-clock "HH:MM", one wake per entry on each listed day.
      times: z.array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "expected HH:MM")).min(1),
    })
    .optional(),
  workBudget: z.object({ minutes: z.number().positive() }),
  costFuse: z.object({
    perWakeUsd: z.number().positive(),
    perDayUsd: z.number().positive(),
  }),
  models: z.object({
    generator: z.string().min(1),
    // How hard the generator thinks. Unset = the model's own default, which
    // differs per model (Opus 5.5: medium; Opus 4.8: high).
    generatorEffort: EffortSchema.optional(),
    jury: JuryConfigSchema,
  }),
  thresholds: z.object({
    strong: z.number(),
    borderline: z.number(),
  }),
  paths: z.object({
    dna: z.string(),
    catalogue: z.string(),
    guidance: z.string(),
    pending: z.string(),
    published: z.string(),
    rejected: z.string(),
    // Works the generator finished but that never reached a verdict (see orphans.ts).
    orphaned: z.string().default("workspace/orphaned"),
  }),
  dashboard: z.object({
    port: z.number().int().positive(),
    tailnetHost: z.string(),
    // Public origin the approval links point at, e.g. the HTTPS one `tailscale serve`
    // terminates for us. Falls back to http://tailnetHost:port when unset.
    baseUrl: z.string().url().optional(),
  }),
  email: z.object({ to: z.string().email() }),
  git: z.object({ remote: z.string(), branch: z.string(), push: z.boolean().default(true) }),
});

export type Config = z.infer<typeof ConfigSchema> & {
  /** Absolute filesystem paths, resolved from `paths` against the repo root. */
  abs: {
    root: string;
    dna: string;
    catalogue: string;
    guidance: string;
    pending: string;
    published: string;
    rejected: string;
    orphaned: string;
  };
};

export type Secrets = {
  anthropicApiKey: string;
  openRouterApiKey: string;
};

export type Smtp = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
};

let cached: Config | null = null;

export function loadConfig(): Config {
  if (cached) return cached;
  const raw = JSON.parse(readFileSync(resolve(ROOT, "vana.config.json"), "utf8"));
  const parsed = ConfigSchema.parse(raw);
  cached = {
    ...parsed,
    abs: {
      root: ROOT,
      dna: resolve(ROOT, parsed.paths.dna),
      catalogue: resolve(ROOT, parsed.paths.catalogue),
      guidance: resolve(ROOT, parsed.paths.guidance),
      pending: resolve(ROOT, parsed.paths.pending),
      published: resolve(ROOT, parsed.paths.published),
      rejected: resolve(ROOT, parsed.paths.rejected),
      orphaned: resolve(ROOT, parsed.paths.orphaned),
    },
  };
  return cached;
}

/**
 * Read required secrets from the environment. Throws a clear, actionable error
 * if either key is missing — the harness is useless without both.
 */
export function loadSecrets(): Secrets {
  const anthropicApiKey = process.env.VANA_ANTHROPIC_API_KEY?.trim();
  const openRouterApiKey = process.env.OPENROUTER_API_KEY?.trim();
  const missing: string[] = [];
  if (!anthropicApiKey) missing.push("VANA_ANTHROPIC_API_KEY (generator)");
  if (!openRouterApiKey) missing.push("OPENROUTER_API_KEY (jury)");
  if (missing.length > 0) {
    throw new Error(
      `Missing required secret(s): ${missing.join(", ")}. ` +
        `Set them in ${SECRETS_FILE} (see .env.example).`,
    );
  }
  return { anthropicApiKey: anthropicApiKey!, openRouterApiKey: openRouterApiKey! };
}

/**
 * SMTP settings for the agent mailbox (e.g. agent@vincentbruijn.nl), read from
 * the environment so credentials live in .zshenv/.env, not in the repo.
 */
export function loadSmtp(): Smtp {
  const host = process.env.ONI_MAIL_SERVER?.trim();
  const user = process.env.ONI_MAIL_ADDRESS?.trim();
  const pass = process.env.ONI_MAIL_PASSWORD;
  const missing: string[] = [];
  if (!host) missing.push("ONI_MAIL_SERVER");
  if (!user) missing.push("ONI_MAIL_ADDRESS");
  if (!pass) missing.push("ONI_MAIL_PASSWORD");
  if (missing.length > 0) {
    throw new Error(`Missing mail env: ${missing.join(", ")} (set in .zshenv or .env).`);
  }
  const port = process.env.ONI_MAIL_PORT ? Number(process.env.ONI_MAIL_PORT) : 465;
  return {
    host: host!,
    port,
    secure: port === 465,
    user: user!,
    pass: pass!,
    from: process.env.ONI_MAIL_FROM?.trim() || user!,
  };
}

export const ROOT_DIR = ROOT;
