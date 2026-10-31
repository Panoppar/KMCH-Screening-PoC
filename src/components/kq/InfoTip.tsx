import { useId, useState, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import styles from './InfoTip.module.css';

export interface InfoRowProps {
  /** Short heading, e.g. "วิธีตอบ". */
  title: string;
  /** Accessible name of the button. */
  label: string;
  children: ReactNode;
}

/** Replaces a paragraph of explanation by one short line with an "i" that reveals it. */
export function InfoRow({ title, label, children }: InfoRowProps) {
  return (
    <div className={styles.row}>
      <span className={styles.rowTitle}>{title}</span>
      <InfoTip label={label}>{children}</InfoTip>
    </div>
  );
}

export interface InfoTipProps {
  /** The explanation, shown only when the "i" button is pressed. */
  children: ReactNode;
  /** Accessible name of the button, e.g. "ข้อมูลเพิ่มเติม". */
  label: string;
}

/**
 * Moves secondary explanation text behind an "i" button so the page stays short.
 * Renders a button plus a full-width panel; place it inside a flex-wrap row.
 */
export function InfoTip({ children, label }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <button
        type="button"
        className={styles.btn}
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        <Info size={18} aria-hidden="true" />
      </button>
      {open && (
        <div id={id} className={styles.panel} role="note">
          {children}
        </div>
      )}
    </>
  );
}
