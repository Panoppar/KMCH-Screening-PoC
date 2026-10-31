import type { ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { TIME_WINDOW_LABELS } from '../../data/serviceCatalog';
import { AVAILABILITY_LABEL, type Availability, type CardKey } from '../../data/planItems';
import type {
  CarePlanDisplay,
  CostKind,
  DisplayCard,
  DisplayRow,
  PackageDisplay,
} from '../../utils/carePlanDisplay';
import type { SummaryRow, Tone } from '../../utils/patientSummary';
import type { CarePlan, PlanSignals, TimeWindowCode } from '../../types/screening';
import { Alert } from '../common/Alert';

const AVAILABILITY_CLASS: Record<Availability, string> = {
  available: 'badge-green',
  station: 'badge-blue',
  referral: 'badge-orange',
  unconfirmed: 'badge-gray',
  package_only: 'badge-gray',
};

/** Colour family + icon per time window: red = today, orange = soon, blue = later, green = routine. */
const WINDOW_STYLE: Record<TimeWindowCode, { cls: string; icon: string }> = {
  U4: { cls: 'win-red', icon: '🚨' },
  U3: { cls: 'win-orange', icon: '⏰' },
  U2: { cls: 'win-orange', icon: '📅' },
  U1: { cls: 'win-blue', icon: '🗓️' },
  U0: { cls: 'win-green', icon: '🔁' },
};

const CARD_ICON: Record<CardKey, string> = {
  checkup: '🩺',
  chronic: '💊',
  memory: '🧠',
  cert: '📄',
  care: '🤝',
  pharm: '💊',
  selfcare: '🏠',
  rehab: '🦽',
  mental: '💚',
  vaccine: '💉',
  screening: '🔬',
  smoking: '🚭',
  alcohol: '🍺',
  occ: '👷',
  child: '🧒',
  assess: '📋',
};

const SUMMARY_ICON: Record<string, string> = {
  overall: '❤️',
  glucose: '🩸',
  bp: '🫀',
  complication: '⚠️',
  adl: '🚶',
  support: '🤝',
  medicines: '💊',
  selfcare: '🏠',
  memory: '🧠',
  mood: '😊',
  weight: '⚖️',
  smoking: '🚭',
  alcohol: '🍺',
};

const TONE_ICON: Record<Tone, string> = { good: '✅', watch: '👀', act: '❗', info: 'ℹ️' };
/** Most urgent first so the eye lands on what needs attention. */
const TONE_ORDER: Record<Tone, number> = { act: 0, watch: 1, info: 2, good: 3 };
const TONE_LABEL: Record<Tone, { th: string; en: string }> = {
  good: { th: 'ปกติ', en: 'OK' },
  watch: { th: 'ติดตาม', en: 'Watch' },
  act: { th: 'ควรดูแล', en: 'Act' },
  info: { th: 'ยังไม่ครบ', en: 'Pending' },
};
const TONE_COLOR: Record<Tone, string> = {
  good: 'var(--success)',
  watch: '#e0a100',
  act: 'var(--primary-orange)',
  info: '#9aa7b5',
};

const COST_CLASS: Record<CostKind, string> = {
  free: 'cost-free',
  free_program: 'cost-free',
  scheme: 'cost-scheme',
  price: 'cost-price',
  ask: 'cost-ask',
  none: 'cost-ask',
};

/* ---------- Small building blocks ---------- */

type Bi = { th: string; en: string };
const pick = (isTh: boolean, b: Bi) => (isTh ? b.th : b.en);

function Panel({
  icon,
  title,
  color,
  aside,
  children,
  className = '',
}: {
  icon: string;
  title: string;
  color: 'teal' | 'orange' | 'purple' | 'blue';
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`db-panel db-${color} ${className}`}>
      <header className="db-panel-head">
        <span className="db-panel-icon" aria-hidden="true">{icon}</span>
        <h2>{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  );
}

/** Overall cost signal of a card, as one short chip. */
function costChip(rows: DisplayRow[]): { icon: string; th: string; en: string; cls: string } | null {
  if (rows.length === 0) return null;
  const kinds = rows.map((r) => r.costKind);
  if (kinds.every((k) => k === 'free' || k === 'free_program'))
    return { icon: '🆓', th: 'ฟรี', en: 'Free', cls: 'chip-green' };
  if (kinds.every((k) => k === 'free' || k === 'free_program' || k === 'scheme'))
    return { icon: '🪪', th: 'ใช้สิทธิได้', en: 'Covered', cls: 'chip-green' };
  if (kinds.some((k) => k === 'price')) return { icon: '💰', th: 'มีค่าใช้จ่าย', en: 'Has cost', cls: 'chip-orange' };
  return { icon: '❔', th: 'สอบถามค่าใช้จ่าย', en: 'Ask cost', cls: 'chip-gray' };
}

/* ---------- Top: status + KPI tiles ---------- */

function StatusBar({ plan, display, summary }: { plan: CarePlan; display: CarePlanDisplay; summary: SummaryRow[] }) {
  const { language } = useLanguage();
  const isTh = language === 'th';

  const tone = plan.hasRedFlag || display.hasToday
    ? { cls: 'win-red', icon: '🚨', title: b('มีเรื่องที่ต้องทำวันนี้', 'Something needs doing today') }
    : display.soonCount > 0
      ? { cls: 'win-orange', icon: '⏰', title: b('มีเรื่องที่ควรทำเร็วๆ นี้', 'A few things to do soon') }
      : display.routineCount > 0
        ? { cls: 'win-blue', icon: '🗓️', title: b('ตรวจตามรอบได้เลย', 'Routine checks coming up') }
        : { cls: 'win-green', icon: '✅', title: b('สุขภาพดี ไม่มีเรื่องเร่งด่วน', 'All good — nothing urgent') };

  const actN = summary.filter((r) => r.tone === 'act').length;
  const okN = summary.filter((r) => r.tone === 'good').length;
  const todo = display.groups.reduce((n, g) => n + g.cards.length, 0);
  const first = display.groups[0]?.window;

  return (
    <div className={`db-status ${tone.cls}`}>
      <div className="db-status-main">
        <span className="db-status-icon" aria-hidden="true">{tone.icon}</span>
        <div>
          <small>{isTh ? 'ผลโดยรวม' : 'Overall'}</small>
          <strong>{pick(isTh, tone.title)}</strong>
        </div>
      </div>
      <div className="db-kpis">
        <Kpi icon="✅" value={`${okN}/${summary.length}`} label={isTh ? 'ด้านที่ปกติ' : 'Areas OK'} cls="k-green" />
        <Kpi icon="❗" value={String(actN)} label={isTh ? 'ด้านที่ควรดูแล' : 'Need care'} cls={actN ? 'k-orange' : 'k-gray'} />
        <Kpi icon="📋" value={String(todo)} label={isTh ? 'สิ่งที่ต้องทำ' : 'To do'} cls="k-blue" />
        {first && (
          <Kpi
            icon={WINDOW_STYLE[first].icon}
            value={TIME_WINDOW_LABELS[first][language]}
            label={isTh ? 'เริ่มเรื่องแรก' : 'First step'}
            cls="k-text"
          />
        )}
      </div>
    </div>
  );
}

function b(th: string, en: string): Bi {
  return { th, en };
}

function Kpi({ icon, value, label, cls }: { icon: string; value: string; label: string; cls: string }) {
  return (
    <div className={`db-kpi ${cls}`}>
      <span className="db-kpi-icon" aria-hidden="true">{icon}</span>
      <b>{value}</b>
      <small>{label}</small>
    </div>
  );
}

/* ---------- Left: health ---------- */

/** Donut of how many areas are OK / watch / act. */
function Donut({ rows }: { rows: SummaryRow[] }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const order: Tone[] = ['good', 'watch', 'act', 'info'];
  const counts = order.map((t) => ({ tone: t, n: rows.filter((r) => r.tone === t).length }));
  const total = rows.length || 1;
  const R = 42;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="db-donut">
      <svg viewBox="0 0 100 100" role="img" aria-label={`${counts[0].n}/${rows.length}`}>
        <circle cx="50" cy="50" r={R} fill="none" stroke="#edf1f5" strokeWidth="13" />
        {counts
          .filter((c) => c.n > 0)
          .map((c) => {
            const len = (c.n / total) * C;
            const el = (
              <circle
                key={c.tone}
                cx="50"
                cy="50"
                r={R}
                fill="none"
                stroke={TONE_COLOR[c.tone]}
                strokeWidth="13"
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 50 50)"
              />
            );
            offset += len;
            return el;
          })}
        <text x="50" y="50" textAnchor="middle" className="donut-num">{rows.length}</text>
        <text x="50" y="64" textAnchor="middle" className="donut-cap">{isTh ? 'ด้าน' : 'areas'}</text>
      </svg>
      <ul>
        {counts
          .filter((c) => c.n > 0)
          .map((c) => (
            <li key={c.tone}>
              <span className="dot" style={{ background: TONE_COLOR[c.tone] }} />
              {pick(isTh, TONE_LABEL[c.tone])}
              <strong>{c.n}</strong>
            </li>
          ))}
      </ul>
    </div>
  );
}

