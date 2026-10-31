import { Phone } from 'lucide-react';
import styles from './HotlineCard.module.css';

export interface HotlineCardProps {
  /** e.g. "สายด่วนสุขภาพจิต". */
  title: string;
  /** Dialable number, default 1323. */
  number?: string;
  /** e.g. "24 ชม.". */
  hours: string;
}

/** Always on screen in calm mode. */
export function HotlineCard({ title, number = '1323', hours }: HotlineCardProps) {
  return (
    <a className={styles.card} href={`tel:${number}`}>
      <span className={styles.icon} aria-hidden="true">
        <Phone size={20} />
      </span>
      <span className={styles.text}>
        {title} <strong className={styles.number}>{number}</strong> · {hours}
      </span>
    </a>
  );
}
