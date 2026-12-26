import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { MessageCircle } from 'lucide-react';
import { config } from '../config';
import { initLine, type LineSession, type LineState } from './session';
import { useLanguage } from '../i18n/LanguageContext';

const SessionContext = createContext<LineSession | null>(null);

export function useLineSession(): LineSession {
  const s = useContext(SessionContext);
  if (!s) throw new Error('useLineSession must be used inside LineGate');
  return s;
}

/** The LINE user, or null outside the patient app. */
export function useOptionalLineSession(): LineSession | null {
  return useContext(SessionContext);
}

/** Starts LIFF before anything else; the app only renders for a signed-in LINE user. */
export function LineGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LineState | null>(null);

  useEffect(() => {
    initLine().then(setState);
  }, []);

  if (!state) return <GateMessage loading />;
  if (state.status === 'outside_line') return <GateMessage outside />;
  if (state.status === 'error') return <GateMessage error={state.message} />;
  return <SessionContext.Provider value={state.session}>{children}</SessionContext.Provider>;
}

function GateMessage({ loading, outside, error }: { loading?: boolean; outside?: boolean; error?: string }) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const liffUrl = config.liffId ? `https://liff.line.me/${config.liffId}` : config.lineOaUrl;
  return (
    <main className="gate">
      <div className="gate-card">
        <img className="gate-logo" src="/kmch-logo.png" alt="KMCH" />
        {loading && <p>{isTh ? 'กำลังเปิดแบบคัดกรอง…' : 'Opening the screening…'}</p>}
        {outside && (
          <>
            <h1>{isTh ? 'กรุณาเปิดผ่าน LINE' : 'Please open this in LINE'}</h1>
            <p>
              {isTh
                ? 'แบบคัดกรองสุขภาพนี้ใช้งานผ่าน LINE ของโรงพยาบาล เพื่อบันทึกผลไว้ในบัญชีของท่าน'
                : "This health screening runs in the hospital's LINE so your results are kept with your account."}
            </p>
            {liffUrl && (
              <a className="gate-btn" href={liffUrl}>
                <MessageCircle size={20} aria-hidden="true" />
                {isTh ? 'เปิดใน LINE' : 'Open in LINE'}
              </a>
            )}
          </>
        )}
        {error && (
          <>
            <h1>{isTh ? 'เปิดแบบคัดกรองไม่สำเร็จ' : 'Could not open the screening'}</h1>
            <p>{isTh ? 'กรุณาปิดหน้านี้แล้วเปิดใหม่จาก LINE ของโรงพยาบาล' : "Close this page and open it again from the hospital's LINE."}</p>
            <p className="gate-detail">{error}</p>
          </>
        )}
      </div>
    </main>
  );
}
