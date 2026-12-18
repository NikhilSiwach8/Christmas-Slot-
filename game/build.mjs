// Bundles the game into one self-contained file: dist/frostfall.html
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'dist');
const js = await build({ entryPoints: [join(here, 'src/main.js')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', loader: { '.webp': 'dataurl' }, define: { __FX_BASE__: '"fx/"', __QFX_BASE__: '"queen-fx/"' } });
const css = await build({ entryPoints: [join(here, 'src/styles.css')], bundle: true, minify: true, write: false, loader: { '.webp': 'dataurl' } });
let html = readFileSync(join(here, 'index.html'), 'utf8');
html = html
  .replace('<link rel="stylesheet" href="./src/styles.css" />', () => `<style>${css.outputFiles[0].text}</style>`)
  .replace('<script type="module" src="./src/main.js"></script>', () => `<script>${js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script>`);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'frostfall.html'), html);
// The HyperFrames clips stay separate files next to the page (too big to inline).
mkdirSync(join(out, 'fx'), { recursive: true });
for (const dir of ['fx', 'queen-fx']) {
  mkdirSync(join(out, dir), { recursive: true });
  for (const f of readdirSync(join(here, 'assets', dir))) copyFileSync(join(here, 'assets', dir, f), join(out, dir, f));
}
console.log(`dist/frostfall.html ${(html.length / 1024).toFixed(1)} KB`);
