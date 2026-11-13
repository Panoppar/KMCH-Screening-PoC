import { useState } from 'react';
import { CalendarDays, Eye, EyeOff, Hand, Lock } from 'lucide-react';
import { HealthWheel } from './HealthWheel';
import { DomainCarousel } from './DomainCarousel';
import { DomainSheet } from './DomainSheet';
import { STATE_VISUAL } from './domainVisuals';
import type { DomainState, HealthStatusData } from './types';
import styles from './HealthStatus.module.css';

interface HealthStatusPanelProps {
  data: HealthStatusData;
  /** Booking link in the hospital's LINE channel (we do not book appointments ourselves). */
  bookingHref?: string;
  /** 280 on mobile, 340 on desktop. */
  wheelSize?: number;
}

/**
 * "สถานะสุขภาพล่าสุด" block: wheel + counts + completeness + swipeable domain cards
 * + bottom sheet. Put the existing "บริการที่ควรได้รับ" list after this component.
 */
export function HealthStatusPanel({ data, bookingHref, wheelSize = 280 }: HealthStatusPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [hidden, setHidden] = useState(false);

  const { domains, profile } = data;
  const count = (s: DomainState) => domains.filter((d) => d.state === s).length;
  const missing = count('none');
  const complete = domains.length - missing;

  const open = (id: string, sub: number | null) => {
    setSelectedId(id);
    setExpanded(sub);
  };
  const close = () => {
    setSelectedId(null);
    setExpanded(null);
  };

  return (
    <section className={styles.panel} aria-labelledby="health-status-title">
      <div className={styles.panelTop}>
        <h2 id="health-status-title" className={styles.panelTitle}>
          สถานะสุขภาพ
        </h2>
        <button
          type="button"
          className={styles.iconButton}
          aria-pressed={hidden}
          aria-label={hidden ? 'แสดงรายละเอียด' : 'ซ่อนรายละเอียด'}
          onClick={() => {
            setHidden((h) => !h);
            close();
          }}
        >
          {hidden ? <EyeOff size={20} strokeWidth={2.2} aria-hidden="true" /> : <Eye size={20} strokeWidth={2.2} aria-hidden="true" />}
        </button>
      </div>

      <div className={styles.hero}>
        <div className={styles.heroHead}>
          <div>
            <div className={styles.name}>{profile.displayName}</div>
            <div className={styles.meta}>
              <CalendarDays size={14} strokeWidth={2.2} aria-hidden="true" />
              ประเมินล่าสุด {data.assessedAtText}
            </div>
          </div>
          <span className={styles.roundChip}>ครั้งที่ {data.assessmentNo}</span>
        </div>

        <HealthWheel
          domains={domains}
          profile={profile}
          selectedId={hidden ? null : selectedId}
          onSelect={(id) => (hidden ? setHidden(false) : open(id, null))}
          centerLabel={missing > 0 ? `ภาพรวม · รอข้อมูล ${missing} ด้าน` : undefined}
          size={wheelSize}
        />
        <p className={styles.tapHint}>
          <Hand size={16} strokeWidth={2.2} aria-hidden="true" />
          แตะสีรอบวงเพื่อดูแต่ละด้าน
        </p>

        <div className={styles.counts}>
          {(['good', 'attn', 'none'] as const).map((s) => (
            <div key={s} className={`${styles.countTile} ${styles[`countTile_${s}`]}`}>
              <div className={styles.countRow}>
                <span className={`${styles.badgeMd} ${styles[`badge_${s}`]}`} aria-hidden="true">
                  {STATE_VISUAL[s].symbol}
                </span>
                <span className={`${styles.countNumber} ${styles[`text_${s}`]}`}>{count(s)}</span>
              </div>
              <div className={styles.countLabel}>{STATE_VISUAL[s].label}</div>
            </div>
          ))}
        </div>
        <p className={styles.disclaimer}>ผลจากแบบคัดกรอง ไม่ใช่การวินิจฉัยโรค</p>
      </div>

      {missing > 0 && (
        <div className={styles.completeness}>
          <Lock size={22} strokeWidth={2.2} aria-hidden="true" />
          <div className={styles.completenessBody}>
            <div className={styles.completenessText}>
              ข้อมูลครบ <b>{complete}</b>/{domains.length} ด้าน · เติมข้อมูลที่ รพ. เพื่อปลดล็อกภาพรวม
            </div>
            <div
              className={styles.segments}
              style={{ gridTemplateColumns: `repeat(${domains.length}, minmax(0, 1fr))` }}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={domains.length}
              aria-valuenow={complete}
              aria-label="ความครบของข้อมูล"
            >
              {domains.map((_, i) => (
                <span key={i} className={i < complete ? styles.segOn : styles.segOff} />
              ))}
            </div>
          </div>
        </div>
      )}

      <div className={styles.sectionHead}>
        <h3 className={styles.sectionTitle}>รายด้าน</h3>
        <span className={styles.sectionHint}>ปัดเพื่อดูด้านอื่น →</span>
      </div>

      {hidden ? (
        <div className={styles.hiddenNote}>ซ่อนรายละเอียดอยู่ · แตะรูปตาด้านบนเพื่อแสดง</div>
      ) : (
        <DomainCarousel domains={domains} onOpen={open} overviewLocked={missing > 0} />
      )}

      {!hidden && selectedId && (
        <DomainSheet
          domains={domains}
          selectedId={selectedId}
          expanded={expanded}
          onExpand={setExpanded}
          onNavigate={(id) => open(id, null)}
          onClose={close}
          bookingHref={bookingHref}
        />
      )}
    </section>
  );
}
