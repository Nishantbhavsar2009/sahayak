// Copy the tesseract.js worker, WASM cores and the English + Hindi language data into public/tesseract
// so OCR runs entirely from this site (no CDN, works offline once cached).
import { mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const out = fileURLToPath(new URL('../public/tesseract/', import.meta.url));
const tjs = dirname(require.resolve('tesseract.js/package.json'));
const core = dirname(require.resolve('tesseract.js-core/package.json'));
const eng = dirname(require.resolve('@tesseract.js-data/eng/package.json'));
const hin = dirname(require.resolve('@tesseract.js-data/hin/package.json'));

for (const d of ['', 'core', 'lang']) mkdirSync(join(out, d), { recursive: true });
copyFileSync(join(tjs, 'dist/worker.min.js'), join(out, 'worker.min.js'));
for (const f of ['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js']) {
  copyFileSync(join(core, f), join(out, 'core', f));
}
copyFileSync(join(eng, '4.0.0_best_int/eng.traineddata.gz'), join(out, 'lang/eng.traineddata.gz'));
copyFileSync(join(hin, '4.0.0_best_int/hin.traineddata.gz'), join(out, 'lang/hin.traineddata.gz'));
if (!existsSync(join(out, 'lang/hin.traineddata.gz'))) throw new Error('copy failed');
console.log('OCR assets copied to public/tesseract');
