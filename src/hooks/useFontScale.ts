import { useCallback, useEffect, useState } from 'react';

export type FontScale = 'md' | 'lg' | 'xl';

const STORAGE_KEY = 'kmch.fontScale';
const SCALES: FontScale[] = ['md', 'lg', 'xl'];

function readStored(): FontScale {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return SCALES.includes(v as FontScale) ? (v as FontScale) : 'md';
  } catch {
    return 'md';
  }
}

/** 3-level text size preference (100% / 115% / 130%), applied on <html data-font-scale>. */
export function useFontScale() {
  const [scale, setScaleState] = useState<FontScale>(readStored);

  useEffect(() => {
    const root = document.documentElement;
    if (scale === 'md') root.removeAttribute('data-font-scale');
    else root.setAttribute('data-font-scale', scale);
  }, [scale]);

  const setScale = useCallback((next: FontScale) => {
    setScaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable (private mode) - preference lasts for this session only */
    }
  }, []);

  return { scale, setScale };
}
