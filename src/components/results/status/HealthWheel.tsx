import { useMemo } from 'react';
import { DOMAIN_ICONS, STATE_VISUAL } from './domainVisuals';
import type { HealthDomain, RecipientProfile } from './types';
import styles from './HealthStatus.module.css';

interface HealthWheelProps {
  domains: HealthDomain[];
  profile: RecipientProfile;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Small dark pill under the avatar, e.g. "ภาพรวม · รอข้อมูล 2 ด้าน". */
  centerLabel?: string;
  /** Outer diameter in px (280 mobile, 340 desktop). */
  size?: number;
}

const GAP_DEG = 2.5;
const toRad = (deg: number) => (deg * Math.PI) / 180;

function ringSegment(c: number, R: number, r: number, a0: number, a1: number) {
  const p = (rad: number, a: number) => [c + rad * Math.cos(toRad(a)), c + rad * Math.sin(toRad(a))];
  const [x0, y0] = p(R, a0);
  const [x1, y1] = p(R, a1);
  const [x2, y2] = p(r, a1);
  const [x3, y3] = p(r, a0);
  const f = (n: number) => n.toFixed(1);
  return `M${f(x0)} ${f(y0)}A${R} ${R} 0 0 1 ${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}A${r} ${r} 0 0 0 ${f(x3)} ${f(y3)}Z`;
}

function initials(name: string) {
  const t = name.trim();
  return t ? Array.from(t)[0] : '?';
}

/**
 * Segmented ring, one segment per domain, LINE avatar in the middle.
 * Each segment has a transparent 48×48 <button> on top of it, so the wheel is
 * keyboard- and screen-reader-accessible (the SVG itself is aria-hidden).
 */
export function HealthWheel({
  domains,
  profile,
  selectedId,
  onSelect,
  centerLabel,
  size = 280,
}: HealthWheelProps) {
  const geo = useMemo(() => {
    const c = size / 2;
    const R = size * 0.4714; // 132 at 280
    const r = size * 0.3214; // 90 at 280
    const step = 360 / domains.length;
    return domains.map((d, i) => {
      const a0 = -90 - step / 2 + i * step + GAP_DEG;
      const a1 = a0 + step - 2 * GAP_DEG;
      const mid = (a0 + a1) / 2;
      const rm = (R + r) / 2;
      return {
        d,
        path: ringSegment(c, R, r, a0, a1),
        cx: c + rm * Math.cos(toRad(mid)),
        cy: c + rm * Math.sin(toRad(mid)),
      };
    });
  }, [domains, size]);

  const iconSize = Math.round(size * 0.0786); // 22 at 280
  const avatar = Math.round(size * 0.5286); // 148 at 280

  return (
    <div className={styles.wheel} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        {geo.map(({ d, path }) => {
          const v = STATE_VISUAL[d.state];
          return (
            <path
              key={d.id}
              d={path}
              fill={v.segmentFill}
              stroke={d.state === 'none' ? 'var(--kq-gray-400, #9CA3AF)' : 'none'}
              strokeWidth={1.5}
              strokeDasharray={d.state === 'none' ? '4 3' : undefined}
            />
          );
        })}
        {geo.map(({ d, path }) =>
          d.id === selectedId ? (
            <path key={`sel-${d.id}`} d={path} fill="none" stroke="var(--kq-ink, #1F2937)" strokeWidth={3.5} strokeLinejoin="round" />
          ) : null,
        )}
        {geo.map(({ d, cx, cy }) => {
          const Icon = DOMAIN_ICONS[d.icon];
          return (
            <Icon
              key={`ic-${d.id}`}
              x={cx - iconSize / 2}
              y={cy - iconSize / 2}
              width={iconSize}
              height={iconSize}
              color={STATE_VISUAL[d.state].segmentIcon}
              strokeWidth={2.2}
            />
          );
        })}
      </svg>

      <div className={styles.avatar} style={{ width: avatar, height: avatar }} role="img" aria-label={`รูปโปรไฟล์ของ ${profile.displayName}`}>
        {profile.pictureUrl ? (
          <img src={profile.pictureUrl} alt="" referrerPolicy="no-referrer" />
        ) : (
          <span className={styles.avatarInitial}>{initials(profile.displayName)}</span>
        )}
      </div>

      {centerLabel && (
        <div className={styles.centerLabel} style={{ top: size * 0.714 }}>
          {centerLabel}
        </div>
      )}

      {geo.map(({ d, cx, cy }) => (
        <button
          key={`hit-${d.id}`}
          type="button"
          className={styles.wheelHit}
          style={{ left: cx - 24, top: cy - 24 }}
          aria-label={`ดูด้าน ${d.name} · ${d.resultLabel ?? STATE_VISUAL[d.state].label}`}
          aria-pressed={d.id === selectedId}
          onClick={() => onSelect(d.id)}
        />
      ))}
    </div>
  );
}
