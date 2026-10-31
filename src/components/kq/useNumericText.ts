import { useState } from 'react';

interface Options {
  value: number | null;
  onChange: (value: number | null) => void;
  /** Digits allowed after the decimal point (0 = integers only). */
  decimals: number;
}

function format(value: number | null): string {
  return value == null ? '' : String(value);
}

/**
 * Text-backed numeric input state. Uses type="text" + character filtering
 * (not type="number") to avoid iOS quirks; "62." stays typeable while the
 * parent only ever sees a number or null.
 */
export function useNumericText({ value, onChange, decimals }: Options) {
  const [text, setText] = useState(() => format(value));

  // Follow external changes (stepper, reset, sample load) without clobbering in-progress typing.
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    const parsed = text === '' || text === '.' ? null : Number(text);
    if (parsed !== value) setText(format(value));
  }

  function handleText(raw: string) {
    let next = raw.replace(decimals > 0 ? /[^0-9.]/g : /[^0-9]/g, '');
    if (decimals > 0) {
      const [int, ...rest] = next.split('.');
      next = rest.length ? `${int}.${rest.join('').slice(0, decimals)}` : int;
    }
    setText(next);
    onChange(next === '' || next === '.' ? null : Number(next));
  }

  function handleBlur() {
    setText(format(value));
  }

  return { text, handleText, handleBlur };
}
