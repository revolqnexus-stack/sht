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
    },
  },

  // Public site: no admin components, no service-role client.
  {
    files: [
      "app/\\[locale\\]/**",
      "components/site/**",
      "components/motion/**",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [noAdminInSite, noServiceRoleInClient] },
      ],
    },
  },

  // Components and client-only libraries never import the service role.
  {
    files: ["components/**", "lib/motion/**", "**/*.client.{ts,tsx}"],
    ignores: ["components/site/**", "components/motion/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [noServiceRoleInClient] }],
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
