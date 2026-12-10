/** Cross-tab HTTP snapshot dedup (same PC: Audience + Main + Studio previews). */

const SHARE_CHANNEL = 'auction-overlay-snapshot-share';
const LOCK_PREFIX = 'overlay-snapshot-lock-';

let shareChannel;
const shareListeners = new Set();

function ensureShareChannel() {
  if (shareChannel) return shareChannel;
  try {
    shareChannel = new BroadcastChannel(SHARE_CHANNEL);
    shareChannel.onmessage = (event) => {
      const msg = event.data;
      if (!msg?.tournamentId || !msg?.snapshot) return;
      shareListeners.forEach((fn) => fn(msg));
    };
  } catch {
    shareChannel = null;
  }
  return shareChannel;
}

export function subscribeSharedSnapshots(listener) {
  ensureShareChannel();
  shareListeners.add(listener);
  return () => shareListeners.delete(listener);
}

export function publishSharedSnapshot(tournamentId, snapshot, source = 'snapshot') {
  if (!tournamentId || !snapshot) return;
  try {
    const ch = new BroadcastChannel(SHARE_CHANNEL);
    ch.postMessage({
      tournamentId: String(tournamentId),
      snapshot,
      source,
      at: Date.now(),
    });
    ch.close();
  } catch { /* optional */ }
}

function localLockFree(tournamentId) {
  try {
    const key = `${LOCK_PREFIX}${tournamentId}`;
    const now = Date.now();
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.until > now) return false;
    }
    localStorage.setItem(key, JSON.stringify({ until: now + 2400 }));
    return true;
  } catch {
    return true;
  }
}

function releaseLocalLock(tournamentId) {
  try {
    localStorage.removeItem(`${LOCK_PREFIX}${tournamentId}`);
  } catch { /* ignore */ }
}

/**
 * Run HTTP snapshot only on one tab at a time. Returns null when skipped (peer tab will share via BC).
 */
export async function withSnapshotHttpLock(tournamentId, fn) {
  const key = `${LOCK_PREFIX}${tournamentId}`;
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request(key, { ifAvailable: true }, async (lock) => {
      if (!lock) return null;
      try {
        return await fn();
      } finally { /* lock released when promise settles */ }
    });
  }
  if (!localLockFree(tournamentId)) return null;
  try {
    return await fn();
  } finally {
    releaseLocalLock(tournamentId);
  }
}