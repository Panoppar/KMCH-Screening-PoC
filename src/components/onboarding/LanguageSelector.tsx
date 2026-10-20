import { useLanguage } from '../../i18n/LanguageContext';
import { Card } from '../common/Card';
import type { Language } from '../../types/screening';

export interface LanguageSelectorProps {
  onConfirm: (lang: Language) => void;
}

/** Feature 1: language choice always happens before any form field is shown. */
export function LanguageSelector({ onConfirm }: LanguageSelectorProps) {
  const { setLanguage, t } = useLanguage();

  function choose(lang: Language) {
    setLanguage(lang);
    onConfirm(lang);
  }

  return (
    <div className="form-container text-center" style={{ paddingTop: '3rem' }}>
      <h1>{t.onboarding.chooseLanguage}</h1>
      <p className="text-muted">{t.onboarding.chooseLanguageSub}</p>
      <div className="grid-2 mt-3">
        <Card onClick={() => choose('th')} className="text-center">
          <div className="card-icon" style={{ margin: '0 auto 1rem' }}>
            🇹🇭
          </div>
          <h3 className="card-title">ภาษาไทย</h3>
          <p className="text-muted">ดำเนินการต่อด้วยภาษาไทย</p>
        </Card>
        <Card onClick={() => choose('en')} className="text-center">
          <div className="card-icon" style={{ margin: '0 auto 1rem' }}>
            🇬🇧
          </div>
          <h3 className="card-title">English</h3>
          <p className="text-muted">Continue in English</p>
        </Card>
      </div>
    </div>
  );
}
