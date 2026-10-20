import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { LanguageToggle } from '../common/LanguageToggle';

export function NavBar() {
  const { t } = useLanguage();
  const location = useLocation();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        🏥 {t.appName}
      </Link>
      <div className="navbar-nav">
        <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
          {t.common.home}
        </Link>
        <Link
          to="/staff"
          className={`nav-item ${location.pathname.startsWith('/staff') ? 'active' : ''}`}
        >
          {t.common.staffConsole}
        </Link>
        <LanguageToggle />
      </div>
    </nav>
  );
}
