// Copies the self-hosted font files from Fontsource packages into app/fonts
// (next/font) and public/fonts (Telugu, plain @font-face).
//
// Fonts are committed so builds never touch the network (no Google Fonts
// fetch). Run `pnpm fonts:sync` after bumping a @fontsource package.
import { copyFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "app", "fonts");

const files = {
  // Display serif with an optical size axis (large headlines get finer detail).
  "@fontsource-variable/fraunces": [
    "fraunces-latin-opsz-normal.woff2",
    "fraunces-latin-ext-opsz-normal.woff2",
  ],
  // Interface grotesk.
  "@fontsource-variable/geist": [
    "geist-latin-wght-normal.woff2",
    "geist-latin-ext-wght-normal.woff2",
  ],
  // Archival annotations, numbering, labels.
  "@fontsource-variable/geist-mono": ["geist-mono-latin-wght-normal.woff2"],
  // Occasional handwritten notes.
  "@fontsource-variable/caveat": ["caveat-latin-wght-normal.woff2"],
};

// Start clean so retired fonts do not linger.
rmSync(outDir, { recursive: true, force: true });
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
  for (const f of readdirSync(publicDir)) {
    if (f.endsWith(".woff2")) rmSync(join(publicDir, f));
  }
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
