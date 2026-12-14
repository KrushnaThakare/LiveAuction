import { useEffect, useMemo, useState } from 'react';

const API_ROOT = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api').replace(/\/$/, '');

/**
 * Lightweight public player list for Audience "up next" queue (no auction logic changes).
 */
export function useAudienceUpNextPlayers(tournamentId, currentPlayer, playerPool, enabled) {
  const [available, setAvailable] = useState([]);

  useEffect(() => {
    if (!enabled || !tournamentId) {
      setAvailable([]);
      return undefined;
    }
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(`${API_ROOT}/tournaments/${tournamentId}/players?status=AVAILABLE`);
        if (!res.ok) return;
        const json = await res.json();
        const list = json?.data ?? json;
        if (!cancelled && Array.isArray(list)) setAvailable(list);
      } catch {
        /* ignore — queue is decorative when fetch fails */
      }
    };

    load();
    const timer = window.setInterval(load, 45000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [enabled, tournamentId, playerPool?.available, playerPool?.sold, playerPool?.unsold]);

  const position = useMemo(() => {
    const sold = Number(playerPool?.sold) || 0;
    const unsold = Number(playerPool?.unsold) || 0;
    const avail = Number(playerPool?.available) || 0;
    const total = sold + unsold + avail;
    const current = total ? Math.min(sold + unsold + 1, total) : 0;
    return { current, total };
  }, [playerPool]);

  const upNext = useMemo(() => {
    const curId = currentPlayer?.id;
    return [...available]
      .filter((p) => p?.id != null && p.id !== curId)
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
      .slice(0, 3);
  }, [available, currentPlayer?.id]);

  return { upNext, position };
}