import { useEffect, useState } from 'react';

/**
 * Holds the outgoing content on screen while it animates out, then swaps to the live content.
 * While `key` is unchanged the live value passes straight through, so realtime updates are never delayed.
 *
 * @param {string} key identity of the content (e.g. auction session + player)
 * @param {object} live memoized live value for that key
 * @param {number} exitMs exit animation length
 */
export function useStageTransition(key, live, exitMs) {
  const [shown, setShown] = useState({ key, live });

  if (shown.key === key && shown.live !== live) {
    setShown({ key, live });
  }

  useEffect(() => {
    if (shown.key === key) return undefined;
    const timer = window.setTimeout(() => {
      setShown((prev) => ({ key, live: prev.live }));
    }, exitMs);
    return () => window.clearTimeout(timer);
  }, [key, shown.key, exitMs]);

  return { view: shown.live, viewKey: shown.key, leaving: shown.key !== key };
}
