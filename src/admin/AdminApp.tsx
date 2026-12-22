import { createContext, useContext, useState, type ReactNode } from 'react';
import { BrowserRouter, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { BarChart3, FileSearch, LogOut, TriangleAlert } from 'lucide-react';
import { LanguageProvider } from '../i18n/LanguageContext';
import { adminApi, loadAdminSession, type Range } from '../api/admin';
import type { AdminSession } from '../api/types';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { FlagsPage } from './pages/FlagsPage';
import { ScreeningPage } from './pages/ScreeningPage';

interface AdminCtx {
  session: AdminSession;
  range: Range;
  setRange: (r: Range) => void;
  /** Call on a 401 from the API: the session expired. */
  signOut: () => void;
}

const Ctx = createContext<AdminCtx | null>(null);
export function useAdmin(): AdminCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAdmin outside AdminApp');
  return c;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
function defaultRange(): Range {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 29);
  return { from: iso(from), to: iso(to) };
}

/** Staff app, served under /admin/. Separate from the patient app; needs a staff sign-in. */
export function AdminApp() {
  const [session, setSession] = useState<AdminSession | null>(() => loadAdminSession());
  const [range, setRange] = useState<Range>(defaultRange);

  return (
    <LanguageProvider>
      <BrowserRouter basename="/admin">
        <Routes>
          <Route path="/login" element={session ? <Navigate to="/" replace /> : <LoginPage onSignedIn={setSession} />} />
          <Route
            path="/*"
            element={
              session ? (
                <Ctx.Provider
                  value={{
                    session,
                    range,
                    setRange,
                    signOut: () => {
                      adminApi.logout();
                      setSession(null);
                    },
                  }}
                >
                  <Shell>
                    <Routes>
                      <Route path="/" element={<DashboardPage />} />
                      <Route path="/flags" element={<FlagsPage />} />
                      <Route path="/screenings" element={<ScreeningPage />} />
                      <Route path="/screenings/:id" element={<ScreeningPage />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </Shell>
                </Ctx.Provider>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { session, signOut } = useAdmin();
  const navigate = useNavigate();
  const link = ({ isActive }: { isActive: boolean }) => (isActive ? 'adm-nav-link active' : 'adm-nav-link');
  return (
    <div className="adm">
      <nav className="adm-nav" aria-label="เมนูหลัก">
        <div className="adm-brand">
          <img src="/kmch-logo.png" alt="KMCH" />
          <span>Screening admin</span>
        </div>
        <NavLink to="/" end className={link}>
          <BarChart3 size={18} aria-hidden="true" /> Dashboard
        </NavLink>
        <NavLink to="/flags" className={link}>
          <TriangleAlert size={18} aria-hidden="true" /> รายงาน red flag
        </NavLink>
        <NavLink to="/screenings" className={link}>
          <FileSearch size={18} aria-hidden="true" /> ค้นหาผลคัดกรอง
        </NavLink>
        <div className="adm-user">
          <span>{session.staff.displayName}</span>
          <button
            type="button"
            onClick={() => {
              signOut();
              navigate('/login');
            }}
          >
            <LogOut size={16} aria-hidden="true" /> ออกจากระบบ
          </button>
        </div>
      </nav>
      <main className="adm-main">{children}</main>
    </div>
  );
}