interface Zone {
  to: number;
  color: string;
  label: Bi;
}

const G = 'var(--success)';
const Y = '#e0a100';
const R = 'var(--primary-orange)';
const GLUCOSE_ZONES: Zone[] = [
  { to: 100, color: G, label: b('ปกติ', 'Normal') },
  { to: 126, color: Y, label: b('เสี่ยง', 'Raised') },
  { to: 200, color: R, label: b('สูง', 'High') },
];
const BP_ZONES: Zone[] = [
  { to: 120, color: G, label: b('ปกติ', 'Normal') },
  { to: 140, color: Y, label: b('ค่อนข้างสูง', 'Raised') },
  { to: 200, color: R, label: b('สูง', 'High') },
];
const BMI_ZONES: Zone[] = [
  { to: 18.5, color: Y, label: b('ผอม', 'Low') },
  { to: 23, color: G, label: b('สมส่วน', 'Healthy') },
  { to: 25, color: Y, label: b('เกิน', 'Over') },
  { to: 35, color: R, label: b('อ้วน', 'Obese') },
];

/** Compact reading tile: icon, number, status and a coloured range bar. */
function Meter({ row, value, min, max, zones }: { row: SummaryRow; value: number; min: number; max: number; zones: Zone[] }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const span = max - min;
  const pct = Math.min(100, Math.max(0, ((value - min) / span) * 100));
  let from = min;
  return (
    <div className={`db-meter t-${row.tone}`} title={pick(isTh, row.text)}>
      <div className="db-meter-top">
        <span className="db-meter-icon" aria-hidden="true">{SUMMARY_ICON[row.key]}</span>
        <span className="db-meter-name">{pick(isTh, row.title)}</span>
      </div>
      <div className="db-meter-value">{row.reading ?? value}</div>
      <div className="db-bar">
        {zones.map((z) => {
          const w = ((Math.min(z.to, max) - from) / span) * 100;
          from = Math.min(z.to, max);
          return <span key={z.to} style={{ width: `${w}%`, background: z.color }} />;
        })}
        <i style={{ left: `${pct}%` }} />
      </div>
      <span className="db-pill" style={{ background: TONE_COLOR[row.tone] }}>
        {TONE_ICON[row.tone]} {pick(isTh, TONE_LABEL[row.tone])}
      </span>
    </div>
  );
}

