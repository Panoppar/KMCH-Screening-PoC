import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Wine } from 'lucide-react';
import styles from './Drinks.module.css';

export interface StandardDrinkItem {
  icon: ReactNode;
  name: string;
  /** e.g. "330 มล." */
  volume: string;
}

/** What counts as 1 standard drink: three examples on a pale blue panel. */
export function StandardDrinkStrip({ title, items }: { title: string; items: StandardDrinkItem[] }) {
  return (
    <figure className={styles.strip}>
      <figcaption className={styles.stripTitle}>{title}</figcaption>
      <ul className={styles.stripList}>
        {items.map((it) => (
          <li key={it.name} className={styles.stripItem}>
            <span className={styles.stripIcon} aria-hidden="true">
              {it.icon}
            </span>
            <span className={styles.stripName}>{it.name}</span>
            <span className={styles.stripVolume}>{it.volume}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export interface GlassCounterProps {
  /** Glasses to fill (illustration of the chosen answer). */
  filled: number;
  /** Text shown big, e.g. "3–4". Empty when unanswered. */
  display: string;
  unit: string;
  max?: number;
}

/** 10 glasses (5x2) filled to match the chosen answer, with the figure beside them. */
export function GlassCounter({ filled, display, unit, max = 10 }: GlassCounterProps) {
  return (
    <div className={styles.counter}>
      <div className={styles.glasses} aria-hidden="true">
        {Array.from({ length: max }, (_, i) => (
          <Wine key={i} size={22} className={clsx(styles.glass, i < filled && styles.glassFull)} />
        ))}
      </div>
      <div className={styles.figure} aria-live="polite">
        <span className={styles.figureNum}>{display || '–'}</span>
        <span className={styles.figureUnit}>{unit}</span>
      </div>
    </div>
  );
}
