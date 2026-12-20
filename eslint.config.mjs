import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import jsxA11y from "eslint-plugin-jsx-a11y";

// Import boundaries (design §2, R2.8).
// The public site must not pull in admin-only components.
const noAdminInSite = {
  group: ["@/components/admin", "@/components/admin/*"],
  message: "Public site code may not import admin components.",
};
// The service-role client bypasses RLS and must never reach the browser.
// `lib/supabase/service.ts` also imports `server-only`, which fails the build
// if a client component imports it; this rule catches it earlier.
const noServiceRoleInClient = {
  group: ["@/lib/supabase/service", "**/lib/supabase/service"],
  message:
    "The service-role client is server-only. Use lib/supabase/server or browser.",
};
// The server env module holds secrets. Client code reads lib/env.client.
const noServerEnvInClient = {
  regex: "^@/lib/env$",
  message: "lib/env is server-only. Use @/lib/env.client in client code.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Full jsx-a11y recommended set. The plugin is already registered by
  // eslint-config-next, so only the rules are added here.
  {
    files: ["**/*.{jsx,tsx}"],
    rules: jsxA11y.flatConfigs.recommended.rules,
  },

  {
    rules: {
      "import/order": [
        "error",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            ["parent", "sibling", "index"],
            "type",
          ],
          pathGroups: [{ pattern: "@/**", group: "internal" }],
          pathGroupsExcludedImportTypes: ["builtin"],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
    },
  },

  // Public site routes (server code) may not import admin components.
  {
    files: ["app/\\[locale\\]/**"],
    ignores: ["app/\\[locale\\]/**/*.client.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [noAdminInSite] }],
    },
  },

  // Site components: no admin components, no server-only modules.
  {
    files: ["components/site/**", "components/motion/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [noAdminInSite, noServiceRoleInClient, noServerEnvInClient],
        },
      ],
    },
  },

  // Other components and client-only files: no server-only modules.
  {
    files: ["components/**", "lib/motion/**", "**/*.client.{ts,tsx}"],
    ignores: ["components/site/**", "components/motion/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [noServiceRoleInClient, noServerEnvInClient] },
      ],
    },
  },

  // Client files under the site routes get both sets of bans.
  {
    files: ["app/\\[locale\\]/**/*.client.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [noAdminInSite, noServiceRoleInClient, noServerEnvInClient],
        },
      ],
    },
  },

  // Must stay last: turns off rules that conflict with Prettier.
  prettier,

  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    ".pnpm-store/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
    "lib/supabase/database.types.ts",
  ]),
]);

export default eslintConfig;