function HealthPanel({ rows, signals }: { rows: SummaryRow[]; signals: PlanSignals }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  if (rows.length === 0) return null;

  const byKey = (k: string) => rows.find((r) => r.key === k);
  const meters = [
    { key: 'glucose', v: signals.fbs, min: 60, max: 200, zones: GLUCOSE_ZONES },
    { key: 'bp', v: signals.sbp, min: 90, max: 200, zones: BP_ZONES },
    { key: 'weight', v: signals.bmi, min: 15, max: 35, zones: BMI_ZONES },
  ].filter((m) => m.v != null && byKey(m.key));
  const meterKeys = new Set(meters.map((m) => m.key));
  const others = rows
    .filter((r) => !meterKeys.has(r.key) && r.key !== 'overall')
    .sort((a, c) => TONE_ORDER[a.tone] - TONE_ORDER[c.tone]);

  return (
    <Panel icon="🩺" title={isTh ? 'สุขภาพของคุณ' : 'Your health'} color="teal">
      <Donut rows={rows} />

      {meters.length > 0 && (
        <div className="db-meters">
          {meters.map((m) => (
            <Meter key={m.key} row={byKey(m.key)!} value={m.v!} min={m.min} max={m.max} zones={m.zones} />
          ))}
        </div>
      )}

      {others.length > 0 && (
        <div className="db-areas">
          {others.map((row) => (
            <details className={`db-area t-${row.tone}`} key={row.key}>
              <summary>
                <span className="db-area-icon" aria-hidden="true">{SUMMARY_ICON[row.key] ?? '📌'}</span>
                <span className="db-area-name">{pick(isTh, row.title)}</span>
                <span className="db-dot" style={{ background: TONE_COLOR[row.tone] }} title={pick(isTh, TONE_LABEL[row.tone])} />
              </summary>
              <p>{pick(isTh, row.text)}</p>
            </details>
          ))}
        </div>
      )}
      <p className="db-foot">ℹ️ {isTh ? 'แตะที่แต่ละด้านเพื่อดูคำอธิบาย · เป็นการคัดกรอง ไม่ใช่การวินิจฉัย' : 'Tap an area for details · screening, not a diagnosis'}</p>
    </Panel>
  );
}

