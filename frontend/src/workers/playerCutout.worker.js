import * as ort from 'onnxruntime-web/wasm';
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';

const PORTRAIT_MODEL = '/models/modnet/modnet-fp16.onnx';
const OBJECT_MODEL = '/models/isnet/isnet-fp16.onnx';
const MAX_SIDE = 2048;
const PORTRAIT_SIDE = 512;
const OBJECT_SIDE = 1024;

ort.env.wasm.wasmPaths = { wasm: wasmUrl };
ort.env.wasm.numThreads = 1; // threads need cross-origin isolation headers the app does not send

const sessions = new Map();

function getSession(modelUrl) {
  if (!sessions.has(modelUrl)) {
    const task = ort.InferenceSession.create(modelUrl, { executionProviders: ['wasm'] });
    task.catch(() => sessions.delete(modelUrl));
    sessions.set(modelUrl, task);
  }
  return sessions.get(modelUrl);
}

function drawTo(source, width, height) {
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, width, height);
  return { canvas, ctx };
}

/** True when the upload already has a transparent background. */
function hasTransparency(data) {
  let clear = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 40) clear += 1;
  return clear / (data.length / 4) > 0.12;
}

/** Keeps the largest connected person and clears stray blobs. Mutates `matte`. */
function keepMainSubject(matte, width, height) {
  const labels = new Int32Array(matte.length);
  const stack = [];
  let bestLabel = 0;
  let bestSize = 0;
  let label = 0;
  for (let start = 0; start < matte.length; start += 1) {
    if (labels[start] || matte[start] < 0.15) continue;
    label += 1;
    let size = 0;
    labels[start] = label;
    stack.push(start);
    while (stack.length) {
      const i = stack.pop();
      size += 1;
      const x = i % width;
      const neighbours = [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width];
      for (const n of neighbours) {
        if (n >= 0 && n < width * height && !labels[n] && matte[n] >= 0.15) {
          labels[n] = label;
          stack.push(n);
        }
      }
    }
    if (size > bestSize) {
      bestSize = size;
      bestLabel = label;
    }
  }
  for (let i = 0; i < matte.length; i += 1) if (labels[i] !== bestLabel) matte[i] = 0;
}

/** Rejects results that would look worse than the framed photo. */
function isUsable(matte) {
  let solid = 0;
  let unsure = 0;
  for (const value of matte) {
    if (value > 0.9) solid += 1;
    else if (value > 0.1) unsure += 1;
  }
  const coverage = solid / matte.length;
  return coverage > 0.06 && coverage < 0.92 && unsure / solid < 0.35;
}

async function runModel(modelUrl, source, w, h, normalise) {
  const { data } = drawTo(source, w, h).ctx.getImageData(0, 0, w, h);
  const input = new Float32Array(3 * w * h);
  for (let i = 0; i < w * h; i += 1) {
    for (let c = 0; c < 3; c += 1) input[c * w * h + i] = normalise(data[i * 4 + c]);
  }
  const session = await getSession(modelUrl);
  const output = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, h, w]) });
  const matte = Float32Array.from(output[session.outputNames[0]].data);
  keepMainSubject(matte, w, h);
  return { matte, w, h };
}

/** Fine hair and edges, but loses people who wear headgear, hold something or stand far away. */
function portraitMatte(source, width, height) {
  const scale = PORTRAIT_SIDE / Math.min(width, height);
  const w = Math.max(32, Math.round((width * scale) / 32) * 32);
  const h = Math.max(32, Math.round((height * scale) / 32) * 32);
  return runModel(PORTRAIT_MODEL, source, w, h, (value) => value / 127.5 - 1);
}

/** Slower general model that keeps helmets, caps, bats and full-length players. */
function objectMatte(source) {
  return runModel(OBJECT_MODEL, source, OBJECT_SIDE, OBJECT_SIDE, (value) => (value - 128) / 256);
}

function matteCanvas({ matte, w, h }) {
  const mask = new ImageData(w, h);
  for (let i = 0; i < matte.length; i += 1) mask.data[i * 4 + 3] = Math.max(0, Math.min(1, matte[i])) * 255;
  const canvas = new OffscreenCanvas(w, h);
  canvas.getContext('2d').putImageData(mask, 0, 0);
  return canvas;
}

function resizeMatte(source, w, h) {
  const { data } = drawTo(matteCanvas(source), w, h).ctx.getImageData(0, 0, w, h);
  return { matte: Float32Array.from({ length: w * h }, (_, i) => data[i * 4 + 3] / 255), w, h };
}

const harden = (matte) => matte.map((value) => Math.max(0, Math.min(1, (value - 0.25) / 0.6)));

