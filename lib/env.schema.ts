import { z } from "zod";

/**
 * Environment schemas (design §15, R1.6).
 *
 * Pure module: no `process.env` access and no `server-only` guard, so it can be
 * unit tested and shared by `lib/env.ts` (server) and `lib/env.client.ts`.
 *
 * "Required" means needed by Phase 0 and 1 code that already exists or ships
 * next. Variables for later features are optional here and become required in
 * the task that first uses them.
 */

// `.env` files often contain `KEY=` with no value. Treat that as unset.
const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const required = () => z.preprocess(blankToUndefined, z.string().min(1));
const optional = () =>
  z.preprocess(blankToUndefined, z.string().min(1).optional());
const requiredUrl = () => z.preprocess(blankToUndefined, z.url());

const booleanFlag = z.preprocess(
  blankToUndefined,
  z
    .enum(["true", "false", "1", "0"])
    .default("false")
    .transform((v) => v === "true" || v === "1"),
);

export const clientSchema = z.object({
  NEXT_PUBLIC_SITE_URL: requiredUrl(),
  NEXT_PUBLIC_SUPABASE_URL: requiredUrl(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: required(),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optional(),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: optional(),
  NEXT_PUBLIC_ANALYTICS_ENABLED: booleanFlag,
});

export const serverOnlySchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: required(),
  SUPABASE_PROJECT_REF: optional(),
  RESEND_API_KEY: optional(),
  EMAIL_FROM: optional(),
  TURNSTILE_SECRET_KEY: optional(),
  IP_HASH_SALT: z.preprocess(blankToUndefined, z.string().min(16).optional()),
  REVALIDATE_SECRET: optional(),
  CRON_SECRET: optional(),
  RAZORPAY_KEY_ID: optional(),
  RAZORPAY_KEY_SECRET: optional(),
  RAZORPAY_WEBHOOK_SECRET: optional(),
  WHATSAPP_API_PROVIDER: optional(),
  WHATSAPP_API_KEY: optional(),
});

export const serverSchema = clientSchema.extend(serverOnlySchema.shape);

export type ClientEnv = z.infer<typeof clientSchema>;
export type ServerEnv = z.infer<typeof serverSchema>;

export class EnvError extends Error {
  override name = "EnvError";
}

/**
 * Validates `source` against `schema`. On failure, throws an `EnvError` that
 * lists every bad variable by name. Values are never echoed, because some are
 * secrets.
 */
export function parseEnv<S extends z.ZodType>(
  schema: S,
  source: Record<string, string | undefined>,
  label: string,
): z.infer<S> {
  const result = schema.safeParse(source);
  if (result.success) return result.data;

  const lines = result.error.issues.map((issue) => {
    const key = issue.path.join(".") || "(root)";
    const problem =
      blankToUndefined(source[key]) === undefined ? "missing" : issue.message;
    return `  - ${key}: ${problem}`;
  });

  throw new EnvError(
    [
      `Invalid ${label} environment variables:`,
      ...lines,
      "Copy .env.example to .env.local and fill in the values.",
    ].join("\n"),
  );
}
