import "server-only";

import { parseEnv, serverSchema } from "./env.schema";

/**
 * Server environment: public and server-only variables, validated once when
 * this module is first imported. Importing it from a client component fails
 * the build (`server-only`). Client code uses `@/lib/env.client`.
 */
export const env = parseEnv(serverSchema, process.env, "server");
