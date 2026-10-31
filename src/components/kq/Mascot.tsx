import type { ReactNode } from 'react';
import styles from './Mascot.module.css';

export interface MascotProps {
  size?: number;
  className?: string;
}

/** "น้องส้ม" - decorative SVG, colours come from design tokens. */
export function Mascot({ size = 48, className }: MascotProps) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className={className}>
      <path d="M60 14c27 0 45 18 45 45s-18 45-45 45-45-18-45-45 18-45 45-45z" fill="var(--kq-orange-500)" />
      <circle cx="30" cy="68" r="8" fill="var(--kq-orange-400)" />
      <circle cx="90" cy="68" r="8" fill="var(--kq-orange-400)" />
      <circle cx="45" cy="55" r="7" fill="var(--kq-ink)" />
      <circle cx="75" cy="55" r="7" fill="var(--kq-ink)" />
      <circle cx="47.5" cy="52.5" r="2.2" fill="var(--kq-white)" />
      <circle cx="77.5" cy="52.5" r="2.2" fill="var(--kq-white)" />
      <path
        d="M48 71q12 10 24 0"
        stroke="var(--kq-ink)"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M60 14q4-10 14-10" stroke="var(--kq-blue-500)" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export interface MascotBubbleProps {
  /** The question - keep it to one line. */
  children: ReactNode;
  /** Optional 13px helper under the question. */
  hint?: ReactNode;
  size?: number;
  /** Set when the bubble is used as a heading, e.g. "h2". */
  as?: 'p' | 'h1' | 'h2' | 'h3';
  id?: string;
}

/** Mascot asks, bubble holds the question. The mascot never reacts to answers. */
export function MascotBubble({ children, hint, size = 52, as: Tag = 'p', id }: MascotBubbleProps) {
  return (
    <div className={styles.wrap}>
      <Mascot size={size} className={styles.mascot} />
      <div className={styles.bubble}>
        <Tag id={id} className={styles.question}>
          {children}
        </Tag>
        {hint && <p className={styles.hint}>{hint}</p>}
      </div>
    </div>
  );
}
