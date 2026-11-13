import { useState, type ReactNode } from 'react';
import clsx from 'clsx';
import {
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronRight,
  Hourglass,
  MapPin,
  Package,
  RefreshCw,
  Repeat,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Availability } from '../../data/planItems';
import type { CostKind, DisplayRow, PackageDisplay } from '../../utils/carePlanDisplay';
import type { TimeWindowCode } from '../../types/screening';
import { summaryIcon, toneOf, useCardCost, usePick, type Tone } from './planHelpers';
import type { SummaryRow } from '../../utils/patientSummary';
import styles from './Plan.module.css';

/* ---------- Badges ---------- */

/** Availability as the person reads it (never staff wording). */
export function StatusBadge({ availability }: { availability: Availability }) {
  const { t } = useLanguage();
  const label = t.results.plan.availability[availability];
  return (
    <span className={clsx(styles.badge, styles[`st_${availability}`])}>
      {availability === 'available' && <Check size={12} strokeWidth={3} aria-hidden="true" />}
      {availability === 'referral' && <ArrowUpRight size={12} strokeWidth={3} aria-hidden="true" />}
      {label}
    </span>
  );
}

const STATUS_ICON: Record<Availability, ReactNode> = {
  available: <Check size={12} strokeWidth={3} aria-hidden="true" />,
  station: <MapPin size={12} aria-hidden="true" />,
  referral: <ArrowUpRight size={12} strokeWidth={3} aria-hidden="true" />,
  unconfirmed: <Hourglass size={12} aria-hidden="true" />,
  package_only: <Package size={12} aria-hidden="true" />,
};

/** Short form for plan cards: an icon and one or two words; the full wording is in the detail view. */
export function StatusChip({ availability }: { availability: Availability }) {
  const { t } = useLanguage();
  return (
    <span className={clsx(styles.badge, styles[`st_${availability}`])} title={t.results.plan.availability[availability]}>
      {STATUS_ICON[availability]}
      {t.results.plan.availabilityShort[availability]}
    </span>
  );
}

const COST_CLASS: Record<CostKind, string> = {
  free: 'cost_free',
  free_program: 'cost_free',
  scheme: 'cost_scheme',
  price: 'cost_price',
  ask: 'cost_ask',
  none: 'cost_ask',
};

/** Cost badge: the wording comes from the display layer (`row.cost`), only the style is chosen here. */
export function CostBadge({ kind, text }: { kind: CostKind; text: string }) {
  if (kind === 'none' || !text) return null;
  return <span className={clsx(styles.badge, styles[COST_CLASS[kind]])}>{text}</span>;
}

/* ---------- Plan list ---------- */

export function SummaryTiles({ counts }: { counts: [number, number, number] }) {
  const { t } = useLanguage();
  const tones: Tone[] = ['soon', 'later', 'routine'];
  const icons = [<CalendarClock size={22} key="s" />, <CalendarDays size={22} key="l" />, <RefreshCw size={22} key="r" />];
  return (
    <ul className={styles.tiles}>
      {tones.map((tone, i) => (
        <li key={tone} className={clsx(styles.tile, styles[`tone_${tone}`])}>
          <span className={styles.tileIcon} aria-hidden="true">
            {icons[i]}
          </span>
          <span className={styles.tileNum}>{counts[i]}</span>
          <span className={styles.tileLabel}>{t.results.plan.tiles[i]}</span>
        </li>
      ))}
    </ul>
  );
}

export function TimeGroupHeader({ window, label, count }: { window: TimeWindowCode; label: string; count: number }) {
  return (
    <div className={clsx(styles.groupHead, styles[`tone_${toneOf(window)}`])}>
      <h2 className={styles.groupTitle}>{label}</h2>
      <span className={styles.groupCount}>{count}</span>
      <span className={styles.groupLine} aria-hidden="true" />
    </div>
  );
}

export interface PlanCardProps {
  icon: ReactNode;
  tone: Tone;
  title: string;
  rows: DisplayRow[];
  /** When to get the service (time window), shown under the title. */
  when?: string;
  onOpen: () => void;
}

/** Card body is a real button (opens the detail view); the booking footer sits
 * outside it so "จองเลย" doesn't also trigger navigation. Place, cost wording
 * and reasons are in the detail view. */
export function PlanCard({ icon, tone, title, rows, when, onOpen }: PlanCardProps) {
  const { t } = useLanguage();
  const cost = useCardCost(rows);
  const primary = rows[0];
  const [booked, setBooked] = useState(false);
  const p = t.results.plan;
  const fastest = primary ? p.fastestTime[primary.availability] : undefined;
  return (
    <div className={clsx(styles.card, styles[`tone_${tone}`])}>
      <button type="button" className={styles.cardOpen} onClick={onOpen}>
        <span className={styles.cardIcon} aria-hidden="true">
          {icon}
        </span>
        <span className={styles.cardBody}>
          <span className={styles.cardTitle}>{title}</span>
          {when && (
            <span className={styles.cardWhen}>
              <CalendarClock size={14} aria-hidden="true" />
              {when}
            </span>
          )}
          <span className={styles.badges}>
            {primary && <StatusChip availability={primary.availability} />}
            {cost && cost.kind !== 'none' && (
              <span className={clsx(styles.badge, styles[COST_CLASS[cost.kind]])}>
                <Wallet size={12} aria-hidden="true" />
                {cost.text}
              </span>
            )}
            {rows.length > 1 && <span className={clsx(styles.badge, styles.count)}>{t.results.plan.itemCount(rows.length)}</span>}
          </span>
        </span>
        <span className={styles.cardMore}>
          {t.results.plan.more}
          <ChevronRight size={18} aria-hidden="true" />
        </span>
      </button>

      {fastest && (
        <div className={styles.cardBook}>
          <span className={styles.cardFastest}>
            <Hourglass size={13} aria-hidden="true" />
            {p.fastestLabel}: {fastest}
          </span>
          <button
            type="button"
            className={clsx(styles.bookBtn, booked && styles.bookBtnDone)}
            disabled={booked}
            onClick={() => setBooked(true)}
          >
            {booked ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : <CalendarPlus size={14} aria-hidden="true" />}
            {booked ? p.booked : p.bookNow}
          </button>
        </div>
      )}
    </div>
  );
}

