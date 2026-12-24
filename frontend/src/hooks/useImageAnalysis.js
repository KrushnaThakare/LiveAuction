import { useEffect, useState } from 'react';
import { analyseImage } from '../utils/imageAnalysis';

const EMPTY = { status: 'empty' };
const LOADING = { status: 'loading' };

export function useImageAnalysis(src) {
  const [result, setResult] = useState({ src: null, info: LOADING });

  useEffect(() => {
    if (!src) return undefined;
    let cancelled = false;
    analyseImage(src).then((info) => {
      if (!cancelled) setResult({ src, info });
    });
    return () => { cancelled = true; };
  }, [src]);

  if (!src) return EMPTY;
  return result.src === src ? result.info : LOADING;
}
