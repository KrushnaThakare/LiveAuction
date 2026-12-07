import { useCallback, useEffect, useRef, useState } from 'react';

function normalizeCountdownId(id) {
  if (id == null) return null;
  const n = Number(id);
  return Number.isFinite(n) ? n : null;
}

/**
 * Audience Display / OBS countdown — plays when a NEW countdown id arrives after mount.
 * If the first auction snapshot already has an id, treats it as stale (reopened tab).
 * If we saw null first (standby), the first id is a live trigger and plays immediately.
 */
export function useAudienceCountdown(auction, tournamentId) {
  const [active, setActive] = useState(null);
  const lastIdRef = useRef(null);
  /** True once we saw auction with no countdown id (standby / after restart). */
  const sawNullCountdownRef = useRef(false);
  /** True after we handle the first non-null countdown id (seed-only vs live). */
  const initializedNonNullRef = useRef(false);
  const dismissedIdsRef = useRef(new Set());

  const dismiss = useCallback(() => {
    setActive(null);
    const id = normalizeCountdownId(lastIdRef.current);
    if (id != null) dismissedIdsRef.current.add(id);
    if (id != null && tournamentId) {
      try {
        const key = `audience-countdown-seen:${tournamentId}`;
        const seen = JSON.parse(sessionStorage.getItem(key) || '[]');
        if (!seen.includes(id)) {
          sessionStorage.setItem(key, JSON.stringify([...seen, id].slice(-20)));
        }
      } catch {
        /* sessionStorage optional */
      }
    }
  }, [tournamentId]);

  useEffect(() => {
    const id = normalizeCountdownId(auction?.audienceCountdownId);

    if (auction != null && id == null) {
      sawNullCountdownRef.current = true;
      return;
    }
    if (id == null) return;

    if (!initializedNonNullRef.current) {
      initializedNonNullRef.current = true;
      // Page opened while a countdown id was already persisted — do not replay.
      if (!sawNullCountdownRef.current) {
        lastIdRef.current = id;
        return;
      }
      // Saw null first (OBS standby / fresh restart) — this id is a live trigger.
    }

    if (dismissedIdsRef.current.has(id)) return;
    if (lastIdRef.current === id) return;

    let alreadySeen = false;
    if (tournamentId) {
      try {
        const key = `audience-countdown-seen:${tournamentId}`;
        const seen = JSON.parse(sessionStorage.getItem(key) || '[]');
        alreadySeen = seen.includes(id);
      } catch {
        alreadySeen = false;
      }
    }

    lastIdRef.current = id;
    if (alreadySeen) return;

    const seconds = auction?.audienceCountdownSeconds || 5;
    setActive({ id, seconds });
  }, [auction?.audienceCountdownId, auction?.audienceCountdownSeconds, tournamentId]);

  return { active, dismiss };
}
