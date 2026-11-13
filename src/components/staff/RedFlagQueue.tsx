import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Clock } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useData, type RedFlagQueueEntry } from '../../hooks/useData';
import { PrimaryButton } from '../kq';
import { Card } from '../common/Card';

export function RedFlagQueue() {
  const { language, t } = useLanguage();
  const { fetchRedFlagQueue, acknowledgeRedFlag } = useData();
  const [queue, setQueue] = useState<RedFlagQueueEntry[] | null>(null);
  const isTh = language === 'th';

  useEffect(() => {
    fetchRedFlagQueue().then(setQueue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function acknowledge(id: string) {
    const updated = await acknowledgeRedFlag(id, isTh ? 'เจ้าหน้าที่ (สาธิต)' : 'Staff (demo)');
    setQueue(updated);
  }

  // Pending cases first (most urgent at a glance), newest first within each group.
  const sorted = useMemo(() => {
    if (!queue) return null;
    return [...queue].sort((a, b) => {
      if (a.acknowledged !== b.acknowledged) return a.acknowledged ? 1 : -1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [queue]);

  if (!sorted) return <p className="text-muted">{t.common.loading}</p>;
  if (sorted.length === 0) return <p className="text-muted">{t.staff.noRedFlags}</p>;

  const pendingCount = sorted.filter((e) => !e.acknowledged).length;

  return (
    <div>
      <p className="text-muted mt-0">
        {isTh
          ? `ทั้งหมด ${sorted.length} ราย — ยังไม่รับเรื่อง ${pendingCount} ราย`
          : `${sorted.length} total - ${pendingCount} pending`}
      </p>
      <div className="stack">
        {sorted.map((entry) => (
          <Card
            key={entry.id}
            className={entry.acknowledged ? 'redflag-card redflag-done' : 'redflag-card redflag-pending'}
          >
            <div className="flex-between">
              <div>
                <strong>{isTh ? entry.patientLabelTh : entry.patientLabelEn}</strong>
                <p className="text-muted mb-0">
                  {entry.ageYears ?? '-'} {isTh ? 'ปี' : 'yrs'} · {entry.sex ?? '-'}
                </p>
              </div>
              {entry.acknowledged ? (
                <span className="badge badge-green">
                  <Check size={12} strokeWidth={3} aria-hidden="true" /> {t.staff.acknowledged} ({entry.acknowledgedBy})
                </span>
              ) : (
                <PrimaryButton onClick={() => acknowledge(entry.id)}>{t.staff.acknowledge}</PrimaryButton>
              )}
            </div>
            <ul className="mt-1 redflag-list">
              {entry.plan.redFlags.map((flag) => (
                <li key={flag.code}>
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>
                    {isTh ? flag.messageTh : flag.messageEn} <span className="text-muted">({flag.ruleId})</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="redflag-time text-muted mb-0">
              <Clock size={12} aria-hidden="true" />
              {new Date(entry.createdAt).toLocaleTimeString(isTh ? 'th-TH' : 'en-GB', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
