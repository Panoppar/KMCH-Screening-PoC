import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useScreening } from '../../context/ScreeningContext';
import { PATIENT_PRESETS } from '../../data/mockPatients';
import type { Pathway, TargetedModule } from '../../types/screening';
import { Button } from '../common/Button';
import { Card } from '../common/Card';

/**
 * Feature 4 onboarding: choose "Whole Health Screening" vs "Targeted Module
 * Screening". Both pathways still run the mandatory Core Module first -
 * see utils/requiredSteps.ts for how the chosen pathway/module is folded
 * into the dynamic step array.
 */
export function PathwaySelector() {
  const { t, language } = useLanguage();
  const { selectPathway, loadSample } = useScreening();
  const navigate = useNavigate();
  const [pathway, setPathway] = useState<Pathway | null>(null);
  const [module, setModule] = useState<TargetedModule | null>(null);
  const [showSamples, setShowSamples] = useState(false);

  const canStart = pathway === 'whole' || (pathway === 'targeted' && module !== null);

  function start() {
    if (!pathway) return;
    selectPathway(pathway, pathway === 'targeted' ? module : null);
    navigate('/screening');
  }

  function startWithSample(presetId: string) {
    const preset = PATIENT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    loadSample(preset.data);
    selectPathway(preset.suggestedPathway, preset.suggestedTargetedModule);
    navigate('/screening');
  }

  return (
    <div className="form-container">
      <h1 className="text-center">{t.onboarding.choosePathway}</h1>
      <p className="text-muted text-center">{t.onboarding.choosePathwaySub}</p>

      <div className="grid-2 mt-3">
        <Card onClick={() => setPathway('whole')} selected={pathway === 'whole'}>
          <div className="card-icon">🩺</div>
          <h3 className="card-title">{t.onboarding.wholeTitle}</h3>
          <p className="text-muted">{t.onboarding.wholeDesc}</p>
        </Card>
        <Card onClick={() => setPathway('targeted')} selected={pathway === 'targeted'}>
          <div className="card-icon">🎯</div>
          <h3 className="card-title">{t.onboarding.targetedTitle}</h3>
          <p className="text-muted">{t.onboarding.targetedDesc}</p>
        </Card>
      </div>

      {pathway === 'targeted' && (
        <div className="mt-3">
          <h4>{t.onboarding.selectModule}</h4>
          <div className="grid-2">
            <Card onClick={() => setModule('mental')} selected={module === 'mental'}>
              <div className="card-icon">🧠</div>
              <h3 className="card-title">{t.onboarding.mentalModule}</h3>
              <p className="text-muted">{t.onboarding.mentalModuleDesc}</p>
            </Card>
            <Card onClick={() => setModule('adl')} selected={module === 'adl'}>
              <div className="card-icon">🦽</div>
              <h3 className="card-title">{t.onboarding.adlModule}</h3>
              <p className="text-muted">{t.onboarding.adlModuleDesc}</p>
            </Card>
          </div>
        </div>
      )}

      <div className="alert alert-info mt-3">{t.onboarding.coreGatewayNote}</div>

      <Button block onClick={start} disabled={!canStart} className="mt-2">
        {t.common.continueBtn}
      </Button>

      <div className="mt-3 text-center">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setShowSamples((s) => !s)}
        >
          {t.onboarding.loadSample}
        </button>
      </div>

      {showSamples && (
        <div className="stack mt-2">
          {PATIENT_PRESETS.map((p) => (
            <Card key={p.id} onClick={() => startWithSample(p.id)}>
              <div className="flex-between">
                <div>
                  <strong>{language === 'th' ? p.labelTh : p.labelEn}</strong>
                  <p className="text-muted mb-0">
                    {language === 'th' ? p.descriptionTh : p.descriptionEn}
                  </p>
                </div>
                <span className="badge badge-blue">
                  {p.suggestedPathway === 'whole' ? t.onboarding.wholeTitle : t.onboarding.targetedTitle}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
