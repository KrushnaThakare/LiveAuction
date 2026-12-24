import { useEffect, useState } from 'react';
import { playerApi } from '../api/players';
import { getPlayerCutout, playerPhotoUrl, prepareCutouts, warmPlayerCutouts } from '../utils/playerCutout';

const FRAME_AFTER_MS = 1200;

/**
 * `pending` while the background is being removed, then `cutout` or `none`.
 * If that takes a moment the framed photo appears first and is replaced by the cutout when ready.
 */
export function usePlayerCutout(src) {
  const [result, setResult] = useState({ src: null, status: 'pending' });

  useEffect(() => {
    if (!src) return undefined;
    let cancelled = false;
    const timer = window.setTimeout(() => setResult({ src, status: 'none' }), FRAME_AFTER_MS);
    getPlayerCutout(src, { urgent: true })
      .catch(() => null)
      .then((cutout) => {
        if (cancelled) return;
        window.clearTimeout(timer);
        setResult({ src, status: cutout ? 'cutout' : 'none', cutout });
      });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [src]);

  if (!src) return { status: 'none' };
  return result.src === src ? result : { status: 'pending' };
}

/** Prepares cutouts for players still to be auctioned so they appear instantly on stage. */
export function usePrepareCutouts(tournamentId) {
  useEffect(() => {
    if (!tournamentId) return undefined;
    let cancelled = false;
    warmPlayerCutouts();
    const timer = window.setTimeout(() => {
      playerApi.getAll(tournamentId)
        .then(({ data }) => {
          const waiting = (data?.data || []).filter((p) => p.imageUrl && !p.cutoutImageUrl && p.status === 'AVAILABLE');
          return prepareCutouts(waiting.map((p) => playerPhotoUrl(p.imageUrl)), () => cancelled);
        })
        .catch(() => {}); // Optional head start; photos are still cut out on demand.
    }, 5000);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [tournamentId]);
}
