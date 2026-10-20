import { useLanguage } from '../../i18n/LanguageContext';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  return (
    <div className="option-group" role="group" aria-label="Language">
      <button
        type="button"
        className={`option-pill ${language === 'th' ? 'selected' : ''}`}
        onClick={() => setLanguage('th')}
      >
        ไทย
      </button>
      <button
        type="button"
        className={`option-pill ${language === 'en' ? 'selected' : ''}`}
        onClick={() => setLanguage('en')}
      >
        English
      </button>
    </div>
  );
}
