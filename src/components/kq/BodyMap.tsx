import type { ReactNode } from 'react';
import clsx from 'clsx';
import styles from './BodyMap.module.css';

export interface BodyPart {
  id: string;
  label: string;
  icon: ReactNode;
  /** Hotspot position inside the 360x400 drawing. */
  x: number;
  y: number;
  /** Which side the label button sits on. */
  side: 'left' | 'right';
}

export interface BodyMapProps {
  parts: BodyPart[];
  selected: string[];
  onToggle: (id: string) => void;
}

const W = 360;
const H = 400;
/** Label buttons occupy the outer 30% on each side; the body sits in the middle. */
const LEFT_EDGE = 108;
const RIGHT_EDGE = 252;

/**
 * Simple body outline with a hotspot per body part. The dots are decoration only:
 * the label buttons (real <button aria-pressed>) are the controls.
 */
export function BodyMap({ parts, selected, onToggle }: BodyMapProps) {
  return (
    <div className={styles.wrap}>
      <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} aria-hidden="true">
        <g className={styles.body}>
          <circle cx="180" cy="50" r="28" />
          <rect x="146" y="88" width="68" height="134" rx="30" />
          <line x1="150" y1="108" x2="122" y2="204" className={styles.limb} />
          <line x1="210" y1="108" x2="238" y2="204" className={styles.limb} />
          <line x1="168" y1="222" x2="166" y2="350" className={styles.leg} />
          <line x1="192" y1="222" x2="194" y2="350" className={styles.leg} />
          <ellipse cx="162" cy="362" rx="16" ry="8" />
          <ellipse cx="198" cy="362" rx="16" ry="8" />
        </g>
        {parts.map((p) => {
          const on = selected.includes(p.id);
          const edge = p.side === 'left' ? LEFT_EDGE : RIGHT_EDGE;
          return (
            <g key={p.id}>
              <line x1={edge} y1={p.y} x2={p.x} y2={p.y} className={clsx(styles.link, on && styles.linkOn)} />
              <circle cx={p.x} cy={p.y} r={on ? 7 : 5} className={clsx(styles.dot, on && styles.dotOn)} />
            </g>
          );
        })}
      </svg>
      {parts.map((p) => {
        const on = selected.includes(p.id);
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={on}
            className={clsx(styles.label, p.side === 'left' ? styles.left : styles.right, on && styles.labelOn)}
            style={{ top: `${(p.y / H) * 100}%` }}
            onClick={() => onToggle(p.id)}
          >
            <span className={styles.icon} aria-hidden="true">
              {p.icon}
            </span>
            <span>{p.label}</span>
          </button>
        );
      })}
    </div>
  );
}
