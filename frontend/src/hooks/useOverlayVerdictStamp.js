import { useEffect, useRef, useState } from 'react';

/**
 * Main overlay — brief SOLD/UNSOLD stamp above the ribbon, then hide while auction state stays SOLD.
 */
export function useOverlayVerdictStamp(auction, stampMs = 5000) {
  const status = auction?.status;
  const sessionId = auction?.sessionId;
  const isVerdict = status === 'SOLD' || status === 'UNSOLD';
  const [visible, setVisible] = useState(false);
  const timerRef = useRef(null);
  const keyRef = useRef('');

  useEffect(() => {
    if (!isVerdict) {
      setVisible(false);
      keyRef.current = '';
      if (timerRef.current) clearTimeout(timerRef.current);
      return undefined;
    }

    const key = `${sessionId || 'session'}-${status}`;
    if (keyRef.current === key) return undefined;

    keyRef.current = key;
    setVisible(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    const ms = Math.max(2000, Math.min(15000, Number(stampMs) || 5000));
    timerRef.current = window.setTimeout(() => setVisible(false), ms);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isVerdict, sessionId, stampMs, status]);

  return {
    visible,
    isVerdict,
    stampKey: keyRef.current || 'idle',
  };
}