import clsx from 'clsx';
import { useFontScale, type FontScale } from '../../hooks/useFontScale';
import styles from './FontScaleToggle.module.css';

const LEVELS: { id: FontScale; sizeRem: number }[] = [
  { id: 'md', sizeRem: 0.875 },
  { id: 'lg', sizeRem: 1.0625 },
  { id: 'xl', sizeRem: 1.25 },
];

export interface FontScaleToggleProps {
  /** Accessible name for the group, e.g. "ขนาดตัวอักษร". */
  label: string;
  /** Accessible names for the three levels, in order 100% / 115% / 130%. */
  levelLabels: [string, string, string];
}

/** "ก ก ก" - three-step text size control. */
export function FontScaleToggle({ label, levelLabels }: FontScaleToggleProps) {
  const { scale, setScale } = useFontScale();
  return (
    <div className={styles.group} role="group" aria-label={label}>
      {LEVELS.map((lv, i) => (
        <button
          key={lv.id}
          type="button"
          className={clsx(styles.btn, scale === lv.id && styles.active)}
          aria-pressed={scale === lv.id}
          aria-label={levelLabels[i]}
          onClick={() => setScale(lv.id)}
        >
          <span aria-hidden="true" style={{ fontSize: `${lv.sizeRem}rem` }}>
            ก
          </span>
        </button>
      ))}
    </div>
  );
}
