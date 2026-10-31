import type { CSSProperties, ReactNode } from 'react';
import clsx from 'clsx';
import styles from './LevelScale.module.css';

export interface LevelItem {
  value: number;
  /** Full meaning, used for the accessible name and the legend. */
  label: string;
  /** Optional second line in the legend only, e.g. "1–7 วัน". */
  note?: string;
}

function rampStyle(index: number, count: number): CSSProperties {
  const p = count > 1 ? Math.round((index / (count - 1)) * 100) : 0;
  return { ['--ramp' as string]: `color-mix(in srgb, var(--kq-orange-300) ${p}%, var(--kq-blue-50))` };
}

export interface LevelScaleProps {
  levels: LevelItem[];
  /** Selected value, or null/undefined when unanswered. */
  value: number | null | undefined;
  onChange: (value: number) => void;
  labelledBy?: string;
}

/** Answer as a row of numbered buttons (a "slider" you tap). The key lives once in a LevelLegend. */
export function LevelScale({ levels, value, onChange, labelledBy }: LevelScaleProps) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className={styles.row}
      style={{ gridTemplateColumns: `repeat(${levels.length}, minmax(0, 1fr))` }}
    >
      {levels.map((lv, i) => (
        <button
          key={lv.value}
          type="button"
          role="radio"
          aria-checked={value === lv.value}
          aria-label={`${lv.value} ${lv.label}`}
          className={clsx(styles.btn, value === lv.value && styles.selected)}
          style={rampStyle(i, levels.length)}
          onClick={() => onChange(lv.value)}
        >
          {lv.value}
        </button>
      ))}
    </div>
  );
}

export interface LevelLegendProps {
  /** Short heading, e.g. "ใน 2 สัปดาห์ที่ผ่านมา". */
  title?: string;
  icon?: ReactNode;
  levels: LevelItem[];
  /** Extra explanation behind an info button. */
  tip?: ReactNode;
}

/** The key for a LevelScale: each number with its meaning, shown once per page. */
export function LevelLegend({ title, icon, levels, tip }: LevelLegendProps) {
  return (
    <div className={styles.legend}>
      {(title || tip) && (
        <div className={styles.legendHead}>
          {icon && (
            <span className={styles.legendIcon} aria-hidden="true">
              {icon}
            </span>
          )}
          {title && <span className={styles.legendTitle}>{title}</span>}
          {tip}
        </div>
      )}
      <ul className={styles.legendList}>
        {levels.map((lv, i) => (
          <li key={lv.value} className={styles.legendItem}>
            <span className={styles.legendNum} style={rampStyle(i, levels.length)}>
              {lv.value}
            </span>
            <span className={styles.legendText}>
              {lv.label}
              {lv.note && <small> {lv.note}</small>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
