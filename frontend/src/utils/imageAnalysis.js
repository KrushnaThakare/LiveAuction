const SAMPLE = 64;
const CACHE_LIMIT = 40;
const cache = new Map();

function loadImage(src, withCors) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (withCors) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image failed to load'));
    img.src = src;
  });
}

/** Most common saturated colour, or null for greyscale art. */
function accentColor(data) {
  const buckets = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const max = Math.max(r, g, b);
    const chroma = max - Math.min(r, g, b);
    if (chroma < 50 || max < 70) continue;
    const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
    const bucket = buckets.get(key) || { weight: 0, count: 0, r: 0, g: 0, b: 0 };
    bucket.weight += chroma;
    bucket.count += 1;
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    buckets.set(key, bucket);
  }
  let best = null;
  buckets.forEach((bucket) => {
    if (!best || bucket.weight > best.weight) best = bucket;
  });
  if (!best) return null;
  return `rgb(${[best.r, best.g, best.b].map((sum) => Math.round(sum / best.count)).join(', ')})`;
}

/** Transparency and framing facts used to decide between a stage cutout and a framed photo. */
function measure(img) {
  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE;
  canvas.height = SAMPLE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, SAMPLE, SAMPLE);
  const { data } = ctx.getImageData(0, 0, SAMPLE, SAMPLE);

  let clear = 0;
  let left = SAMPLE;
  let right = -1;
  let bottom = -1;
  const rowCounts = new Array(SAMPLE).fill(0);
  for (let y = 0; y < SAMPLE; y += 1) {
    for (let x = 0; x < SAMPLE; x += 1) {
      if (data[(y * SAMPLE + x) * 4 + 3] < 40) {
        clear += 1;
        continue;
      }
      rowCounts[y] += 1;
      left = Math.min(left, x);
      right = Math.max(right, x);
      bottom = y;
    }
  }

  const cutout = clear / (SAMPLE * SAMPLE) > 0.12 && right >= left;
  return {
    cutout,
    // A wide last row means the body is cut at the waist or thigh rather than ending in feet.
    cropped: cutout && rowCounts[bottom] / (right - left + 1) > 0.45,
    trimBottom: cutout ? (SAMPLE - 1 - bottom) / SAMPLE : 0,
    color: accentColor(data),
  };
}

/**
 * Loads an image and inspects its pixels. Hosts without CORS headers (e.g. Drive thumbnails)
 * still load, but report no transparency or colour.
 */
export function analyseImage(src) {
  if (cache.has(src)) return cache.get(src);
  const task = loadImage(src, true)
    .then((img) => ({ status: 'ready', cors: true, ...measure(img) }))
    .catch(() => loadImage(src, false).then(() => ({ status: 'ready', cors: false, cutout: false })))
    .catch(() => {
      cache.delete(src);
      return { status: 'error' };
    });
  cache.set(src, task);
  if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
  return task;
}
