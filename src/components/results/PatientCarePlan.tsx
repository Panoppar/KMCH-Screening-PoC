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

/* ---------- Dashboard shell ---------- */

function DashCard({
  color,
  icon,
  title,
  aside,
  children,
}: {
  color: string;
  icon: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`dash-card dash-${color}`}>
      <header className="dash-head">
        <span className="dash-head-icon" aria-hidden="true">{icon}</span>
        <h2>{title}</h2>
        {aside && <div className="dash-head-aside">{aside}</div>}
      </header>
      <div className="dash-body">{children}</div>
    </section>
  );
}

function SubPanel({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <div className="dash-sub">
      <h3 className="dash-sub-title">
        <span aria-hidden="true">{icon}</span> {title}
      </h3>
      {children}
    </div>
  );
}

/* ---------- Top status strip ---------- */

function Hero({ plan, display }: { plan: CarePlan; display: CarePlanDisplay }) {
  const { language } = useLanguage();
  const isTh = language === 'th';

  const tone: { cls: string; icon: string; title: { th: string; en: string } } = plan.hasRedFlag || display.hasToday
    ? { cls: 'win-red', icon: '🚨', title: { th: 'มีเรื่องที่ต้องทำวันนี้', en: 'Something needs doing today' } }
    : display.soonCount > 0
      ? { cls: 'win-orange', icon: '⏰', title: { th: 'มีเรื่องที่ควรทำเร็วๆ นี้', en: 'A few things to do soon' } }
      : display.routineCount > 0
        ? { cls: 'win-blue', icon: '🗓️', title: { th: 'มีรายการตรวจตามรอบ', en: 'Routine checks coming up' } }
        : { cls: 'win-green', icon: '✅', title: { th: 'สุขภาพดี ไม่มีเรื่องเร่งด่วน', en: 'All good — nothing urgent' } };

  return (
    <div className={`hero ${tone.cls}`}>
      <div className="hero-icon" aria-hidden="true">{tone.icon}</div>
      <div className="hero-body">
        <h2 className="hero-title">{isTh ? tone.title.th : tone.title.en}</h2>
        {display.groups.length > 0 && (
          <div className="hero-chips">
            {display.groups.map((g) => (
              <a key={g.window} href={`#win-${g.window}`} className={`hero-chip ${WINDOW_STYLE[g.window].cls}`}>
                <span aria-hidden="true">{WINDOW_STYLE[g.window].icon}</span>
                {TIME_WINDOW_LABELS[g.window][language]}
                <strong>{g.cards.length}</strong>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Section 1: health overview ---------- */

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
  const okCount = counts[0].n;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 100 100" className="donut" role="img" aria-label={`${okCount}/${rows.length}`}>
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
        <text x="50" y="49" textAnchor="middle" className="donut-num">{okCount}/{rows.length}</text>
        <text x="50" y="63" textAnchor="middle" className="donut-cap">{isTh ? 'ปกติ' : 'OK'}</text>
      </svg>
      <ul className="donut-legend">
        {counts
          .filter((c) => c.n > 0)
          .map((c) => (
            <li key={c.tone}>
              <span className="dot" style={{ background: TONE_COLOR[c.tone] }} />
              {isTh ? TONE_LABEL[c.tone].th : TONE_LABEL[c.tone].en}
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
  label: { th: string; en: string };
}

/** Horizontal range bar with coloured zones and a marker at the person's value. */
function Gauge({
  icon,
  title,
  valueText,
  value,
  min,
  max,
  zones,
  tone,
  text,
}: {
  icon: string;
  title: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  zones: Zone[];
  tone: Tone;
  text: string;
}) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const span = max - min;
  const pct = Math.min(100, Math.max(0, ((value - min) / span) * 100));
  let from = min;
  return (
    <div className={`gauge tone-bg-${tone}`}>
      <div className="gauge-head">
        <span className="gauge-icon" aria-hidden="true">{icon}</span>
        <span className="gauge-title">{title}</span>
        <span className="gauge-status">{TONE_ICON[tone]} {isTh ? TONE_LABEL[tone].th : TONE_LABEL[tone].en}</span>
      </div>
      <div className="gauge-value">{valueText}</div>
      <div className="gauge-track">
        {zones.map((z) => {
          const w = ((Math.min(z.to, max) - from) / span) * 100;
          from = Math.min(z.to, max);
          return <span key={z.to} className="gauge-zone" style={{ width: `${w}%`, background: z.color }} />;
        })}
        <span className="gauge-marker" style={{ left: `${pct}%` }} />
      </div>
      <div className="gauge-scale">
        {zones.map((z) => (
          <span key={z.to} style={{ color: z.color }}>{isTh ? z.label.th : z.label.en}</span>
        ))}
      </div>
      <p className="gauge-text">{text}</p>
    </div>
  );
}

const G = 'var(--success)';
const Y = '#e0a100';
const R = 'var(--primary-orange)';
const GLUCOSE_ZONES: Zone[] = [
  { to: 100, color: G, label: { th: 'ปกติ', en: 'Normal' } },
  { to: 126, color: Y, label: { th: 'เสี่ยง', en: 'Raised' } },
  { to: 200, color: R, label: { th: 'สูง', en: 'High' } },
];
const BP_ZONES: Zone[] = [
  { to: 120, color: G, label: { th: 'ปกติ', en: 'Normal' } },
  { to: 140, color: Y, label: { th: 'สูงเล็กน้อย', en: 'Raised' } },
  { to: 200, color: R, label: { th: 'สูง', en: 'High' } },
];
const BMI_ZONES: Zone[] = [
  { to: 18.5, color: Y, label: { th: 'ผอม', en: 'Low' } },
  { to: 23, color: G, label: { th: 'สมส่วน', en: 'Healthy' } },
  { to: 25, color: Y, label: { th: 'เกิน', en: 'Over' } },
  { to: 35, color: R, label: { th: 'อ้วน', en: 'Obese' } },
];

function HealthOverview({ rows, signals }: { rows: SummaryRow[]; signals: PlanSignals }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  if (rows.length === 0) return null;

  const byKey = (k: string) => rows.find((r) => r.key === k);
  const gaugeSpecs: Array<{ key: string; ok: boolean; min: number; max: number; value: number; zones: Zone[] }> = [
    { key: 'glucose', ok: signals.fbs != null, min: 60, max: 200, value: signals.fbs ?? 0, zones: GLUCOSE_ZONES },
    { key: 'bp', ok: signals.sbp != null, min: 90, max: 200, value: signals.sbp ?? 0, zones: BP_ZONES },
    { key: 'weight', ok: signals.bmi != null, min: 15, max: 35, value: signals.bmi ?? 0, zones: BMI_ZONES },
  ];
  const gauges = gaugeSpecs.filter((g) => g.ok && byKey(g.key));
  const gaugeKeys = new Set(gauges.map((g) => g.key));
  const overall = byKey('overall');
  const others = rows
    .filter((r) => !gaugeKeys.has(r.key) && r.key !== 'overall')
    .sort((a, b) => TONE_ORDER[a.tone] - TONE_ORDER[b.tone]);

  return (
    <DashCard color="teal" icon="🩺" title={isTh ? 'ภาพรวมสุขภาพ' : 'Health overview'}>
      <div className="overview-top">
        <Donut rows={rows} />
        {overall && (
          <div className={`overall-box tone-bg-${overall.tone}`}>
            <span className="overall-icon" aria-hidden="true">{SUMMARY_ICON.overall}</span>
            <div>
              <strong>{isTh ? overall.title.th : overall.title.en}</strong>
              <p>{isTh ? overall.text.th : overall.text.en}</p>
            </div>
          </div>
        )}
      </div>

      {gauges.length > 0 && (
        <SubPanel icon="📊" title={isTh ? 'ค่าที่วัดได้' : 'Your readings'}>
          <div className="gauge-grid">
            {gauges.map((g) => {
              const row = byKey(g.key)!;
              return (
                <Gauge
                  key={g.key}
                  icon={SUMMARY_ICON[g.key]}
                  title={isTh ? row.title.th : row.title.en}
                  valueText={row.reading ?? String(g.value)}
                  value={g.value}
                  min={g.min}
                  max={g.max}
                  zones={g.zones}
                  tone={row.tone}
                  text={isTh ? row.text.th : row.text.en}
                />
              );
            })}
          </div>
        </SubPanel>
      )}

      {others.length > 0 && (
        <SubPanel icon="🧩" title={isTh ? 'ด้านอื่นๆ' : 'Other areas'}>
          <div className="summary-grid">
            {others.map((row) => (
              <div className={`summary-tile tone-bg-${row.tone}`} key={row.key}>
                <div className="summary-tile-head">
                  <span className="summary-icon" aria-hidden="true">{SUMMARY_ICON[row.key] ?? '📌'}</span>
                  <span className="summary-title">{isTh ? row.title.th : row.title.en}</span>
                  <span className="tone-chip" style={{ background: TONE_COLOR[row.tone] }}>
                    {isTh ? TONE_LABEL[row.tone].th : TONE_LABEL[row.tone].en}
                  </span>
                </div>
                {row.reading && <div className="summary-reading-big">{row.reading}</div>}
                <p className="summary-text">{isTh ? row.text.th : row.text.en}</p>
              </div>
            ))}
          </div>
        </SubPanel>
      )}

      <p className="plan-note mb-0">
        {isTh
          ? 'สรุปจากคำตอบและค่าที่คุณให้ไว้ เป็นการคัดกรองเบื้องต้น ไม่ใช่การวินิจฉัยโรค'
          : 'Based on the answers and readings you gave. This is an initial screening, not a diagnosis.'}
      </p>
    </DashCard>
  );
}

/* ---------- Section 2: what to do ---------- */

function InfoCell({ icon, label, children, cls = '' }: { icon: string; label: string; children: ReactNode; cls?: string }) {
  return (
    <div className={`info-cell ${cls}`}>
      <span className="info-ico" aria-hidden="true">{icon}</span>
      <div>
        <small>{label}</small>
        <b>{children}</b>
      </div>
    </div>
  );
}

function RowView({ row }: { row: DisplayRow }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const cost = isTh ? row.cost.th : row.cost.en;
  return (
    <div className="plan-row">
      <div className="plan-row-name">
        <span>{isTh ? row.name.th : row.name.en}</span>
        <span className={`badge ${AVAILABILITY_CLASS[row.availability]}`}>
          {isTh ? AVAILABILITY_LABEL[row.availability].th : AVAILABILITY_LABEL[row.availability].en}
        </span>
      </div>
      <div className="info-grid">
        <InfoCell icon="📍" label={isTh ? 'ที่ไหน' : 'Where'}>
          {isTh ? row.where.th : row.where.en}
        </InfoCell>
        {cost && (
          <InfoCell icon="💰" label={isTh ? 'ค่าใช้จ่าย' : 'Cost'} cls={COST_CLASS[row.costKind]}>
            {cost}
          </InfoCell>
        )}
        {row.secondTier && (
          <InfoCell icon="➡️" label={isTh ? 'ถ้าผลผิดปกติ' : 'If abnormal'}>
            {isTh ? row.secondTier.th : row.secondTier.en}
          </InfoCell>
        )}
      </div>
      {row.tip && <p className="plan-tip">💡 {isTh ? row.tip.th : row.tip.en}</p>}
    </div>
  );
}

function CardView({ card }: { card: DisplayCard }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  return (
    <div className="plan-card">
      <div className="plan-card-head">
        <span className="plan-card-icon" aria-hidden="true">{CARD_ICON[card.cardKey] ?? '📋'}</span>
        <div>
          <h4 className="plan-card-title">{isTh ? card.title.th : card.title.en}</h4>
          {card.reasons.length > 0 && (
            <div className="why-chips">
              {card.reasons.map((r, i) => (
                <span className="why-chip" key={i}>{isTh ? r.th : r.en}</span>
              ))}
            </div>
          )}
        </div>
      </div>
      {card.rows.map((row) => (
        <RowView key={row.key} row={row} />
      ))}
    </div>
  );
}

/** Horizontal "when" timeline: one step per window with the number of things to do. */
function Timeline({ display }: { display: CarePlanDisplay }) {
  const { language } = useLanguage();
  if (display.groups.length < 2) return null;
  return (
    <ol className="timeline">
      {display.groups.map((g) => (
        <li key={g.window} className={`timeline-step ${WINDOW_STYLE[g.window].cls}`}>
          <a href={`#win-${g.window}`}>
            <span className="timeline-dot" aria-hidden="true">{WINDOW_STYLE[g.window].icon}</span>
            <span className="timeline-label">{TIME_WINDOW_LABELS[g.window][language]}</span>
            <span className="timeline-count">{g.cards.length}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

function ActionPlan({ display, plan }: { display: CarePlanDisplay; plan: CarePlan }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const mentalFlag = plan.redFlags.some((f) => f.code === 'self_harm_ideation');
  const total = display.groups.reduce((n, g) => n + g.cards.length, 0);

  return (
    <DashCard
      color="orange"
      icon="📌"
      title={isTh ? 'แนวทางปฏิบัติ' : 'What to do'}
      aside={total > 0 && <span className="dash-count">{total} {isTh ? 'เรื่อง' : total === 1 ? 'item' : 'items'}</span>}
    >
      {plan.hasRedFlag && (
        <Alert variant="danger" title={isTh ? 'เจ้าหน้าที่จะพบคุณก่อนกลับวันนี้' : 'Staff will see you before you leave today'}>
          {isTh
            ? 'จากคำตอบของคุณ มีเรื่องที่ควรให้เจ้าหน้าที่ดูแลในวันนี้ เจ้าหน้าที่ได้รับแจ้งแล้ว กรุณารอที่จุดคัดกรองก่อนกลับ'
            : 'Your answers show something staff should look after today. They have been notified – please wait at the screening point before you leave.'}
          {mentalFlag && (
            <>
              <br />
              {isTh
                ? '📞 หากรู้สึกไม่สบายใจมากเมื่อไร โทรสายด่วนสุขภาพจิต 1323 ได้ตลอด 24 ชั่วโมง'
                : '📞 If you ever feel very distressed, call the Mental Health Hotline 1323 at any time.'}
            </>
          )}
        </Alert>
      )}

      {display.isEmpty && (
        <p className="empty-note">
          ✅{' '}
          {isTh
            ? 'ตอนนี้ยังไม่มีรายการที่ต้องทำ ขอให้ดูแลสุขภาพต่อไป และตรวจสุขภาพครั้งต่อไปภายใน 1 ปี'
            : 'Nothing needs doing right now. Keep looking after your health and have your next check-up within a year.'}
        </p>
      )}

      <Timeline display={display} />

      {display.groups.map((group) => (
        <div key={group.window} id={`win-${group.window}`} className={`plan-group ${WINDOW_STYLE[group.window].cls}`}>
          <div className="plan-group-title">
            <span className="plan-group-icon" aria-hidden="true">{WINDOW_STYLE[group.window].icon}</span>
            <h3>{TIME_WINDOW_LABELS[group.window][language]}</h3>
            <span className="plan-group-count">
              {group.cards.length} {isTh ? 'เรื่อง' : group.cards.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          {group.window === 'U4' && (
            <p className="plan-note">
              {isTh ? 'เจ้าหน้าที่ได้รับแจ้งและส่งต่อให้แล้ว' : 'Staff have been told and have arranged this for you.'}
            </p>
          )}
          <div className="plan-cards">
            {group.cards.map((card) => (
              <CardView key={card.id} card={card} />
            ))}
          </div>
        </div>
      ))}

      {display.elder.map((e) => (
        <SubPanel key={e.id} icon="👵" title={isTh ? 'สำหรับผู้สูงอายุที่คุณดูแล' : 'For the older person you care for'}>
          <div className="plan-card">
            <h4 className="plan-card-title">{isTh ? e.title.th : e.title.en}</h4>
            {e.reasons.length > 0 && (
              <div className="why-chips">
                {e.reasons.map((r, i) => (
                  <span className="why-chip" key={i}>{isTh ? r.th : r.en}</span>
                ))}
              </div>
            )}
            {e.kind === 'memory_check' && (
              <p className="plan-note">
                {isTh
                  ? `${TIME_WINDOW_LABELS.U2.th} — เรื่องนี้ไม่เปลี่ยนช่วงเวลาของแผนสุขภาพของคุณเอง`
                  : `${TIME_WINDOW_LABELS.U2.en} – this does not change the timing of your own plan`}
              </p>
            )}
            {e.rows.map((row) => (
              <RowView key={row.key} row={row} />
            ))}
            {e.notes.map((n, i) => (
              <p className="plan-note mb-0" key={i}>
                {isTh ? n.th : n.en}
              </p>
            ))}
          </div>
        </SubPanel>
      ))}

      {display.advice.length > 0 && (
        <SubPanel icon="💬" title={isTh ? 'คำแนะนำสุขภาพ' : 'Health tips'}>
          <ul className="tip-list">
            {display.advice.map((a) => (
              <li key={a.key}>
                <span aria-hidden="true">💡</span>
                {isTh ? a.text.th : a.text.en}
              </li>
            ))}
          </ul>
        </SubPanel>
      )}

      <p className="plan-note mb-0">
        🔔{' '}
        {isTh
          ? 'ระบบจะแจ้งเตือนเมื่อใกล้ถึงกำหนดแต่ละรายการ ราคาและตารางเวลาอาจเปลี่ยนแปลง กรุณายืนยันกับโรงพยาบาลก่อนมา'
          : 'You will be reminded as each item comes due. Prices and schedules may change – please confirm with the hospital before you come.'}
      </p>
    </DashCard>
  );
}

/* ---------- Section 3: package options ---------- */

function PackageCard({ pkg }: { pkg: PackageDisplay }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  return (
    <div className="pkg">
      <div className="pkg-top">
        <h3 className="pkg-name">{isTh ? pkg.name.th : pkg.name.en}</h3>
        {pkg.price != null && (
          <div className="pkg-price">
            <b>{pkg.price.toLocaleString(isTh ? 'th-TH' : 'en-US')}</b>
            <span>{isTh ? 'บาท' : 'baht'}</span>
            {pkg.priceDraft && <em>{isTh ? 'ราคาร่าง รอยืนยัน' : 'draft price'}</em>}
          </div>
        )}
      </div>

      <div className="pkg-freq">🗓️ {isTh ? 'ความถี่: ' : 'How often: '}{isTh ? pkg.frequency.th : pkg.frequency.en}</div>

      {pkg.reasons.length > 0 && (
        <div className="pkg-block">
          <small>💡 {isTh ? 'เหมาะกับคุณเพราะ' : 'Why it fits you'}</small>
          <div className="why-chips">
            {pkg.reasons.map((r, i) => (
              <span className="why-chip" key={i}>{isTh ? r.th : r.en}</span>
            ))}
          </div>
        </div>
      )}

      <div className="pkg-compare">
        {pkg.overlaps.length > 0 && (
          <div className="pkg-col pkg-have">
            <small>✔️ {isTh ? 'มีในแผนของคุณแล้ว' : 'Already in your plan'} ({pkg.overlaps.length})</small>
            <ul>
              {pkg.overlaps.map((o, i) => (
                <li key={i}>{isTh ? o.th : o.en}</li>
              ))}
            </ul>
          </div>
        )}
        {pkg.extras.length > 0 && (
          <div className="pkg-col pkg-extra">
            <small>➕ {isTh ? 'ได้เพิ่ม' : 'Extra'}</small>
            <ul>
              {pkg.extras.map((o, i) => (
                <li key={i}>{isTh ? o.th : o.en}</li>
              ))}
              {pkg.moreExtras && <li className="more">{isTh ? 'และอื่นๆ' : '…and more'}</li>}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function PackageOptions({ packages }: { packages: PackageDisplay[] }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  if (packages.length === 0) return null;
  return (
    <DashCard
      color="purple"
      icon="📦"
      title={isTh ? 'ทางเลือกแพ็กเกจ' : 'Package options'}
      aside={<span className="dash-count">{packages.length} {isTh ? 'แพ็กเกจ' : packages.length === 1 ? 'package' : 'packages'}</span>}
    >
      <div className="pkg-grid">
        {packages.map((pkg) => (
          <PackageCard key={pkg.code} pkg={pkg} />
        ))}
      </div>
      <p className="plan-note mb-0">
        {isTh
          ? 'เป็นทางเลือกเสริม ไม่ได้มาแทนรายการที่แนะนำข้างต้น · แพ็กเกจที่เป็นราคาร่างยังรอโรงพยาบาลยืนยัน'
          : 'These are optional extras and do not replace the items recommended above. Draft prices still need hospital confirmation.'}
      </p>
    </DashCard>
  );
}

/* ---------- Page ---------- */

export interface PatientCarePlanProps {
  plan: CarePlan;
  display: CarePlanDisplay;
  summary: SummaryRow[];
}

export function PatientCarePlan({ plan, display, summary }: PatientCarePlanProps) {
  return (
    <div className="dashboard">
      <Hero plan={plan} display={display} />
      <HealthOverview rows={summary} signals={plan.signals} />
      <ActionPlan display={display} plan={plan} />
      <PackageOptions packages={display.packages} />
    </div>
  );
}
