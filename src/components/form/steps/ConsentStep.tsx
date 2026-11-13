import { useState } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { RadioGroup } from '../../common/RadioGroup';
import { Alert } from '../../common/Alert';

export function ConsentStep() {
  const { language, t } = useLanguage();
  const s = t.onboarding.start;
  const { state, updateField } = useScreening();
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <p>{s.consentSummary}</p>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? (language === 'th' ? 'ย่อข้อความ' : 'Show less') : s.consentMore}
      </button>
      {expanded && (
        <p className="mt-2">
          {s.consentText}{' '}
          <a href={s.consentUrl} target="_blank" rel="noreferrer">
            {s.consentUrl}
          </a>
        </p>
      )}
      <RadioGroup
        name="consentGiven"
        value={state.data.consentGiven}
        onChange={(v) => updateField('consentGiven', v)}
        options={[
          { value: 'yes', label: s.consentLabel },
          { value: 'no', label: language === 'th' ? 'ไม่ยินยอม' : 'I do not consent' },
        ]}
      />
      {state.data.consentGiven === 'no' && (
        <Alert variant="warning" title={language === 'th' ? 'ไม่สามารถดำเนินการต่อ' : 'Cannot continue'}>
          {language === 'th'
            ? 'หากไม่ยินยอม จะไม่มีการบันทึกข้อมูลสุขภาพของท่าน'
            : 'If you do not consent, none of your health data will be recorded.'}
        </Alert>
      )}
    </div>
  );
}