/* ---------- Right: what to do ---------- */

function RowDetail({ row }: { row: DisplayRow }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const cost = isTh ? row.cost.th : row.cost.en;
  return (
    <div className="db-row">
      <div className="db-row-name">
        <b>{pick(isTh, row.name)}</b>
        <span className={`badge ${AVAILABILITY_CLASS[row.availability]}`}>{pick(isTh, AVAILABILITY_LABEL[row.availability])}</span>
      </div>
      <ul className="db-facts">
        <li><span aria-hidden="true">📍</span>{pick(isTh, row.where)}</li>
        {cost && <li className={COST_CLASS[row.costKind]}><span aria-hidden="true">💰</span>{cost}</li>}
        {row.secondTier && <li><span aria-hidden="true">➡️</span>{pick(isTh, row.secondTier)}</li>}
        {row.tip && <li><span aria-hidden="true">💡</span>{pick(isTh, row.tip)}</li>}
      </ul>
    </div>
  );
}

function TaskItem({ card, open }: { card: DisplayCard; open: boolean }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const chip = costChip(card.rows);
  return (
    <details className="db-task" open={open}>
      <summary>
        <span className="db-task-icon" aria-hidden="true">{CARD_ICON[card.cardKey] ?? '📋'}</span>
        <span className="db-task-body">
          <span className="db-task-title">{pick(isTh, card.title)}</span>
          <span className="db-task-chips">
            <span className="chip chip-blue">🧾 {card.rows.length} {isTh ? 'รายการ' : card.rows.length === 1 ? 'item' : 'items'}</span>
            {chip && <span className={`chip ${chip.cls}`}>{chip.icon} {isTh ? chip.th : chip.en}</span>}
          </span>
        </span>
        <span className="db-chev" aria-hidden="true">›</span>
      </summary>
      <div className="db-task-detail">
        {card.reasons.length > 0 && (
          <p className="db-why">💡 {card.reasons.map((r) => pick(isTh, r)).join(' · ')}</p>
        )}
        {card.rows.map((row) => (
          <RowDetail key={row.key} row={row} />
        ))}
      </div>
    </details>
  );
}

