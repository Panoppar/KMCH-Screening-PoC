import { useLanguage } from '../../i18n/LanguageContext';
import { TIME_WINDOW_LABELS } from '../../data/serviceCatalog';
import type { CarePlanItem } from '../../types/screening';
import { Card } from '../common/Card';

const WINDOW_BADGE_CLASS: Record<string, string> = {
  U4: 'badge-red',
  U3: 'badge-orange',
  U2: 'badge-orange',
  U1: 'badge-blue',
  U0: 'badge-gray',
};

export function CarePlanItemCard({ item }: { item: CarePlanItem }) {
  const { language, t } = useLanguage();
  const name = language === 'th' ? item.serviceNameTh : item.serviceNameEn;
  const unit = language === 'th' ? item.unitTh : item.unitEn;
  const interval = language === 'th' ? item.intervalTh : item.intervalEn;
  const windowLabel = TIME_WINDOW_LABELS[item.timeWindow][language];

  return (
    <Card>
      <div className="flex-between">
        <div>
          <span className="badge badge-blue">{item.svCode}</span>{' '}
          <strong>{name}</strong>
        </div>
        <span className={`badge ${WINDOW_BADGE_CLASS[item.timeWindow]}`}>{windowLabel}</span>
      </div>
      <p className="text-muted mt-1 mb-0">{unit}</p>
      {interval && interval !== '-' && (
        <p className="text-muted mb-0">
          {language === 'th' ? 'นัดซ้ำ' : 'Follow-up'}: {interval}
        </p>
      )}
      {!item.kmchAvailable && item.referralTo && (
        <p className="text-muted mb-0">
          {language === 'th' ? 'ส่งต่อไปที่' : 'Referred to'}: {item.referralTo}
        </p>
      )}
      {item.secondTier && (
        <p className="text-muted mb-0">
          {t.results.secondTier}: {item.secondTier}
        </p>
      )}
      <p className="text-muted mt-1 mb-0" style={{ fontSize: '0.8rem' }}>
        {t.results.triggeredBy}: {item.triggeredBy.join(', ')}
      </p>
    </Card>
  );
}
