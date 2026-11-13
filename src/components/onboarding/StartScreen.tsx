import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
  Lock,
  Route,
  ShieldCheck,
  SkipForward,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useScreening } from '../../context/ScreeningContext';
import { MODULES } from '../../data/modules';
import { PATIENT_PRESETS } from '../../data/mockPatients';
import type { Pathway, ScreeningFormData, TargetedModule } from '../../types/screening';
import { ChoiceGroup, MascotBubble, OptionChip, PrimaryButton, ScreenShell, TextLink } from '../kq';
import { ModuleIcon } from './ModuleIcon';
import styles from './StartScreen.module.css';

const TILE_ICONS = [<Route size={20} key="r" />, <SkipForward size={20} key="s" />, <ShieldCheck size={20} key="c" />];

/**
 * 01 Start + consent. Phone: hero card, then topic list. Desktop: hero card on the
 * left, topic grid on the right, so everything is visible without scrolling.
 */
export function StartScreen() {
  const { t, language, setLanguage } = useLanguage();
  const { state, updateField, selectPathway, loadSample, goToStep } = useScreening();
  const navigate = useNavigate();
  const [showSamples, setShowSamples] = useState(false);
  const s = t.onboarding.start;

  const consented = state.data.consentGiven === 'yes';
  const declined = state.data.consentGiven === 'no';

  /** Consent is collected here, so the flow starts after the consent step (index 0). */
  function begin(pathway: Pathway, module: TargetedModule | null, sample?: ScreeningFormData) {
    if (sample) loadSample(sample);
    updateField('consentGiven', 'yes');
    selectPathway(pathway, module);
    goToStep(1);
    navigate(pathway === 'whole' ? '/mission' : '/screening');
  }

  return (
    <ScreenShell>
      <div className={styles.grid}>
        <section className={styles.hero} aria-labelledby="start-title">
          <div className={styles.lang}>
            <span id="start-lang" className={styles.langLabel}>
              {s.language}
            </span>
            <ChoiceGroup columns={2} labelledBy="start-lang" className={styles.langChips}>
              <OptionChip label="ไทย" selected={language === 'th'} onSelect={() => setLanguage('th')} />
              <OptionChip label="English" selected={language === 'en'} onSelect={() => setLanguage('en')} />
            </ChoiceGroup>
          </div>

          <MascotBubble as="h1" id="start-title" size={64} hint={s.lead}>
            {s.title}
          </MascotBubble>

          <ul className={styles.tiles}>
            {s.tiles.map((label, i) => (
              <li key={label} className={styles.tile}>
                <span className={styles.tileIcon} aria-hidden="true">
                  {TILE_ICONS[i]}
                </span>
                {label}
              </li>
            ))}
          </ul>

          <div className={styles.consent}>
            <p className={styles.consentSummary}>{s.consentSummary}</p>
            <details className={styles.consentDetails}>
              <summary>{s.consentMore}</summary>
              <p className={styles.consentText}>
                {s.consentText}{' '}
                <a href={s.consentUrl} target="_blank" rel="noreferrer">
                  {s.consentUrl}
                </a>
              </p>
            </details>
            <label className={clsx(styles.check, consented && styles.checked)}>
              <input
                type="checkbox"
                checked={consented}
                onChange={(e) => updateField('consentGiven', e.target.checked ? 'yes' : null)}
              />
              <span>{s.consentLabel}</span>
            </label>
          </div>

          <PrimaryButton block disabled={!consented} onClick={() => begin('whole', null)}>
            {s.begin}
          </PrimaryButton>
          {!consented && !declined && <p className={styles.hint}>{s.consentHint}</p>}
          {declined ? (
            <p className={styles.declined} role="status">
              {s.declineNote}
            </p>
          ) : (
            <TextLink onClick={() => updateField('consentGiven', 'no')}>{s.decline}</TextLink>
          )}
        </section>

        <section className={styles.topics} aria-labelledby="start-topics">
          <h2 id="start-topics" className={styles.topicsTitle}>
            {s.modulesTitle}
          </h2>
          <div className={styles.moduleGrid}>
            {MODULES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={styles.module}
                disabled={!consented}
                onClick={() => begin('targeted', m.id)}
              >
                <span className={styles.moduleIcon} aria-hidden="true">
                  {consented ? <ModuleIcon id={m.id} /> : <Lock size={20} />}
                </span>
                <span className={styles.moduleBody}>
                  <span className={styles.moduleTitle}>{m.title[language]}</span>
                  <span className={styles.moduleDesc}>{m.desc[language]}</span>
                </span>
                <span className={styles.minutes}>{s.minutes(m.minutes)}</span>
              </button>
            ))}
          </div>

          <div className={styles.samples}>
            <TextLink onClick={() => setShowSamples((v) => !v)} aria-expanded={showSamples}>
              {t.onboarding.loadSample}
            </TextLink>
            {showSamples && (
              <ul className={styles.sampleList}>
                {PATIENT_PRESETS.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className={styles.sample}
                      disabled={!consented}
                      onClick={() => begin(p.suggestedPathway, p.suggestedTargetedModule, p.data)}
                    >
                      {language === 'th' ? p.labelTh : p.labelEn}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </ScreenShell>
  );
}
