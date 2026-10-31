import clsx from 'clsx';
import styles from './DayScale.module.css';

const DAYS = 14;

export interface DayScaleOptionProps {
  label: string;
  /** Short day count under the label, e.g. "1–7 วัน". */
  days?: string;
  /** Segments filled in the 14-day strip. Illustration only - not a calculation. */
  fill: number;
  selected: boolean;
  onSelect: () => void;
}

/** Frequency answer as a card with a 14-day strip (feelings questions). Blue in calm mode via tokens. */
export function DayScaleOption({ label, days, fill, selected, onSelect }: DayScaleOptionProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={clsx(styles.option, selected && styles.selected)}
      onClick={onSelect}
    >
      <span className={styles.label}>{label}</span>
      {days && <span className={styles.days}>{days}</span>}
      <span className={styles.strip} aria-hidden="true">
        {Array.from({ length: DAYS }, (_, i) => (
          <span key={i} className={clsx(styles.cell, i < fill && styles.filled)} />
        ))}
      </span>
    </button>
  );
}

export function DayScaleGroup({ labelledBy, children }: { labelledBy?: string; children: React.ReactNode }) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className={styles.group}>
      {children}
    </div>
  );
}
