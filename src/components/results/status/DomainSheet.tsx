import { useEffect, useRef, type KeyboardEvent } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Stethoscope, X } from 'lucide-react';
import { DOMAIN_ICONS, STATE_VISUAL } from './domainVisuals';
import type { HealthDomain } from './types';
import styles from './HealthStatus.module.css';

interface DomainSheetProps {
  domains: HealthDomain[];
  selectedId: string;
  /** Index of the expanded sub-item, or null. */
  expanded: number | null;
  onExpand: (index: number | null) => void;
  onNavigate: (id: string) => void;
  onClose: () => void;
  /** Where "นัดผ่าน LINE" goes (hospital booking channel in LINE). */
  bookingHref?: string;
}

/** Bottom sheet with one domain's detail. Navigates ‹ › through domains in wheel order. */
export function DomainSheet({
  domains,
  selectedId,
  expanded,
  onExpand,
  onNavigate,
  onClose,
  bookingHref = '#',
}: DomainSheetProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const index = Math.max(0, domains.findIndex((d) => d.id === selectedId));
  const d = domains[index];
  const v = STATE_VISUAL[d.state];
  const Icon = DOMAIN_ICONS[d.icon];
  const n = domains.length;

  // Move focus into the sheet when it opens or the domain changes.
  useEffect(() => {
    dialogRef.current?.focus();
  }, [selectedId]);

  // Escape closes — handled on the dialog itself, not as a global listener.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className={styles.sheetLayer}>
      <button type="button" className={styles.scrim} aria-label="ปิดรายละเอียด" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={d.name}
        tabIndex={-1}
        className={styles.sheet}
        onKeyDown={onKeyDown}
      >
        <div className={styles.grabber} aria-hidden="true" />

        <div className={styles.sheetHead}>
          <span className={`${styles.iconBoxLg} ${styles[`tone_${d.state}`]}`}>
            <Icon size={28} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className={styles.sheetTitleWrap}>
            <h2 className={styles.sheetTitle}>{d.name}</h2>
            <span className={`${styles.statePill} ${styles[`pill_${d.state}`]}`}>
              {v.symbol} {v.label}
            </span>
          </div>
          <button type="button" className={styles.iconButton} aria-label="ปิด" onClick={onClose}>
            <X size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>

        <p className={styles.summary}>{d.summary}</p>

        {d.subs.length > 0 && <h3 className={styles.sheetSection}>ข้อย่อย</h3>}
        <div className={styles.rows}>
          {d.subs.map((s, j) => {
            const isOpen = expanded === j;
            const panelId = `sub-${d.id}-${j}`;
            return (
              <div key={j} className={`${styles.rowWrap} ${isOpen ? styles.rowOpen : ''}`}>
                <button
                  type="button"
                  className={styles.rowButton}
                  aria-expanded={isOpen}
                  aria-controls={s.note ? panelId : undefined}
                  onClick={() => onExpand(isOpen ? null : j)}
                >
                  <span className={`${styles.badgeMd} ${styles[`badge_${s.state}`]}`} aria-hidden="true">
                    {STATE_VISUAL[s.state].symbol}
                  </span>
                  <span className={styles.rowLabel}>{s.label}</span>
                  <span className={styles.rowValue}>{s.value}</span>
                  {s.note && (
                    <ChevronDown size={16} strokeWidth={2.4} aria-hidden="true" className={isOpen ? styles.chevOpen : styles.chev} />
                  )}
                </button>
                {isOpen && s.note && (
                  <div id={panelId} className={styles.rowNote}>
                    {s.note}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {d.serviceTitle && (
          <div className={styles.serviceBox}>
            <Stethoscope size={22} strokeWidth={2} aria-hidden="true" className={styles.serviceIcon} />
            <span className={styles.serviceTitle}>{d.serviceTitle}</span>
            <a className={styles.serviceLink} href={bookingHref}>
              นัดผ่าน LINE
            </a>
          </div>
        )}

        <div className={styles.sheetNav}>
          <button
            type="button"
            className={styles.navPrev}
            aria-label="ด้านก่อนหน้า"
            onClick={() => onNavigate(domains[(index + n - 1) % n].id)}
          >
            <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
          <div className={styles.navDots} aria-hidden="true">
            {domains.map((x, i) => (
              <span key={x.id} className={i === index ? styles.dotOn : styles.dot} />
            ))}
          </div>
          <button
            type="button"
            className={styles.navNext}
            aria-label="ด้านถัดไป"
            onClick={() => onNavigate(domains[(index + 1) % n].id)}
          >
            <ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