function TodoPanel({ display, plan }: { display: CarePlanDisplay; plan: CarePlan }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const mentalFlag = plan.redFlags.some((f) => f.code === 'self_harm_ideation');
  const total = display.groups.reduce((n, g) => n + g.cards.length, 0);

  return (
    <Panel
      icon="📌"
      title={isTh ? 'แนวทางปฏิบัติและการตรวจสุขภาพที่แนะนำ' : 'Recommended Health Checkups and Guidelines'}
      color="orange"
      aside={total > 0 && <span className="db-count">{total}</span>}
    >
      {plan.hasRedFlag && (
        <Alert variant="danger" title={isTh ? 'กรุณารอพบเจ้าหน้าที่ก่อนกลับ' : 'Please see staff before you leave'}>
          {isTh ? 'เจ้าหน้าที่ได้รับแจ้งแล้ว' : 'Staff have been notified.'}
          {mentalFlag && (
            <>
              <br />
              📞 {isTh ? 'สายด่วนสุขภาพจิต 1323 (24 ชม.)' : 'Mental Health Hotline 1323 (24 h)'}
            </>
          )}
        </Alert>
      )}

      {display.isEmpty && (
        <div className="db-empty">
          <span aria-hidden="true">🎉</span>
          <p>{isTh ? 'ยังไม่มีเรื่องที่ต้องทำ ตรวจสุขภาพครั้งต่อไปภายใน 1 ปี' : 'Nothing to do now. Next check-up within a year.'}</p>
        </div>
      )}

      <div className="db-timeline">
        {display.groups.map((group, gi) => (
          <div key={group.window} id={`win-${group.window}`} className={`db-step ${WINDOW_STYLE[group.window].cls}`}>
            <div className="db-step-head">
              <span className="db-step-dot" aria-hidden="true">{WINDOW_STYLE[group.window].icon}</span>
              <h3>{TIME_WINDOW_LABELS[group.window][language]}</h3>
              <span className="db-step-count">{group.cards.length}</span>
            </div>
            <div className="db-tasks">
              {group.cards.map((card) => (
                <TaskItem key={card.id} card={card} open={gi === 0 && group.window === 'U4'} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {total > 0 && (
        <p className="db-foot">👆 {isTh ? 'แตะแต่ละเรื่องเพื่อดูสถานที่และค่าใช้จ่าย · ระบบจะเตือนเมื่อใกล้ถึงกำหนด' : 'Tap an item for place and cost · you will get reminders'}</p>
      )}
    </Panel>
  );
}

/* ---------- Bottom row ---------- */

function ElderPanel({ display }: { display: CarePlanDisplay }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  if (display.elder.length === 0) return null;
  return (
    <Panel icon="👵" title={isTh ? 'ผู้สูงอายุที่คุณดูแล' : 'Older person you care for'} color="blue">
      {display.elder.map((e) => (
        <details className="db-task" key={e.id} open>
          <summary>
            <span className="db-task-icon" aria-hidden="true">🧠</span>
            <span className="db-task-body">
              <span className="db-task-title">{pick(isTh, e.title)}</span>
              {e.kind === 'memory_check' && (
                <span className="db-task-chips"><span className="chip chip-orange">📅 {TIME_WINDOW_LABELS.U2[language]}</span></span>
              )}
            </span>
            <span className="db-chev" aria-hidden="true">›</span>
          </summary>
          <div className="db-task-detail">
            {e.reasons.length > 0 && <p className="db-why">💡 {e.reasons.map((r) => pick(isTh, r)).join(' · ')}</p>}
            {e.rows.map((row) => (
              <RowDetail key={row.key} row={row} />
            ))}
            {e.notes.map((n, i) => (
              <p className="db-foot" key={i}>{pick(isTh, n)}</p>
            ))}
          </div>
        </details>
      ))}
    </Panel>
  );
}

function TipsPanel({ display }: { display: CarePlanDisplay }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  if (display.advice.length === 0) return null;
  return (
    <Panel icon="💬" title={isTh ? 'คำแนะนำ' : 'Tips'} color="teal">
      <ul className="db-tips">
        {display.advice.map((a) => (
          <li key={a.key}><span aria-hidden="true">💡</span>{pick(isTh, a.text)}</li>
        ))}
      </ul>
    </Panel>
  );
}

function PackageCard({ pkg }: { pkg: PackageDisplay }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  return (
    <details className="db-pkg">
      <summary>
        <span className="db-pkg-icon" aria-hidden="true">📦</span>
        <span className="db-pkg-body">
          <b>{pick(isTh, pkg.name)}</b>
          <span className="db-task-chips">
            <span className="chip chip-blue">🗓️ {pick(isTh, pkg.frequency)}</span>
            {pkg.overlaps.length > 0 && (
              <span className="chip chip-green">✔️ {isTh ? `ตรงกับแผน ${pkg.overlaps.length} รายการ` : `${pkg.overlaps.length} in your plan`}</span>
            )}
          </span>
        </span>
        {pkg.price != null && (
          <span className="db-pkg-price">
            <b>{pkg.price.toLocaleString(isTh ? 'th-TH' : 'en-US')}</b>
            <small>{isTh ? 'บาท' : 'THB'}{pkg.priceDraft ? (isTh ? ' · ราคาร่าง' : ' · draft') : ''}</small>
          </span>
        )}
      </summary>
      <div className="db-pkg-detail">
        {pkg.reasons.length > 0 && <p className="db-why">💡 {pkg.reasons.map((r) => pick(isTh, r)).join(' · ')}</p>}
        <div className="db-pkg-cols">
          {pkg.overlaps.length > 0 && (
            <div>
              <small>✔️ {isTh ? 'มีในแผนแล้ว' : 'Already in plan'}</small>
              <ul>{pkg.overlaps.map((o, i) => <li key={i}>{pick(isTh, o)}</li>)}</ul>
            </div>
          )}
          {pkg.extras.length > 0 && (
            <div>
              <small>➕ {isTh ? 'ได้เพิ่ม' : 'Extra'}</small>
              <ul>
                {pkg.extras.map((o, i) => <li key={i}>{pick(isTh, o)}</li>)}
                {pkg.moreExtras && <li>{isTh ? 'และอื่นๆ' : '…and more'}</li>}
              </ul>
            </div>
          )}
        </div>
      </div>
    </details>
  );
}

function PackagePanel({ packages }: { packages: PackageDisplay[] }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  if (packages.length === 0) return null;
  return (
    <Panel
      icon="🎁"
      title={isTh ? 'แพ็กเกจที่เหมาะกับคุณ' : 'Packages for you'}
      color="purple"
      aside={<span className="db-tag">{isTh ? 'ทางเลือกเสริม' : 'Optional'}</span>}
    >
      <div className="db-pkgs">
        {packages.map((pkg) => (
          <PackageCard key={pkg.code} pkg={pkg} />
        ))}
      </div>
    </Panel>
  );
}

/* ---------- Page ---------- */

export interface PatientCarePlanProps {
  plan: CarePlan;
  display: CarePlanDisplay;
  summary: SummaryRow[];
}

export function PatientCarePlan({ plan, display, summary }: PatientCarePlanProps) {
  const hasBottom = display.elder.length > 0 || display.advice.length > 0 || display.packages.length > 0;
  return (
    <div className="db">
      <StatusBar plan={plan} display={display} summary={summary} />
      <div className="db-main">
        <HealthPanel rows={summary} signals={plan.signals} />
        <TodoPanel display={display} plan={plan} />
      </div>
      {hasBottom && (
        <div className="db-bottom">
          <PackagePanel packages={display.packages} />
          <ElderPanel display={display} />
          <TipsPanel display={display} />
        </div>
      )}
    </div>
  );
}
