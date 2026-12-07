import { useEffect, useState } from 'react';

const SCALE_KEY = 'audience-view-scale-percent';
const MIN_SCALE = 75;
const MAX_SCALE = 150;
const STEP = 5;

function readStoredScale() {
  try {
    const n = Number(sessionStorage.getItem(SCALE_KEY));
    if (Number.isFinite(n) && n >= MIN_SCALE && n <= MAX_SCALE) return n;
  } catch {
    /* sessionStorage optional */
  }
  return 100;
}

function isTypingTarget(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return Boolean(target.isContentEditable);
}

/** Mac: Option (⌥) sets altKey; Ctrl also works. Avoid Cmd+/− (browser zoom). */
function scaleModifier(event) {
  return event.altKey || event.ctrlKey;
}

/**
 * Per-window audience display: mode keys 1–3 and Option/Ctrl +/- scale (not shared browser zoom).
 */
export function useAudienceDisplayShortcuts({ onModeChange }) {
  const [scalePercent, setScalePercent] = useState(readStoredScale);

  useEffect(() => {
    const onKey = (event) => {
      if (isTypingTarget(event.target)) return;

      const key = event.key;

      if (key === '1' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        onModeChange('audience');
        return;
      }
      if (key === '2' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        onModeChange('squadBoard');
        return;
      }
      if (key === '3' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        onModeChange('tournamentLogo');
        return;
      }

      if (scaleModifier(event) && !event.metaKey && (key === '+' || key === '=')) {
        event.preventDefault();
        setScalePercent((prev) => {
          const next = Math.min(MAX_SCALE, prev + STEP);
          try {
            sessionStorage.setItem(SCALE_KEY, String(next));
          } catch {
            /* ignore */
          }
          return next;
        });
        return;
      }
      if (scaleModifier(event) && !event.metaKey && (key === '-' || key === '_')) {
        event.preventDefault();
        setScalePercent((prev) => {
          const next = Math.max(MIN_SCALE, prev - STEP);
          try {
            sessionStorage.setItem(SCALE_KEY, String(next));
          } catch {
            /* ignore */
          }
          return next;
        });
        return;
      }
      if (scaleModifier(event) && !event.metaKey && key === '0') {
        event.preventDefault();
        setScalePercent(100);
        try {
          sessionStorage.setItem(SCALE_KEY, '100');
        } catch {
          /* ignore */
        }
        return;
      }

      if (!event.ctrlKey && !event.metaKey && !event.altKey && key === ']') {
        event.preventDefault();
        setScalePercent((prev) => {
          const next = Math.min(MAX_SCALE, prev + STEP);
          try {
            sessionStorage.setItem(SCALE_KEY, String(next));
          } catch { /* ignore */ }
          return next;
        });
        return;
      }
      if (!event.ctrlKey && !event.metaKey && !event.altKey && key === '[') {
        event.preventDefault();
        setScalePercent((prev) => {
          const next = Math.max(MIN_SCALE, prev - STEP);
          try {
            sessionStorage.setItem(SCALE_KEY, String(next));
          } catch { /* ignore */ }
          return next;
        });
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onModeChange]);

  return { scalePercent };
}