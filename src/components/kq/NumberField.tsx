import { useId, type ReactNode } from 'react';
import clsx from 'clsx';
import { Minus, Plus, TriangleAlert } from 'lucide-react';
import { Ruler } from './Ruler';
import { useNumericText } from './useNumericText';
import styles from './NumberField.module.css';

export interface NumberFieldProps {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  /** Unit shown beside the figure, e.g. "กก.". */
  unit?: string;
  /** Stepper increment: age ±1, weight ±0.5, height ±1. */
  step?: number;
  /** Bounds for the +/- buttons only. Acceptance rules come from system validation. */
  min?: number;
  max?: number;
  /** Where +/- start from when empty (defaults to min, else 0). */
  startAt?: number;
  /** Digits after the decimal point; > 0 uses inputMode="decimal". */
  decimals?: number;
  accent?: 'orange' | 'blue';
  /** Show the helper ruler (wide ranges such as weight/height). */
  ruler?: boolean;
  /** Message from system validation, shown under the field; never blocks Next. */
  warning?: ReactNode;
  incrementLabel: string;
  decrementLabel: string;
  /** Hide the visible label (a surrounding card already shows it); it is still read by screen readers. */
  hideLabel?: boolean;
  className?: string;
}

function round(n: number, decimals: number) {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

/** Typeable number with +/- buttons (always both) and an optional ruler. */
export function NumberField({
  label,
  value,
  onChange,
  unit,
  step = 1,
  min,
  max,
  startAt,
  decimals = 0,
  accent = 'orange',
  ruler,
  warning,
  incrementLabel,
  decrementLabel,
  hideLabel,
  className,
}: NumberFieldProps) {
  const id = useId();
  const { text, handleText, handleBlur } = useNumericText({ value, onChange, decimals });

  const base = value ?? startAt ?? min ?? 0;
  const canDec = value != null && min != null ? value - step >= min : true;
  const canInc = max != null ? base + step <= max : true;

  function bump(dir: 1 | -1) {
    const next = value == null ? base : round(base + dir * step, decimals);
    const clamped = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, next));
    onChange(clamped);
  }

  return (
    <div className={clsx(styles.field, accent === 'blue' && styles.blue, className)}>
      <label htmlFor={id} className={hideLabel ? styles.srOnly : styles.label}>
        {label}
      </label>
      <div className={styles.row}>
        <button
          type="button"
          className={clsx(styles.step, styles.minus)}
          aria-label={decrementLabel}
          disabled={!canDec}
          onClick={() => bump(-1)}
        >
          <Minus size={22} aria-hidden="true" />
        </button>
        <div className={styles.inputWrap}>
          <input
            id={id}
            type="text"
            inputMode={decimals > 0 ? 'decimal' : 'numeric'}
            autoComplete="off"
            className={styles.input}
            value={text}
            onChange={(e) => handleText(e.target.value)}
            onBlur={handleBlur}
            aria-describedby={warning ? `${id}-warn` : undefined}
          />
          {unit && <span className={styles.unit}>{unit}</span>}
        </div>
        <button
          type="button"
          className={clsx(styles.step, styles.plus)}
          aria-label={incrementLabel}
          disabled={!canInc}
          onClick={() => bump(1)}
        >
          <Plus size={22} aria-hidden="true" />
        </button>
      </div>
      {ruler && <Ruler value={value ?? base} />}
      {warning && (
        <p id={`${id}-warn`} className={styles.warning}>
          <TriangleAlert size={16} aria-hidden="true" />
          <span>{warning}</span>
        </p>
      )}
    </div>
  );
}
