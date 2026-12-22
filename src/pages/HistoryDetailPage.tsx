import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { patientApi } from '../api/patient';
import type { ScreeningRecord } from '../api/types';
import { PageContainer } from '../components/layout/PageContainer';
import { FilteredRecommendations } from '../components/results/FilteredRecommendations';
import { BookingProvider } from '../components/plan/BookingContext';
import { SecondaryButton } from '../components/kq';

/** One earlier screening's result page, exactly as it was generated then (stored result, its rule_version). */
export function HistoryDetailPage() {
  const { id } = useParams();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [record, setRecord] = useState<ScreeningRecord | null | undefined>(undefined);

  useEffect(() => {
    if (!id) return;
    patientApi.getMyScreening(id).then(setRecord, () => setRecord(null));
  }, [id]);

  if (record === null) return <Navigate to="/" replace />;
  if (record === undefined) return null;

  return (
    <PageContainer>
      <div className="results-wide">
        <SecondaryButton onClick={() => navigate('/')}>
          <ArrowLeft size={18} aria-hidden="true" /> {language === 'th' ? 'ประวัติการคัดกรอง' : 'Screening history'}
        </SecondaryButton>
        <BookingProvider value={{ screeningId: record.screeningId, recommendedCodes: record.recommendedPackageCodes }}>
          <FilteredRecommendations
            plan={record.carePlan}
            data={record.answers}
            pathway={record.pathway}
            targetedModule={record.targetedModule}
          />
        </BookingProvider>
      </div>
    </PageContainer>
  );
}
