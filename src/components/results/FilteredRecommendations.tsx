import { useLanguage } from '../../i18n/LanguageContext';
import { TIME_WINDOW_LABELS } from '../../data/serviceCatalog';
import { filterCarePlanForPathway } from '../../utils/carePlanEngine';
import type { CarePlan, CharacteristicCode, Pathway, TargetedModule } from '../../types/screening';
import { CarePlanItemCard } from './CarePlanItemCard';
import { RedFlagBanner } from './RedFlagBanner';

const DOMAIN_CHARACTERISTICS: Record<TargetedModule, CharacteristicCode[]> = {
  mental: ['C9'],
  adl: ['C3', 'C4', 'C6', 'C8'],
};

export interface FilteredRecommendationsProps {
  plan: CarePlan;
  pathway: Pathway;
  targetedModule: TargetedModule | null;
}

/**
 * Feature 4.2 "Recommendation Engine": a Whole Health screening shows the
 * complete care plan across every domain; a Targeted screening strictly
 * filters to that module's clinical recommendations, while always keeping
 * red-flag / same-day escalations visible regardless of module.
 */
export function FilteredRecommendations({ plan, pathway, targetedModule }: FilteredRecommendationsProps) {
  const { language, t } = useLanguage();
  const isTh = language === 'th';
  const filtered = filterCarePlanForPathway(plan, pathway, targetedModule);

  const characteristics =
    pathway === 'targeted' && targetedModule
      ? plan.characteristics.filter(
          (c) => DOMAIN_CHARACTERISTICS[targetedModule].includes(c.code) || c.redFlag,
        )
      : plan.characteristics;

  const showFlags = pathway === 'whole' && plan.flags.length > 0;

  return (
    <div>
      <div className="flex-between">
        <h1>{t.results.title}</h1>
        <span className="badge badge-blue">
          {pathway === 'whole' ? t.results.wholeSubtitle : t.results.targetedSubtitle}
        </span>
      </div>

      <RedFlagBanner redFlags={plan.redFlags} />

      <div className="card">
        <p className="mb-0">
          <strong>{t.results.planWindow}:</strong>{' '}
          <span className="badge badge-orange">{TIME_WINDOW_LABELS[filtered.planTimeWindow][language]}</span>
        </p>
      </div>

      <h2 className="mt-3">{t.results.characteristicsTitle}</h2>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>{isTh ? 'ลักษณะ' : 'Characteristic'}</th>
              <th>{isTh ? 'ระดับ' : 'Level'}</th>
            </tr>
          </thead>
          <tbody>
            {characteristics.map((c) => (
              <tr key={c.code}>
                <td>
                  {c.code} {isTh ? c.labelTh : c.labelEn}
                  {c.redFlag && <span className="badge badge-red" style={{ marginLeft: 6 }}>!</span>}
                </td>
                <td>{isTh ? c.levelLabelTh : c.levelLabelEn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showFlags && (
        <>
          <h2 className="mt-3">{t.results.flagsTitle}</h2>
          <div className="grid">
            {plan.flags.map((f) => (
              <div className="card" key={f.code}>
                <strong>{isTh ? f.labelTh : f.labelEn}</strong>
                <p className="text-muted mb-0">{isTh ? f.valueTh : f.valueEn}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className="mt-3">{t.results.itemsTitle}</h2>
      {filtered.items.length === 0 ? (
        <p className="text-muted">{t.results.noItems}</p>
      ) : (
        <div className="grid">
          {filtered.items.map((item) => (
            <CarePlanItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
