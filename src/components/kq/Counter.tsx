import { useId, type ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useNumericText } from './useNumericText';
import styles from './Counter.module.css';

export interface CounterProps {
  icon?: ReactNode;
  label: string;
  description?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  incrementLabel: string;
  decrementLabel: string;
}

/** Small whole-number counter row (medications, hospital stays, ER visits). */
export function Counter({
  icon,
  label,
  description,
  value,
  onChange,
  min = 0,
  max,
  incrementLabel,
  decrementLabel,
}: CounterProps) {
  const id = useId();
  const { text, handleText, handleBlur } = useNumericText({
    value,
    onChange: (v) => onChange(v ?? min),
    decimals: 0,
  });

  return (
    <div className={styles.row}>
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <div className={styles.text}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {description && <span className={styles.desc}>{description}</span>}
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.btn}
          aria-label={decrementLabel}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          <Minus size={18} aria-hidden="true" />
        </button>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className={styles.input}
          value={text}
          onChange={(e) => handleText(e.target.value)}
          onBlur={handleBlur}
        />
        <button
          type="button"
          className={`${styles.btn} ${styles.plus}`}
          aria-label={incrementLabel}
          disabled={max != null && value >= max}
          onClick={() => onChange(max != null ? Math.min(max, value + 1) : value + 1)}
        >
          <Plus size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
