import { ChevronRight, Lock } from 'lucide-react';
import { DOMAIN_ICONS, STATE_VISUAL, byAttentionFirst } from './domainVisuals';
import type { HealthDomain } from './types';
import styles from './HealthStatus.module.css';

interface DomainCarouselProps {
  domains: HealthDomain[];
  /** subIndex = which sub-item was tapped (opens the sheet with it expanded). */
  onOpen: (id: string, subIndex: number | null) => void;
  /** Show the locked "ภาพรวมสุขภาพ" card at the end while data is incomplete. */
  overviewLocked: boolean;
  /** Max sub-items shown on a card (the sheet shows all). */
  maxSubs?: number;
}

export function DomainCarousel({ domains, onOpen, overviewLocked, maxSubs = 3 }: DomainCarouselProps) {
  const sorted = [...domains].sort(byAttentionFirst);

  return (
    <div className={styles.carousel} role="list" aria-label="สถานะรายด้าน">
      {sorted.map((d) => {
        const v = STATE_VISUAL[d.state];
        const Icon = DOMAIN_ICONS[d.icon];
        return (
          <div key={d.id} role="listitem" className={`${styles.card} ${styles[`card_${d.state}`]}`}>
            <button type="button" className={styles.cardHead} onClick={() => onOpen(d.id, null)} aria-label={`ดูรายละเอียด ${d.name}`}>
              <span className={`${styles.iconBox} ${styles[`tone_${d.state}`]}`}>
                <Icon size={22} strokeWidth={2} aria-hidden="true" />
              </span>
              <span className={styles.cardTitle}>
                <span className={styles.cardName}>{d.name}</span>
                <span className={`${styles.stateText} ${styles[`text_${d.state}`]}`}>{d.resultLabel ?? v.label}</span>
              </span>
              <span className={`${styles.badge} ${styles[`badge_${d.state}`]}`} aria-hidden="true">
                {v.symbol}
              </span>
            </button>

            <div className={styles.cardBig}>
              {d.big && <span className={`${styles.bigNumber} ${styles[`text_${d.state}`]}`}>{d.big}</span>}
              {d.unit && <span className={styles.bigUnit}>{d.unit}</span>}
            </div>

            <div className={styles.subList}>
              {d.subs.slice(0, maxSubs).map((s, j) => (
                <button key={j} type="button" className={styles.subRow} onClick={() => onOpen(d.id, j)}>
                  <span className={`${styles.badgeSm} ${styles[`badge_${s.state}`]}`} aria-hidden="true">
                    {STATE_VISUAL[s.state].symbol}
                  </span>
                  <span className={styles.subLabel}>{s.label}</span>
                  <span className={styles.subValue}>{s.value}</span>
                  <ChevronRight size={14} strokeWidth={2.6} aria-hidden="true" className={styles.subChevron} />
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {overviewLocked && (
        <div role="listitem" className={styles.lockedCard}>
          <Lock size={26} strokeWidth={2} aria-hidden="true" />
          <div className={styles.lockedTitle}>ภาพรวมสุขภาพ</div>
          <div className={styles.lockedHint}>ปลดล็อกเมื่อข้อมูลครบ</div>
        </div>
      )}
    </div>
  );
}
