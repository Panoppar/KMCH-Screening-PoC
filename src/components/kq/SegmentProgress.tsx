import clsx from 'clsx';
import styles from './SegmentProgress.module.css';

export interface SegmentProgressProps {
  /** Number of steps in the current stage. */
  total: number;
  /** 1-based index of the step being answered. Steps before it are done. */
  current: number;
  /** Accessible name, e.g. "ความคืบหน้าด่าน 2". */
  label: string;
}

/** Per-stage progress: done / current / upcoming segments plus an "n/total" figure. */
export function SegmentProgress({ total, current, label }: SegmentProgressProps) {
  return (
    <div className={styles.wrap}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={`${current}/${total}`}
        className={styles.track}
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={clsx(styles.seg, i + 1 < current && styles.done, i + 1 === current && styles.now)}
          />
        ))}
      </div>
      <span className={styles.count} aria-hidden="true">
        {current}/{total}
      </span>
    </div>
  );
}
