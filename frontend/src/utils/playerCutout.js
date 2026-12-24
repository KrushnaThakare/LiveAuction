import { driveImg } from './driveImage';
import { resolveUrl } from './resolveUrl';

const STORE = 'player-cutouts-v2';
const STORE_LIMIT = 400;
const MEMORY_LIMIT = 60;
const JOB_TIMEOUT_MS = 45000;

const memory = new Map();
const queue = [];
let running = null;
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

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('../workers/playerCutout.worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (running?.id === data.id) finish(data.error ? { failed: true } : { value: data.result });
    };
    worker.onerror = () => resetWorker();
  }
  return worker;
}

function resetWorker() {
  worker?.terminate();
  worker = null;
  finish({ failed: true });
}

function finish(outcome) {
  if (!running) return;
  const job = running;
  running = null;
  window.clearTimeout(job.timer);
  job.resolve(outcome);
  runNext();
}

function runNext() {
  if (running || !queue.length) return;
  running = queue.shift();
  try {
    running.timer = window.setTimeout(resetWorker, JOB_TIMEOUT_MS);
    getWorker().postMessage({ id: running.id, url: readableUrl(running.src) });
  } catch {
    finish({ failed: true });
  }
}

function enqueue(src, urgent) {
  return new Promise((resolve) => {
    const job = { id: nextId, src, resolve };
    nextId += 1;
    if (urgent) queue.unshift(job);
    else queue.push(job);
    runNext();
  });
}

async function openStore() {
  try {
    return await caches.open(STORE);
  } catch {
    return null; // Cache Storage needs HTTPS or localhost
  }
}

const storeKey = (src) => `/__player-cutout?src=${encodeURIComponent(src)}`;

async function readStored(src) {
  const hit = await (await openStore())?.match(storeKey(src)).catch(() => null);
  if (!hit) return undefined;
  const meta = JSON.parse(hit.headers.get('x-cutout') || 'null');
  return meta ? { meta, blob: await hit.blob() } : null;
}

async function writeStored(src, value) {
  const store = await openStore();
  if (!store) return;
  try {
    await store.put(storeKey(src), new Response(value?.blob ?? '', {
      headers: { 'x-cutout': JSON.stringify(value?.meta ?? null) },
    }));
    const keys = await store.keys();
    await Promise.all(keys.slice(0, Math.max(0, keys.length - STORE_LIMIT)).map((key) => store.delete(key)));
  } catch {
    // Storage full or blocked: the in-memory copy still works.
  }
}

async function produce(src, urgent) {
  let value = await readStored(src).catch(() => undefined);
  if (value === undefined) {
    const outcome = await enqueue(src, urgent);
    if (outcome.failed) {
      memory.delete(src);
      return null;
    }
    value = outcome.value;
    await writeStored(src, value);
  }
  return value ? { url: URL.createObjectURL(value.blob), ...value.meta } : null;
}

/**
 * Background-free version of a player photo, or null when the framed photo should be used instead.
 * Runs in a worker on this device; results are kept so each photo is processed once.
 */
export function getPlayerCutout(src, { urgent = false } = {}) {
  if (memory.has(src)) {
    const index = urgent ? queue.findIndex((job) => job.src === src) : -1;
    if (index > 0) queue.unshift(...queue.splice(index, 1));
    return memory.get(src);
  }
  const task = produce(src, urgent);
  memory.set(src, task);
  if (memory.size > MEMORY_LIMIT) {
    const [oldest, old] = memory.entries().next().value;
    memory.delete(oldest);
    // Revoked late so a photo still on screen or animating out is not pulled away.
    old.then((cutout) => cutout && window.setTimeout(() => URL.revokeObjectURL(cutout.url), 600000));
  }
  return task;
}

export function warmPlayerCutouts() {
  try {
    getWorker().postMessage({ type: 'warm' });
  } catch {
    // No worker support: photos stay framed.
  }
}

/** Builds a lossless PNG cutout blob for uploading to the server, or null if not usable. */
export async function buildPlayerCutoutBlob(src) {
  if (!src) return null;
  const outcome = await enqueue(src, false);
  if (outcome.failed || !outcome.value?.blob) return null;
  await writeStored(src, outcome.value);
  return outcome.value.blob;
}

/** Processes photos ahead of time, one after another, without holding them all in memory. */
export async function prepareCutouts(sources, isCancelled) {
  for (const src of sources) {
    if (isCancelled()) return;
    if (memory.has(src) || (await readStored(src).catch(() => undefined)) !== undefined) continue;
    const outcome = await enqueue(src, false);
    if (!outcome.failed) await writeStored(src, outcome.value);
    await new Promise((resolve) => { window.setTimeout(resolve, 1200); });
  }
}