/** Keeps the portrait result whenever the object model confirms it; otherwise trusts the object model. */
async function bestMatte(source, width, height) {
  const portrait = await portraitMatte(source, width, height);
  const object = await objectMatte(source);
  const check = resizeMatte(object, portrait.w, portrait.h).matte;
  let subject = 1;
  let missing = 0;
  let extra = 0;
  for (let i = 0; i < check.length; i += 1) {
    if (check[i] > 0.5) subject += 1;
    if (check[i] > 0.7 && portrait.matte[i] < 0.3) missing += 1;
    else if (check[i] < 0.3 && portrait.matte[i] > 0.7) extra += 1;
  }
  const complete = isUsable(portrait.matte) && missing / subject < 0.02;
  if (complete && extra / subject < 0.05) return { ...portrait, matte: harden(portrait.matte) };

  // The object model can be half-sure inside a body; the portrait model often knows that part well.
  const detail = resizeMatte(portrait, object.w, object.h).matte;
  const merged = harden(object.matte.map((value, i) => (value > 0.2 ? Math.max(value, detail[i]) : value)));
  if (isUsable(merged)) return { ...object, matte: merged };
  return complete ? { ...portrait, matte: harden(portrait.matte) } : null;
}

function blurRows(values, width, height, radius) {
  const out = new Float32Array(values.length);
  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    let sum = 0;
    for (let x = -radius; x < width; x += 1) {
      if (x + radius < width) sum += values[row + x + radius];
      if (x - radius - 1 >= 0) sum -= values[row + x - radius - 1];
      if (x >= 0) out[row + x] = sum;
    }
  }
  return out;
}

function blurColumns(values, width, height, radius) {
  const out = new Float32Array(values.length);
  for (let x = 0; x < width; x += 1) {
    let sum = 0;
    for (let y = -radius; y < height; y += 1) {
      if (y + radius < height) sum += values[(y + radius) * width + x];
      if (y - radius - 1 >= 0) sum -= values[(y - radius - 1) * width + x];
      if (y >= 0) out[y * width + x] = sum;
    }
  }
  return out;
}

/** Replaces background colour bleeding into soft edges with the nearest solid subject colour. */
function cleanEdges(data, width, height) {
  const count = width * height;
  const radius = Math.max(4, Math.round(Math.max(width, height) / 130));
  const blur = (values) => blurColumns(blurRows(values, width, height, radius), width, height, radius);
  const solid = new Float32Array(count);
  for (let i = 0; i < count; i += 1) solid[i] = data[i * 4 + 3] >= 250 ? 1 : 0;
  // Pull the trusted area inwards: pixels right on the edge already carry background colour.
  const inner = blurColumns(blurRows(solid, width, height, 2), width, height, 2);
  for (let i = 0; i < count; i += 1) solid[i] = inner[i] > 24.5 ? 1 : 0;
  const weight = blur(solid);
  for (let c = 0; c < 3; c += 1) {
    const channel = new Float32Array(count);
    for (let i = 0; i < count; i += 1) channel[i] = solid[i] ? data[i * 4 + c] : 0;
    const spread = blur(channel);
    for (let i = 0; i < count; i += 1) {
      if (!solid[i] && data[i * 4 + 3] > 0 && weight[i] > 0.5) data[i * 4 + c] = spread[i] / weight[i];
    }
  }
}

function measureSubject(data, width, height) {
  let left = width;
  let right = -1;
  let top = height;
  let bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] < 40) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  }
  if (right < left) return null;
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

const RETRY_AFTER_MS = [1500, 4000];

/** Drive refuses requests referred from localhost, and any site when it is busy. */
async function fetchPhoto(url) {
  const request = () => fetch(url, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' });
  let response = await request();
  for (const delay of RETRY_AFTER_MS) {
    if (response.status !== 429 && response.status < 500) break;
    await new Promise((resolve) => { setTimeout(resolve, delay); });
    response = await request();
  }
  return response;
}

async function cutOut(url) {
  const response = await fetchPhoto(url);
  if (!response.ok) throw new Error(`Photo request failed: ${response.status}`);
  const bitmap = await createImageBitmap(await response.blob());
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const { canvas, ctx } = drawTo(bitmap, width, height);
  bitmap.close();
  const image = ctx.getImageData(0, 0, width, height);

  if (!hasTransparency(image.data)) {
    const best = await bestMatte(canvas, width, height);
    if (!best) return null;
    const alpha = drawTo(matteCanvas(best), width, height).ctx.getImageData(0, 0, width, height).data;
    for (let i = 3; i < alpha.length; i += 4) image.data[i] = alpha[i];
    cleanEdges(image.data, width, height);
    ctx.putImageData(image, 0, 0);
  }

  const box = measureSubject(image.data, width, height);
  if (!box) return null;
  const trimmed = new OffscreenCanvas(box.width, box.height);
  trimmed.getContext('2d').drawImage(canvas, -box.left, -box.top);
  return trimmed.convertToBlob({ type: 'image/webp', quality: 0.95 });
}

self.onmessage = async ({ data }) => {
  try {
    self.postMessage({ id: data.id, result: await cutOut(data.url) });
  } catch (error) {
    self.postMessage({ id: data.id, error: String(error?.message || error) });
  }
};
