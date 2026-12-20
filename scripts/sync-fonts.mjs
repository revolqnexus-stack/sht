// Copies the self-hosted font files from Fontsource packages into app/fonts.
//
// Fonts are committed so builds never touch the network (no Google Fonts
// fetch). Run `pnpm fonts:sync` after bumping a @fontsource package.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "app", "fonts");

const files = {
  "@fontsource/poppins": [
    "poppins-latin-700-normal.woff2",
    "poppins-latin-800-normal.woff2",
    "poppins-latin-ext-700-normal.woff2",
    "poppins-latin-ext-800-normal.woff2",
  ],
  "@fontsource-variable/inter": [
    "inter-latin-wght-normal.woff2",
    "inter-latin-ext-wght-normal.woff2",
  ],
  "@fontsource-variable/caveat": ["caveat-latin-wght-normal.woff2"],
};

mkdirSync(outDir, { recursive: true });

// Telugu is served from public/ with the package version in the file name,
// so it can be cached as immutable and preloaded only on /te pages
// (next/font cannot preload per locale). See lib/fonts.ts.
{
  const pkg = "@fontsource-variable/noto-sans-telugu";
  const pkgDir = dirname(require.resolve(`${pkg}/package.json`));
  const { version } = require(`${pkg}/package.json`);
  const publicDir = join(root, "public", "fonts");
  mkdirSync(publicDir, { recursive: true });
  copyFileSync(
    join(pkgDir, "files", "noto-sans-telugu-telugu-wght-normal.woff2"),
    join(publicDir, `noto-sans-telugu-${version}.woff2`),
  );
  copyFileSync(
    join(pkgDir, "LICENSE"),
    join(publicDir, "LICENSE-noto-sans-telugu.txt"),
  );
  console.log(`copied Telugu font ${version} to public/fonts`);
}

for (const [pkg, names] of Object.entries(files)) {
  const pkgDir = dirname(require.resolve(`${pkg}/package.json`));
  for (const name of names) {
    copyFileSync(join(pkgDir, "files", name), join(outDir, name));
  }
  const slug = pkg.split("/")[1];
  copyFileSync(join(pkgDir, "LICENSE"), join(outDir, `LICENSE-${slug}.txt`));
  console.log(`copied ${names.length} file(s) from ${pkg}`);
}
