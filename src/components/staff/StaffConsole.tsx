import { useLanguage } from '../../i18n/LanguageContext';
import { RedFlagQueue } from './RedFlagQueue';

/**
 * Feature 5: staff-facing task derived from
 * KMCH_Screening_Criteria_for_Hospital_Review_v1.0 - the same-day referral
 * queue (Section 2.1).
 */
export function StaffConsole() {
  const { t } = useLanguage();

  return (
    <div>
      <h1>{t.staff.title}</h1>
      <p className="text-muted">{t.staff.subtitle}</p>
      <h2 className="mt-2">{t.staff.redFlagQueueTab}</h2>
      <RedFlagQueue />
    </div>
  );
}
