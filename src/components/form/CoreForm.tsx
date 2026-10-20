import { useLanguage } from '../../i18n/LanguageContext';
import { useScreening } from '../../context/ScreeningContext';
import { Button } from '../common/Button';
import { ProgressBar } from '../common/ProgressBar';
import { DynamicStepRenderer } from './DynamicStepRenderer';

/**
 * Shell for the whole multi-step flow: mandatory Core Module steps plus
 * whichever conditional modules `requiredSteps` currently contains. This
 * component never hard-codes the step list - it only reads
 * `state.requiredSteps` / `currentStepIndex` from ScreeningContext, so the
 * Core Gateway + trigger logic in utils/requiredSteps.ts is the single
 * source of truth for form flow.
 */
export function CoreForm() {
  const { t } = useLanguage();
  const { state, currentStepId, goNext, goPrev } = useScreening();

  const total = state.requiredSteps.length;
  const current = state.currentStepIndex + 1;
  const isFirst = state.currentStepIndex === 0;
  const isReview = currentStepId === 'review';

  const stepTitle = currentStepId ? t.steps[currentStepId]?.title ?? '' : '';

  function canAdvance(): boolean {
    if (currentStepId === 'consent') return state.data.consentGiven === 'yes';
    return true;
  }

  return (
    <div className="form-container">
      <ProgressBar current={current} total={total} label={t.common.stepOf(current, total)} />
      <h2>{stepTitle}</h2>
      {currentStepId && <DynamicStepRenderer stepId={currentStepId} />}

      <div className="flex-between mt-3">
        <Button variant="outline" onClick={goPrev} disabled={isFirst}>
          {t.common.back}
        </Button>
        {!isReview && (
          <Button onClick={goNext} disabled={!canAdvance()}>
            {t.common.next}
          </Button>
        )}
      </div>
    </div>
  );
}
