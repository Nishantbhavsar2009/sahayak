// Screenshot -> text with tesseract.js, loaded only when someone picks a screenshot.
// Everything (worker, WASM core, English + Hindi language data) is served from this site,
// so the picture never leaves the phone and no third-party server is contacted.
let workerPromise = null;
let progressCb = null;

async function getWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker } = await import('tesseract.js');
      const base = new URL('/tesseract/', location.href).href;
      return createWorker(['eng', 'hin'], 1, {
        workerPath: base + 'worker.min.js',
        corePath: base + 'core',
        langPath: base + 'lang',
        workerBlobURL: false,
        logger: (m) => {
          if (progressCb && typeof m.progress === 'number') progressCb(m.progress);
        },
      });
    })();
    workerPromise.catch(() => {
      workerPromise = null;
    });
  }
  return workerPromise;
}

/**
 * @param {File|Blob} file
 * @param {(p: number) => void} [onProgress]
 * @returns {Promise<string>}
 */
export async function readImage(file, onProgress) {
  progressCb = onProgress || null;
  const worker = await getWorker();
  const { data } = await worker.recognize(file);
  progressCb = null;
  return (data.text || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
}
