import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck, ChevronRight, ClipboardPlus, ListChecks, Package } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useScreening } from '../context/ScreeningContext';
import { useData } from '../hooks/useData';
import { getLineUserId } from '../utils/lineUser';
import type { ScreeningRecord } from '../utils/screeningHistory';
import { summariseRecord } from '../utils/historySummary';
import { TIME_WINDOW_LABELS } from '../data/serviceCatalog';
import { MODULES } from '../data/modules';
import { MascotBubble, PrimaryButton, ScreenShell } from '../components/kq';
import styles from './HistoryHomePage.module.css';

/**
 * Entry page in LINE: "start a screening" on top, then the person's earlier
 * screenings as cards (newest first). A card opens that screening's result page.
 */
export function HistoryHomePage() {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const { reset } = useScreening();
  const { fetchScreeningHistory } = useData();
  const navigate = useNavigate();
  const [records, setRecords] = useState<ScreeningRecord[] | null>(null);

  useEffect(() => {
    let live = true;
    fetchScreeningHistory(getLineUserId()).then((r) => live && setRecords(r));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startNew() {
    reset(); // a new screening starts from empty answers and goes to the consent page
    navigate('/start');
  }

  return (
    <ScreenShell>
      <div className={styles.page}>
        <PrimaryButton block onClick={startNew}>
          <ClipboardPlus size={20} aria-hidden="true" />
          {isTh ? 'ทำแบบคัดกรอง' : 'Start a screening'}
        </PrimaryButton>

        <MascotBubble as="h1" size={48}>
          {isTh ? 'ประวัติการทำแบบคัดกรอง' : 'Your screenings'}
        </MascotBubble>

        {records === null && <p className={styles.muted}>{isTh ? 'กำลังโหลด...' : 'Loading...'}</p>}
        {records?.length === 0 && (
          <p className={styles.empty}>
            {isTh ? 'ยังไม่เคยทำแบบคัดกรอง กดปุ่มด้านบนเพื่อเริ่ม' : 'No screenings yet. Tap the button above to start.'}
          </p>
        )}
        <ul className={styles.list}>
          {records?.map((r) => (
            <li key={r.id}>
              <HistoryCard record={r} onOpen={() => navigate(`/history/${r.id}`)} />
            </li>
          ))}
        </ul>
      </div>
    </ScreenShell>
  );
}

function HistoryCard({ record, onOpen }: { record: ScreeningRecord; onOpen: () => void }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const pick = (b: { th: string; en: string }) => (isTh ? b.th : b.en);
  const s = useMemo(() => summariseRecord(record), [record]);
  const date = new Date(record.savedAt).toLocaleDateString(isTh ? 'th-TH' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const topic =
    record.pathway === 'whole'
      ? isTh ? 'สุขภาพทั้งหมด' : 'Whole health'
      : pick(MODULES.find((m) => m.id === record.targetedModule)?.title ?? { th: 'เฉพาะเรื่อง', en: 'One topic' });
  // Result in plain words: how soon the earliest service is due (no scores or levels, Display Spec).
  const result = s.soonest
    ? `${isTh ? 'มีบริการที่ควรได้รับ' : 'Services due'} ${TIME_WINDOW_LABELS[s.soonest][language]}`
    : isTh ? 'ไม่มีรายการที่ต้องทำเพิ่ม' : 'Nothing extra to do';
  const shown = s.services.slice(0, 3);

  return (
    <button type="button" className={styles.card} onClick={onOpen}>
      <span className={styles.head}>
        <span className={styles.date}>
          <CalendarCheck size={16} aria-hidden="true" />
          {date}
        </span>
        <span className={styles.topic}>{topic}</span>
      </span>
      <span className={styles.result}>{result}</span>

      {shown.length > 0 && (
        <span className={styles.block}>
          <span className={styles.blockTitle}>
            <ListChecks size={16} aria-hidden="true" />
            {isTh ? 'บริการที่ควรได้รับ' : 'Services to get'}
          </span>
          <span className={styles.items}>
            {shown.map((c) => (
              <span key={c.id}>
                {pick(c.title)} · {TIME_WINDOW_LABELS[c.window][language]}
              </span>
            ))}
            {s.services.length > shown.length && (
              <span className={styles.muted}>
                {isTh ? `และอีก ${s.services.length - shown.length} รายการ` : `and ${s.services.length - shown.length} more`}
              </span>
            )}
          </span>
        </span>
      )}

      {s.packages.length > 0 && (
        <span className={styles.block}>
          <span className={styles.blockTitle}>
            <Package size={16} aria-hidden="true" />
            {isTh ? 'แพ็กเกจแนะนำ' : 'Suggested packages'}
          </span>
          <span className={styles.items}>
            {s.packages.map((p) => (
              <span key={p.code}>{pick(p.name)}</span>
            ))}
          </span>
        </span>
      )}

      <span className={styles.more}>
        {isTh ? 'ดูผลคัดกรอง' : 'See the result'}
        <ChevronRight size={18} aria-hidden="true" />
      </span>
    </button>
  );
}
