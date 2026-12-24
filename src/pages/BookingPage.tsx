import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, RefreshCw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { patientApi } from '../api/patient';
import { getCarePackage } from 'kmch-screening-engine/data/carePackages';
import { packagePriceThb } from 'kmch-screening-engine/utils/carePlanDisplay';
import { openPage } from '../line/session';
import { LineContact } from '../components/plan/LineContact';
import { PrimaryButton, ScreenShell, SecondaryButton } from '../components/kq';

interface BookingState {
  screeningId: string;
  packageCode: string;
  recommendedCodes: string[];
}

/**
 * Hand-off to the hospital booking system (another team's system on the same
 * server). The Screening API records which package the person chose and returns
 * a one-time link; the booking system reads the package code from that link.
 */
export function BookingPage() {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const navigate = useNavigate();
  const booking = useLocation().state as BookingState | null;
  const [status, setStatus] = useState<'sending' | 'opening' | 'failed'>('sending');
  const started = useRef(false);

  const start = useCallback(async () => {
    if (!booking) return;
    setStatus('sending');
    try {
      const res = await patientApi.createBookingHandoff({
        screeningId: booking.screeningId,
        packageCode: booking.packageCode,
        recommendedCodes: booking.recommendedCodes,
        priceThb: packagePriceThb(booking.packageCode),
      });
      setStatus('opening');
      openPage(res.redirectUrl);
    } catch {
      setStatus('failed');
    }
  }, [booking]);

  useEffect(() => {
    if (started.current) return; // StrictMode runs effects twice in development
    started.current = true;
    start();
  }, [start]);

  if (!booking) return <Navigate to="/" replace />;
  const pkg = getCarePackage(booking.packageCode);
  const name = isTh ? pkg.nameTh : pkg.nameEn;

  return (
    <ScreenShell>
      <div className="booking-page">
        <SecondaryButton onClick={() => navigate(-1)}>
          <ArrowLeft size={18} aria-hidden="true" /> {isTh ? 'กลับ' : 'Back'}
        </SecondaryButton>

        {status !== 'failed' ? (
          <section className="booking-card" aria-live="polite">
            <span className="booking-icon" aria-hidden="true">
              <CalendarCheck size={34} />
            </span>
            <h1>{isTh ? 'กำลังเปิดระบบนัดหมาย' : 'Opening the booking system'}</h1>
            <p>
              {isTh
                ? 'ระบบจะพาท่านไปเลือกวันและเวลาตรวจในระบบนัดหมายของโรงพยาบาล'
                : "You will choose a date and time in the hospital's booking system."}
            </p>
            <p className="booking-pkg">
              <strong>{name}</strong>
              <small>{booking.packageCode}</small>
            </p>
          </section>
        ) : (
          <section className="booking-card" role="alert">
            <h1>{isTh ? 'เปิดระบบนัดหมายไม่สำเร็จ' : 'Could not open the booking system'}</h1>
            <p>
              {isTh
                ? 'กรุณาลองใหม่อีกครั้ง หากยังไม่สำเร็จ ท่านสามารถสอบถามและนัดหมายผ่าน LINE ของโรงพยาบาลได้'
                : "Please try again. If it still does not work, you can ask and book through the hospital's LINE."}
            </p>
            <p className="booking-pkg">
              <strong>{name}</strong>
              <small>{booking.packageCode}</small>
            </p>
            <PrimaryButton block onClick={start}>
              <RefreshCw size={18} aria-hidden="true" /> {isTh ? 'ลองใหม่' : 'Try again'}
            </PrimaryButton>
            <LineContact />
          </section>
        )}
      </div>
    </ScreenShell>
  );
}
