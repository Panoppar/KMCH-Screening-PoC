import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { LanguageToggle } from '../common/LanguageToggle';
import { FontScaleToggle } from '../kq/FontScaleToggle';

export function NavBar() {
  const { t, language } = useLanguage();
  const isTh = language === 'th';
  const location = useLocation();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand" aria-label={t.appName}>
        <img className="navbar-logo" src="/kmch-logo.png" alt="KMCH King Mongkut Chaokhunthahan Hospital" />
        <span className="navbar-title">{isTh ? 'คัดกรองสุขภาพเชิงรุก' : 'Proactive Health Screening'}</span>
      </Link>
      <div className="navbar-nav">
        <Link to="/" className={`nav-item nav-home ${location.pathname === '/' ? 'active' : ''}`}>
          {t.common.home}
        </Link>
        <Link
          to="/staff"
          className={`nav-item ${location.pathname.startsWith('/staff') ? 'active' : ''}`}
        >
          {t.common.staffConsole}
        </Link>
        <FontScaleToggle
          label={isTh ? 'ขนาดตัวอักษร' : 'Text size'}
          levelLabels={isTh ? ['ปกติ 100%', 'ใหญ่ 115%', 'ใหญ่มาก 130%'] : ['Normal 100%', 'Large 115%', 'Largest 130%']}
        />
        <LanguageToggle />
      </div>
    </nav>
  );
}
