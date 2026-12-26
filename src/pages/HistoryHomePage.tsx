import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Accessibility,
  Brain,
  BriefcaseMedical,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  ClipboardPlus,
  HeartPulse,
  Smile,
  Syringe,
  User,
  Users,
  Wine,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useScreening } from '../context/ScreeningContext';
import { patientApi } from '../api/patient';
import type { ScreeningDraft, ScreeningRecord } from '../api/types';
import { summariseRecord } from '../utils/historySummary';
import { computeRequiredSteps } from 'kmch-screening-engine/utils/requiredSteps';
import { partCount } from 'kmch-screening-engine/utils/stepParts';
import { TIME_WINDOW_LABELS } from 'kmch-screening-engine/data/serviceCatalog';
import { MODULES } from 'kmch-screening-engine/data/modules';
import type { StepId } from 'kmch-screening-engine/types/screening';
import { PrimaryButton, ScreenShell } from '../components/kq';
import styles from './HistoryHomePage.module.css';

const STEP_ICONS: Partial<Record<StepId, ReactNode>> = {
  demographics: <User size={22} />,
  'module-basics': <User size={22} />,
  history: <HeartPulse size={22} />,
  vaccines: <Syringe size={22} />,
  lifestyle: <Wine size={22} />,
  'audit-full': <Wine size={22} />,
  st5: <Smile size={22} />,
  'occ-risk': <BriefcaseMedical size={22} />,
  dependents: <Users size={22} />,
  'barthel-adl': <Accessibility size={22} />,
  caregiver: <Accessibility size={22} />,
  'ad8-self': <Brain size={22} />,
};

/** Minutes per page, for the "about N minutes" hint (rough). */
const MIN_PER_PAGE = 0.5;

/** Screenings are yearly: the next round is a year after the last one. */
const NEXT_ROUND_MONTHS = 12;

/**
 * Entry page in LINE. Top: "start a screening". Then one summary card -
 * latest screening date, next round, an unfinished screening to continue, and
 * the latest care plan - followed by the earlier screenings (newest first).
 */
