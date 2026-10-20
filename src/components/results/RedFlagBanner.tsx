import { useLanguage } from '../../i18n/LanguageContext';
import type { RedFlagAlert } from '../../types/screening';
import { Alert } from '../common/Alert';

export function RedFlagBanner({ redFlags }: { redFlags: RedFlagAlert[] }) {
  const { language, t } = useLanguage();
  if (redFlags.length === 0) return null;

  return (
    <Alert variant="danger" title={`⚠ ${t.results.redFlagTitle}`}>
      <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
        {redFlags.map((flag) => (
          <li key={flag.code}>{language === 'th' ? flag.messageTh : flag.messageEn}</li>
        ))}
      </ul>
    </Alert>
  );
}