/** Health summary by area (sugar, blood pressure, heart rate, mood...), shown before the services. */
export function HealthSummary({ rows }: { rows: SummaryRow[] }) {
  const { t } = useLanguage();
  const pick = usePick();
  if (rows.length === 0) return null;
  return (
    <section className={styles.summary} aria-labelledby="plan-summary">
      <h2 id="plan-summary" className={styles.plainHead}>
        {t.results.plan.summaryTitle}
      </h2>
      <ul className={styles.summaryList}>
        {rows.map((r) => (
          <li key={r.key} className={clsx(styles.summaryRow, styles[`sum_${r.tone}`])}>
            <span className={styles.summaryIcon} aria-hidden="true">
              {summaryIcon(r.key)}
            </span>
            <span className={styles.summaryBody}>
              <span className={styles.summaryTitle}>
                {pick(r.title)}
                {r.reading && <span className={styles.summaryReading}>{r.reading}</span>}
              </span>
              <span className={styles.summaryText}>{pick(r.text)}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Services and options (right column on desktop) ---------- */

export function ServiceRow({ icon, name, tone }: { icon: ReactNode; name: string; tone: Tone }) {
  return (
    <li className={styles.serviceRow}>
      <span className={clsx(styles.serviceIcon, styles[`tone_${tone}`])} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.serviceName}>{name}</span>
    </li>
  );
}

/** Optional programme: shows overlap with the plan vs. what it adds. Never ranks or praises it. */
export function PackageOverlapCard({ pkg }: { pkg: PackageDisplay }) {
  const { language, t } = useLanguage();
  const pick = usePick();
  const p = t.results.plan;
  const [open, setOpen] = useState(false);
  const [booked, setBooked] = useState(false);
  const overlap = pkg.overlaps.length;
  const extra = pkg.extras.length + (pkg.moreExtras ? 1 : 0);

  return (
    <article className={styles.pkg}>
      <div className={styles.pkgHead}>
        <span className={styles.pkgIcon} aria-hidden="true">
          <Package size={20} />
        </span>
        <h3 className={styles.pkgName}>{pick(pkg.name)}</h3>
        {pkg.price != null && (
          <span className={styles.pkgPrice}>
            <strong>{pkg.price.toLocaleString(language === 'th' ? 'th-TH' : 'en-US')}</strong> {p.baht}
            {pkg.priceDraft && <small> · {p.draftPrice}</small>}
          </span>
        )}
      </div>
      {pkg.reasons.length > 0 && (
        <p className={styles.pkgBrief}>{pkg.reasons.map((r) => pick(r)).join(' · ')}</p>
      )}
      <p className={styles.pkgFreq}>
        <Repeat size={14} aria-hidden="true" />
        {pick(pkg.frequency)}
      </p>

      <div className={styles.compare} role="img" aria-label={`${p.inPlan} ${overlap} · ${p.extra} ${extra}`}>
        <span className={styles.cmpOverlap} style={{ flexGrow: overlap }} />
        <span className={styles.cmpExtra} style={{ flexGrow: extra }} />
      </div>
      <div className={styles.badges}>
        {overlap > 0 && (
          <span className={clsx(styles.badge, styles.chipOverlap)}>
            <Check size={12} strokeWidth={3} aria-hidden="true" />
            {p.inPlan} {overlap}
          </span>
        )}
        {extra > 0 && (
          <span className={clsx(styles.badge, styles.chipExtra)}>
            {p.extra} {pkg.extras.length}
            {pkg.moreExtras ? '+' : ''}
          </span>
        )}
      </div>

      <button
        type="button"
        className={clsx(styles.bookBtn, styles.pkgBook, booked && styles.bookBtnDone)}
        disabled={booked}
        onClick={() => setBooked(true)}
      >
        {booked ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : <CalendarPlus size={14} aria-hidden="true" />}
        {booked ? p.booked : p.bookNow}
      </button>

      <button type="button" className={styles.detailBtn} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {open ? p.hideItems : p.allItems}
        <ChevronRight size={18} aria-hidden="true" className={open ? styles.chevUp : undefined} />
      </button>
      {open && (
        <div className={styles.pkgCols}>
          {overlap > 0 && (
            <div>
              <h4>{p.inPlan}</h4>
              <ul>
                {pkg.overlaps.map((o, i) => (
                  <li key={i}>{pick(o)}</li>
                ))}
              </ul>
            </div>
          )}
          {pkg.extras.length > 0 && (
            <div>
              <h4>{p.extra}</h4>
              <ul>
                {pkg.extras.map((o, i) => (
                  <li key={i}>{pick(o)}</li>
                ))}
                {pkg.moreExtras && <li>…</li>}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
