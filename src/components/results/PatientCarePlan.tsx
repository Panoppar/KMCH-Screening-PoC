import { useLanguage } from '../../i18n/LanguageContext';
import { TIME_WINDOW_LABELS } from '../../data/serviceCatalog';
import { AVAILABILITY_LABEL, type Availability } from '../../data/planItems';
import type { CarePlanDisplay, DisplayCard, DisplayRow } from '../../utils/carePlanDisplay';
import type { SummaryRow } from '../../utils/patientSummary';
import type { CarePlan } from '../../types/screening';
import { Alert } from '../common/Alert';
import { Card } from '../common/Card';

const AVAILABILITY_CLASS: Record<Availability, string> = {
  available: 'badge-green',
  station: 'badge-blue',
  referral: 'badge-orange',
  unconfirmed: 'badge-gray',
  package_only: 'badge-gray',
};

const GROUP_BADGE: Record<string, string> = {
  U4: 'badge-red',
  U3: 'badge-orange',
  U2: 'badge-orange',
  U1: 'badge-blue',
  U0: 'badge-gray',
};

function SummarySection({ rows }: { rows: SummaryRow[] }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  return (
    <Card className="mt-2">
      <h2 style={{ marginTop: 0 }}>{isTh ? 'ภาพรวมสุขภาพของคุณ' : 'Your health at a glance'}</h2>
      <p className="plan-note">
        {isTh
          ? 'สรุปจากคำตอบและค่าที่คุณให้ไว้ เป็นการคัดกรองเบื้องต้น ไม่ใช่การวินิจฉัยโรค'
          : 'Based on the answers and readings you gave. This is an initial screening, not a diagnosis.'}
      </p>
      <div className="summary-list">
        {rows.map((row) => (
          <div className="summary-row" key={row.key}>
            <span className={`tone-dot tone-${row.tone}`} aria-hidden="true" />
            <div>
              <span className="summary-title">{isTh ? row.title.th : row.title.en}</span>
              {row.reading && <span className="summary-reading">{row.reading}</span>}
              <p className="summary-text">{isTh ? row.text.th : row.text.en}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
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
      <p className="plan-row-line">
        <span className="label">{isTh ? 'ที่ไหน: ' : 'Where: '}</span>
        {isTh ? row.where.th : row.where.en}
      </p>
      {cost && (
        <p className="plan-row-line">
          <span className="label">{isTh ? 'ค่าใช้จ่าย: ' : 'Cost: '}</span>
          {cost}
        </p>
      )}
      {row.secondTier && (
        <p className="plan-row-line">
          <span className="label">{isTh ? 'ถ้าผลผิดปกติ จะได้พบที่: ' : 'If the result is abnormal you will be seen at: '}</span>
          {isTh ? row.secondTier.th : row.secondTier.en}
        </p>
      )}
      {row.tip && <p className="plan-tip">💡 {isTh ? row.tip.th : row.tip.en}</p>}
    </div>
  );
}

function CardView({ card }: { card: DisplayCard }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  return (
    <Card className="plan-card">
      <h3 className="plan-card-title">{isTh ? card.title.th : card.title.en}</h3>
      {card.reasons.length > 0 && (
        <p className="plan-card-why">
          {isTh ? 'ทำไม: ' : 'Why: '}
          {card.reasons.map((r) => (isTh ? r.th : r.en)).join(isTh ? ' · ' : ' · ')}
        </p>
      )}
      {card.rows.map((row) => (
        <RowView key={row.key} row={row} />
      ))}
    </Card>
  );
}

export interface PatientCarePlanProps {
  plan: CarePlan;
  display: CarePlanDisplay;
  summary: SummaryRow[];
}

export function PatientCarePlan({ plan, display, summary }: PatientCarePlanProps) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const mentalFlag = plan.redFlags.some((f) => f.code === 'self_harm_ideation');

  const headline = (() => {
    const soon = display.soonCount;
    const routine = display.routineCount;
    const windowLabel = display.soonestWindow ? TIME_WINDOW_LABELS[display.soonestWindow][language] : '';
    if (isTh) {
      const parts: string[] = [];
      if (soon > 0) parts.push(`มี ${soon} เรื่องที่ควรทำ${windowLabel}`);
      if (routine > 0) parts.push(`${soon > 0 ? 'และ ' : 'มี '}${routine} เรื่องตามรอบ`);
      return parts.join(' ');
    }
    const parts: string[] = [];
    if (soon > 0) parts.push(`${soon} thing(s) to do — ${windowLabel.toLowerCase()}`);
    if (routine > 0) parts.push(`${routine} routine check(s)`);
    return parts.join(' and ');
  })();

  return (
    <div>
      {plan.hasRedFlag && (
        <Alert variant="danger" title={isTh ? 'เจ้าหน้าที่จะพบคุณก่อนกลับวันนี้' : 'Staff will see you before you leave today'}>
          {isTh
            ? 'จากคำตอบของคุณ มีเรื่องที่ควรให้เจ้าหน้าที่ดูแลในวันนี้ เจ้าหน้าที่ได้รับแจ้งแล้ว กรุณารอที่จุดคัดกรองก่อนกลับ'
            : 'Your answers show something staff should look after today. They have been notified – please wait at the screening point before you leave.'}
          {mentalFlag && (
            <>
              <br />
              {isTh
                ? 'หากรู้สึกไม่สบายใจมากเมื่อไร โทรสายด่วนสุขภาพจิต 1323 ได้ตลอด 24 ชั่วโมง'
                : 'If you ever feel very distressed, call the Mental Health Hotline 1323 at any time.'}
            </>
          )}
        </Alert>
      )}

      {headline && <p className="plan-headline">{headline}</p>}

      <SummarySection rows={summary} />

      {display.isEmpty && (
        <Card className="mt-2">
          <p className="mb-0">
            {isTh
              ? 'ตอนนี้ยังไม่มีรายการที่ต้องทำ ขอให้ดูแลสุขภาพต่อไป และตรวจสุขภาพครั้งต่อไปภายใน 1 ปี'
              : 'Nothing needs doing right now. Keep looking after your health and have your next check-up within a year.'}
          </p>
        </Card>
      )}

      {display.groups.map((group) => (
        <section key={group.window}>
          <div className="plan-group-title">
            <h2>{TIME_WINDOW_LABELS[group.window][language]}</h2>
            <span className={`badge ${GROUP_BADGE[group.window]}`}>
              {group.cards.length} {isTh ? 'เรื่อง' : group.cards.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          {group.window === 'U4' && (
            <p className="plan-note">
              {isTh ? 'เจ้าหน้าที่ได้รับแจ้งและส่งต่อให้แล้ว' : 'Staff have been told and have arranged this for you.'}
            </p>
          )}
          {group.cards.map((card) => (
            <CardView key={card.id} card={card} />
          ))}
        </section>
      ))}

      {display.elder.map((e) => (
        <Card key={e.id} className="mt-2">
          <h2 style={{ marginTop: 0 }}>{isTh ? '👵 สำหรับผู้สูงอายุที่คุณดูแล' : '👵 For the older person you care for'}</h2>
          <h3 className="plan-card-title">{isTh ? e.title.th : e.title.en}</h3>
          {e.reasons.length > 0 && (
            <p className="plan-card-why">
              {isTh ? 'ทำไม: ' : 'Why: '}
              {e.reasons.map((r) => (isTh ? r.th : r.en)).join(' · ')}
            </p>
          )}
          {e.kind === 'memory_check' && (
            <p className="plan-note">{isTh ? `${TIME_WINDOW_LABELS.U2.th} — เรื่องนี้ไม่เปลี่ยนช่วงเวลาของแผนสุขภาพของคุณเอง` : `${TIME_WINDOW_LABELS.U2.en} – this does not change the timing of your own plan`}</p>
          )}
          {e.rows.map((row) => (
            <RowView key={row.key} row={row} />
          ))}
          {e.notes.map((n, i) => (
            <p className="plan-note mb-0" key={i}>
              {isTh ? n.th : n.en}
            </p>
          ))}
        </Card>
      ))}

      {display.advice.length > 0 && (
        <Card className="mt-2">
          <h2 style={{ marginTop: 0 }}>{isTh ? '💬 คำแนะนำสุขภาพ' : '💬 Health tips'}</h2>
          <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
            {display.advice.map((a) => (
              <li key={a.key}>{isTh ? a.text.th : a.text.en}</li>
            ))}
          </ul>
        </Card>
      )}

      {display.package && (
        <Card className="mt-2 plan-package">
          <h2 style={{ marginTop: 0 }}>{isTh ? '📦 ทางเลือก: โปรแกรมตรวจสุขภาพ' : '📦 Option: health check programme'}</h2>
          <p style={{ margin: '0 0 0.5rem' }}>
            <strong>{isTh ? display.package.name.th : display.package.name.en}</strong>
            {display.package.price != null && (
              <>
                {' — '}
                {display.package.price.toLocaleString(isTh ? 'th-TH' : 'en-US')} {isTh ? 'บาท' : 'baht'}
              </>
            )}
          </p>
          {display.package.overlaps.length > 0 && (
            <p className="plan-row-line">
              <span className="label">{isTh ? 'รวมรายการในแผนนี้แล้ว: ' : 'Already includes items in your plan: '}</span>
              {display.package.overlaps.map((o) => (isTh ? o.th : o.en)).join(' · ')}
            </p>
          )}
          <p className="plan-row-line">
            <span className="label">{isTh ? 'ได้เพิ่ม: ' : 'Also includes: '}</span>
            {display.package.extras.map((o) => (isTh ? o.th : o.en)).join(' · ')}
            {display.package.moreExtras && (isTh ? ' ฯลฯ' : ', etc.')}
          </p>
          <p className="plan-note mb-0">
            {isTh
              ? 'เป็นทางเลือกเสริม ไม่ได้มาแทนรายการที่แนะนำข้างต้น'
              : 'This is an optional extra and does not replace the items recommended above.'}
          </p>
        </Card>
      )}

      <p className="plan-note mt-3">
        {isTh
          ? 'ระบบจะแจ้งเตือนเมื่อใกล้ถึงกำหนดแต่ละรายการ ราคาและตารางเวลาอาจเปลี่ยนแปลง กรุณายืนยันกับโรงพยาบาลก่อนมา'
          : 'You will be reminded as each item comes due. Prices and schedules may change – please confirm with the hospital before you come.'}
      </p>
    </div>
  );
}
