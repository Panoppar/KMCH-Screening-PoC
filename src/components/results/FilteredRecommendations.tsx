import { useMemo } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { filterCarePlanForPathway } from 'kmch-screening-engine/utils/carePlanEngine';
import { buildCarePlanDisplay } from 'kmch-screening-engine/utils/carePlanDisplay';
import type {
  CarePlan,
  Pathway,
  ScreeningFormData,
  TargetedModule,
} from 'kmch-screening-engine/types/screening';
import { PlanScreen } from '../plan/PlanScreen';

export interface FilteredRecommendationsProps {
  plan: CarePlan;
  data: ScreeningFormData;
  pathway: Pathway;
  targetedModule: TargetedModule | null;
}

/**
 * Feature 4.2 "Recommendation Engine": a Whole Health screening shows the
 * complete care plan across every domain; a Targeted screening strictly
 * filters to that module's clinical recommendations, while always keeping
 * red-flag / same-day escalations visible regardless of module.
 *
 * The service user reads plain language only (Display Spec §5); the staff view
 * with levels, rule ids and service codes is in the admin app.
 */
export function FilteredRecommendations({ plan, data, pathway, targetedModule }: FilteredRecommendationsProps) {
  const { t } = useLanguage();
  const filtered = useMemo(
    () => filterCarePlanForPathway(plan, pathway, targetedModule),
    [plan, pathway, targetedModule],
  );
  const display = useMemo(
    () => buildCarePlanDisplay(filtered, data, { showPackage: pathway === 'whole' }),
    [filtered, data, pathway],
  );

  return (
    <div>
      <div className="results-head">
        <h1>{t.results.title}</h1>
        <span className="badge badge-blue">
          {pathway === 'whole' ? t.results.wholeSubtitle : t.results.targetedSubtitle}
        </span>
      </div>
      <PlanScreen plan={filtered} display={display} data={data} />
    </div>
  );
}
