import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Footprints, HeartPulse, User } from 'lucide-react';
import styles from './Medal.module.css';

export type StageNumber = 1 | 2 | 3;

export function StageIcon({ id, size }: { id: StageNumber; size: number }): ReactNode {
  const Icon = id === 1 ? User : id === 2 ? HeartPulse : Footprints;
  return <Icon size={size} aria-hidden="true" />;
}

export interface MedalProps {
  stage: StageNumber;
  /** Accessible name, e.g. "เหรียญด่าน 1". */
  label: string;
  /** Pop-in animation (skipped in calm mode and by reduced-motion). */
  animate?: boolean;
}

/** Large hexagon medal with blue ribbon (celebration screens). */
export function Medal({ stage, label, animate = true }: MedalProps) {
  return (
    <div className={clsx(styles.medal, animate && styles.pop)} role="img" aria-label={label}>
      <svg viewBox="0 0 180 196" className={styles.medalSvg} aria-hidden="true">
        <path d="M60 138 L40 192 L68 182 L84 196 L100 146 Z" fill="var(--kq-blue-500)" />
        <path d="M120 138 L140 192 L112 182 L96 196 L80 146 Z" fill="var(--kq-blue-700)" />
        <polygon points="90,14 152,50 152,122 90,158 28,122 28,50" fill="var(--kq-orange-500)" />
        <polygon
          points="90,28 140,57 140,115 90,144 40,115 40,57"
          fill="none"
          stroke="var(--kq-orange-300)"
          strokeWidth="4"
        />
      </svg>
      <span className={styles.medalIcon} aria-hidden="true">
        <StageIcon id={stage} size={56} />
      </span>
    </div>
  );
}

export interface MedalShelfProps {
  /** Which of the 3 main-stage medals are earned. */
  earned: [boolean, boolean, boolean];
  /** Name for each slot, e.g. "เหรียญด่าน n". */
  slotLabel: (stage: StageNumber) => string;
}

/** Three slots: earned = orange tile with the stage icon, empty = dashed with its number. */
export function MedalShelf({ earned, slotLabel }: MedalShelfProps) {
  return (
    <ul className={styles.shelf}>
      {([1, 2, 3] as StageNumber[]).map((n) => (
        <li
          key={n}
          className={clsx(styles.slot, earned[n - 1] ? styles.earned : styles.empty)}
          aria-label={slotLabel(n)}
        >
          {earned[n - 1] ? <StageIcon id={n} size={28} /> : <span aria-hidden="true">{n}</span>}
        </li>
      ))}
    </ul>
  );
}

const PIECES = Array.from({ length: 10 }, (_, i) => i);

/** Decorative burst; never rendered in calm mode, hidden entirely by reduced-motion. */
export function Confetti() {
  return (
    <div className={styles.confetti} aria-hidden="true">
      {PIECES.map((i) => (
        <span key={i} className={styles.piece} style={{ ['--i' as string]: i }} />
      ))}
    </div>
  );
}
