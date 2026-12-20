import { describe, expect, it } from "vitest";

import {
  clientSchema,
  EnvError,
  parseEnv,
  serverSchema,
} from "@/lib/env.schema";

const validServer = {
  NEXT_PUBLIC_SITE_URL: "https://example.test",
  NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-secret-value",
};

function errorOf(fn: () => unknown): EnvError {
  try {
    fn();
  } catch (error) {
    if (error instanceof EnvError) return error;
    throw error;
  }
  throw new Error("expected parseEnv to throw");
}

describe("parseEnv", () => {
  it("accepts a complete server environment", () => {
    const env = parseEnv(serverSchema, validServer, "server");
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBe("https://abc.supabase.co");
    expect(env.NEXT_PUBLIC_ANALYTICS_ENABLED).toBe(false);
  });

  it("throws a readable error naming a missing required variable", () => {
    const { SUPABASE_SERVICE_ROLE_KEY: _omit, ...rest } = validServer;
    const error = errorOf(() => parseEnv(serverSchema, rest, "server"));

    expect(error.message).toContain("Invalid server environment variables:");
    expect(error.message).toContain("SUPABASE_SERVICE_ROLE_KEY: missing");
    expect(error.message).toContain(".env.example");
  });

  it("treats an empty value as missing", () => {
    const error = errorOf(() =>
      parseEnv(
        clientSchema,
        { ...validServer, NEXT_PUBLIC_SUPABASE_ANON_KEY: "  " },
        "public",
      ),
    );
    expect(error.message).toContain("NEXT_PUBLIC_SUPABASE_ANON_KEY: missing");
  });

  it("lists every problem, and reports bad values without echoing them", () => {
    const error = errorOf(() =>
      parseEnv(
        serverSchema,
        {
          ...validServer,
          NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
          SUPABASE_SERVICE_ROLE_KEY: undefined,
        },
        "server",
      ),
    );
    expect(error.message).toMatch(/NEXT_PUBLIC_SUPABASE_URL: (?!missing)/);
    expect(error.message).toContain("SUPABASE_SERVICE_ROLE_KEY: missing");
    expect(error.message).not.toContain("not-a-url");
  });

  it("parses the analytics flag", () => {
    const env = parseEnv(
      clientSchema,
      { ...validServer, NEXT_PUBLIC_ANALYTICS_ENABLED: "true" },
      "public",
    );
    expect(env.NEXT_PUBLIC_ANALYTICS_ENABLED).toBe(true);
  });

  it("does not expose server-only keys through the client schema", () => {
    const env = parseEnv(clientSchema, validServer, "public");
    expect(env).not.toHaveProperty("SUPABASE_SERVICE_ROLE_KEY");
  });
});
