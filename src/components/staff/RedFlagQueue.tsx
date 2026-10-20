import { useEffect, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useData, type RedFlagQueueEntry } from '../../hooks/useData';
import { Button } from '../common/Button';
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

  if (!queue) return <p className="text-muted">{t.common.loading}</p>;
  if (queue.length === 0) return <p className="text-muted">{t.staff.noRedFlags}</p>;

  return (
    <div className="stack">
      {queue.map((entry) => (
        <Card key={entry.id}>
          <div className="flex-between">
            <div>
              <strong>{isTh ? entry.patientLabelTh : entry.patientLabelEn}</strong>
              <p className="text-muted mb-0">
                {entry.ageYears ?? '-'} {isTh ? 'ปี' : 'yrs'} · {entry.sex ?? '-'}
              </p>
            </div>
            {entry.acknowledged ? (
              <span className="badge badge-green">
                {t.staff.acknowledged} ({entry.acknowledgedBy})
              </span>
            ) : (
              <Button size="sm" onClick={() => acknowledge(entry.id)}>
                {t.staff.acknowledge}
              </Button>
            )}
          </div>
          <ul className="mt-1" style={{ margin: 0, paddingLeft: '1.1rem' }}>
            {entry.plan.redFlags.map((flag) => (
              <li key={flag.code} style={{ color: 'var(--danger)' }}>
                {isTh ? flag.messageTh : flag.messageEn}{' '}
                <span className="text-muted">({flag.ruleId})</span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
