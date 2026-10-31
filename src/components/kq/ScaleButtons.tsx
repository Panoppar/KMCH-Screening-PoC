import clsx from 'clsx';
import styles from './ScaleButtons.module.css';

export interface ScaleButtonsProps {
  /** 1..5 or null when unanswered. */
  value: number | null;
  onChange: (value: number) => void;
  labelledBy?: string;
  /** "ระดับ n" - used for each button's aria-label. */
  levelLabel: (n: number) => string;
  /** Captions under the first and last button, e.g. "น้อย" / "มาก". */
  lowLabel?: string;
  highLabel?: string;
}

const LEVELS = [1, 2, 3, 4, 5] as const;

/** 1-5 scale (stress etc.): pale blue to orange ramp. */
export function ScaleButtons({ value, onChange, labelledBy, levelLabel, lowLabel, highLabel }: ScaleButtonsProps) {
  return (
    <div>
      <div role="radiogroup" aria-labelledby={labelledBy} className={styles.row}>
        {LEVELS.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={levelLabel(n)}
            onClick={() => onChange(n)}
            className={clsx(styles.btn, styles[`l${n}`], value === n && styles.selected)}
          >
            {n}
          </button>
        ))}
      </div>
      {(lowLabel || highLabel) && (
        <div className={styles.caption} aria-hidden="true">
          <span>{lowLabel}</span>
          <span>{highLabel}</span>
        </div>
      )}
    </div>
  );
}
