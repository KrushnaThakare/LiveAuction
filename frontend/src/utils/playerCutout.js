import { driveImg } from './driveImage';
import { resolveUrl } from './resolveUrl';

const JOB_TIMEOUT_MS = 300000; // the first photo also waits for the model download

let worker = null;
let nextId = 1;

export function playerPhotoUrl(imageUrl) {
  return imageUrl ? (driveImg(imageUrl) || resolveUrl(imageUrl)) : null;
}

/** Drive's thumbnail redirect cannot be read cross-origin, but the image host it points to can. */
function readableUrl(src) {
  const id = src.match(/drive\.google\.com\/thumbnail\?id=([^&]+)/)?.[1];
  return id ? `https://lh3.googleusercontent.com/d/${id}=w1200-h1200` : src;
}

/** Frees the models' memory once a batch is finished. */
export function releaseCutoutWorker() {
  worker?.terminate();
  worker = null;
}

/**
 * Background-free version of a player photo, or null when the framed photo looks better.
 * Runs in a worker on this device, one photo at a time. Rejects if the photo could not be processed.
 */
export function buildPlayerCutoutBlob(src) {
  return new Promise((resolve, reject) => {
    worker ??= new Worker(new URL('../workers/playerCutout.worker.js', import.meta.url), { type: 'module' });
    const id = nextId;
    nextId += 1;
    const abort = (message) => {
      releaseCutoutWorker();
      reject(new Error(message));
    };
    const timer = window.setTimeout(() => abort('Cutout timed out'), JOB_TIMEOUT_MS);
    worker.onmessage = ({ data }) => {
      if (data.id !== id) return;
      window.clearTimeout(timer);
      if (data.error) reject(new Error(data.error));
      else resolve(data.result);
    };
    worker.onerror = () => {
      window.clearTimeout(timer);
      abort('Cutout worker failed');
    };
    worker.postMessage({ id, url: readableUrl(src) });
  });
}
