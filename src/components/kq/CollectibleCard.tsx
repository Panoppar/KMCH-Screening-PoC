import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Check, CircleHelp, Shield, ShieldCheck, ShieldQuestion, X } from 'lucide-react';
import styles from './CollectibleCard.module.css';

export type CardStatus = 'done' | 'never' | 'unknown';

export interface CollectibleCardProps {
  /** Picture of the vaccine / check. */
  icon: ReactNode;
  name: string;
  status: CardStatus;
  onChange: (status: CardStatus) => void;
  /** Accessible names of the three answers, e.g. "เคยฉีดแล้ว" / "ไม่เคย" / "ไม่ทราบ". */
  labels: Record<CardStatus, string>;
}

const SHIELD: Record<CardStatus, ReactNode> = {
  done: <ShieldCheck size={30} />,
  never: <Shield size={30} />,
  unknown: <ShieldQuestion size={30} />,
};

/** Vaccine / check as a collectible card: shield turns orange when "done", with three answer buttons. */
export function CollectibleCard({ icon, name, status, onChange, labels }: CollectibleCardProps) {
  return (
    <div className={clsx(styles.card, styles[status])} role="group" aria-label={name}>
      <div className={styles.top}>
        <span className={styles.shield} aria-hidden="true">
          {SHIELD[status]}
        </span>
        <span className={styles.itemIcon} aria-hidden="true">
          {icon}
        </span>
      </div>
      <span className={styles.name}>{name}</span>
      <div className={styles.answers} role="radiogroup" aria-label={name}>
        {(['done', 'never', 'unknown'] as CardStatus[]).map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={status === s}
            title={labels[s]}
            className={clsx(styles.answer, styles[`a_${s}`], status === s && styles.picked)}
            onClick={() => onChange(s)}
          >
            <span aria-hidden="true" className={styles.answerIcon}>
              {s === 'done' ? <Check size={20} strokeWidth={3} /> : s === 'never' ? <X size={20} strokeWidth={3} /> : <CircleHelp size={20} />}
            </span>
            {/* Written meaning under each mark, so nobody has to guess what the icons stand for. */}
            <span className={styles.answerText}>{labels[s]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** "n / total" with small shields: how many of the cards are collected. */
export function CollectionMeter({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <div className={styles.meter} role="img" aria-label={`${label} ${done}/${total}`}>
      <span className={styles.meterShields} aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <ShieldCheck key={i} size={18} className={i < done ? styles.meterOn : styles.meterOff} />
        ))}
      </span>
      <span className={styles.meterCount} aria-hidden="true">
        {done}/{total}
      </span>
    </div>
  );
}