export function HistoryHomePage() {
  const { language, t } = useLanguage();
  const isTh = language === 'th';
  const { reset, restoreDraft } = useScreening();
  const navigate = useNavigate();
  const [records, setRecords] = useState<ScreeningRecord[] | null>(null);
  const [draft, setDraft] = useState<ScreeningDraft | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let live = true;
    Promise.all([patientApi.listMyScreenings(), patientApi.getDraft()]).then(
      ([list, d]) => {
        if (!live) return;
        setRecords([...list].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)));
        setDraft(d);
      },
      () => live && setLoadFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);

  function startNew() {
    if (draft) patientApi.deleteDraft().catch(() => {}); // a new screening replaces an unfinished one
    setDraft(null);
    reset();
    navigate('/start');
  }

  function continueDraft() {
    if (!draft) return;
    restoreDraft(draft);
    navigate('/screening');
  }

  const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) => d.toLocaleDateString(isTh ? 'th-TH' : 'en-GB', opts);
  const latest = records?.[0];
  const nextRound = latest ? new Date(latest.submittedAt) : null;
  nextRound?.setMonth(nextRound.getMonth() + NEXT_ROUND_MONTHS);

  // Unfinished screening: parts done / all parts, the next part and time left.
  const progress = useMemo(() => {
    if (!draft) return null;
    const steps = computeRequiredSteps(draft.answers, draft.pathway, draft.targetedModule).filter((s) => s !== 'consent');
    const at = Math.max(0, draft.currentStepIndex - 1); // index without consent
    const nextStep = steps[at];
    const pagesLeft = steps.slice(at).filter((s) => s !== 'review').reduce((n, s) => n + partCount(s, draft.answers), 0);
    return {
      done: at,
      total: steps.length,
      nextStep,
      minutes: Math.max(1, Math.ceil(pagesLeft * MIN_PER_PAGE)),
    };
  }, [draft]);

  return (
    <ScreenShell>
      <div className={styles.page}>
        <PrimaryButton block onClick={startNew}>
          <ClipboardPlus size={20} aria-hidden="true" />
          {draft ? (isTh ? 'เริ่มแบบคัดกรองใหม่' : 'Start a new screening') : isTh ? 'ทำแบบคัดกรอง' : 'Start a screening'}
        </PrimaryButton>

        {(latest || draft) && (
          <section className={styles.card} aria-labelledby="hs-title">
            <header className={styles.cardHead}>
              <span className={styles.appIcon} aria-hidden="true">
                <HeartPulse size={26} />
              </span>
              <h1 id="hs-title" className={styles.cardTitle}>
                {isTh ? 'การคัดกรองสุขภาพ' : 'Health screening'}
              </h1>
            </header>

            {latest ? (
              <>
                <div>
                  <div className={styles.label}>{isTh ? 'ทำล่าสุด' : 'Last done'}</div>
                  <div className={styles.bigDate}>{fmt(new Date(latest.submittedAt), { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                </div>
                {nextRound && (
                  <div className={styles.nextRound}>
                    <CalendarDays size={20} aria-hidden="true" />
                    {isTh ? 'รอบถัดไป ' : 'Next round '}
                    {fmt(nextRound, { month: 'short', year: 'numeric' })}
                  </div>
                )}
              </>
            ) : (
              <div className={styles.label}>{isTh ? 'ยังไม่มีผลคัดกรอง' : 'No result yet'}</div>
            )}

            {draft && progress && (
              <div className={styles.unfinished}>
                <div className={styles.progressHead}>
                  <span>{isTh ? 'แบบคัดกรองยังไม่ครบ' : 'Screening not finished'}</span>
                  <span className={styles.progressCount}>
                    {isTh ? `${progress.done} จาก ${progress.total} ส่วน` : `${progress.done} of ${progress.total} parts`}
                  </span>
                </div>
                <div
                  className={styles.bar}
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={progress.total}
                  aria-valuenow={progress.done}
                  aria-label={isTh ? 'ความคืบหน้า' : 'Progress'}
                >
                  <span style={{ width: `${(progress.done / Math.max(progress.total, 1)) * 100}%` }} />
                </div>
                <div className={styles.nextPart}>
                  <span className={styles.nextIcon} aria-hidden="true">
                    {(progress.nextStep && STEP_ICONS[progress.nextStep]) ?? <ClipboardList size={22} />}
                  </span>
                  <span className={styles.nextText}>
                    <strong>{progress.nextStep ? (t.steps[progress.nextStep]?.title ?? '') : ''}</strong>
                    <small>{isTh ? `ประมาณ ${progress.minutes} นาที` : `About ${progress.minutes} min`}</small>
                  </span>
                  <button type="button" className={styles.resume} onClick={continueDraft}>
                    {isTh ? 'ทำต่อ' : 'Continue'}
                  </button>
                </div>
              </div>
            )}

            {latest && (
              <button type="button" className={styles.planBtn} onClick={() => navigate(`/history/${latest.screeningId}`)}>
                <span>{isTh ? 'ดูแผนดูแลของฉัน' : 'See my care plan'}</span>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            )}
          </section>
        )}

        <h2 className={styles.listTitle}>{isTh ? 'ประวัติการคัดกรอง' : 'Screening history'}</h2>
        {records === null && !loadFailed && <p className={styles.muted}>{isTh ? 'กำลังโหลด...' : 'Loading...'}</p>}
        {loadFailed && (
          <p className={styles.empty} role="alert">
            {isTh
              ? 'โหลดประวัติการคัดกรองไม่สำเร็จ กรุณาตรวจสอบสัญญาณอินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่'
              : 'Could not load your screening history. Check your connection and open this page again.'}
          </p>
        )}
        {records?.length === 0 && (
          <p className={styles.empty}>
            {isTh ? 'ยังไม่เคยทำแบบคัดกรอง กดปุ่มด้านบนเพื่อเริ่ม' : 'No screenings yet. Tap the button above to start.'}
          </p>
        )}
        <ul className={styles.list}>
          {records?.map((r) => (
            <li key={r.screeningId}>
              <HistoryRow record={r} onOpen={() => navigate(`/history/${r.screeningId}`)} />
            </li>
          ))}
        </ul>
      </div>
    </ScreenShell>
  );
}

/** One earlier screening: date, topic, result in plain words, counts. Opens its result page. */
function HistoryRow({ record, onOpen }: { record: ScreeningRecord; onOpen: () => void }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const pick = (b: { th: string; en: string }) => (isTh ? b.th : b.en);
  const s = useMemo(() => summariseRecord(record), [record]);
  const date = new Date(record.submittedAt).toLocaleDateString(isTh ? 'th-TH' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const topic =
    record.pathway === 'whole'
      ? isTh ? 'สุขภาพทั้งหมด' : 'Whole health'
      : pick(MODULES.find((m) => m.id === record.targetedModule)?.title ?? { th: 'เฉพาะเรื่อง', en: 'One topic' });
  // Result in plain words: when the soonest service is due (no scores or levels, Display Spec).
  const result = s.soonest
    ? `${isTh ? 'ควรได้รับบริการ' : 'Services due'} ${TIME_WINDOW_LABELS[s.soonest][language]}`
    : isTh ? 'ไม่มีรายการที่ต้องทำเพิ่ม' : 'Nothing extra to do';

  return (
    <button type="button" className={styles.row} onClick={onOpen}>
      <span className={styles.rowMain}>
        <span className={styles.rowTop}>
          <strong>{date}</strong>
          <span className={styles.topic}>{topic}</span>
        </span>
        <span className={styles.rowResult}>{result}</span>
        <span className={styles.rowMeta}>
          {isTh
            ? `บริการที่ควรได้รับ ${s.services.length} รายการ · แพ็กเกจแนะนำ ${s.packages.length} รายการ`
            : `${s.services.length} services · ${s.packages.length} suggested packages`}
        </span>
      </span>
      <ChevronRight size={20} aria-hidden="true" className={styles.rowChevron} />
    </button>
  );
}
