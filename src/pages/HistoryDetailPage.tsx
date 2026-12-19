import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useData } from '../hooks/useData';
import { getLineUserId } from '../utils/lineUser';
import type { ScreeningRecord } from '../utils/screeningHistory';
import { PageContainer } from '../components/layout/PageContainer';
import { FilteredRecommendations } from '../components/results/FilteredRecommendations';
import { SecondaryButton } from '../components/kq';

/** One earlier screening's result page, exactly as it was generated then. */
export function HistoryDetailPage() {
  const { id } = useParams();
  const { language } = useLanguage();
  const { fetchScreeningHistory } = useData();
  const navigate = useNavigate();
  const [record, setRecord] = useState<ScreeningRecord | null | undefined>(undefined);

  useEffect(() => {
    fetchScreeningHistory(getLineUserId()).then((list) => setRecord(list.find((r) => r.id === id) ?? null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (record === null) return <Navigate to="/" replace />;
  if (record === undefined) return null;

  return (
    <PageContainer>
      <div className="results-wide">
        <SecondaryButton onClick={() => navigate('/')}>
          <ArrowLeft size={18} aria-hidden="true" /> {language === 'th' ? 'ประวัติการคัดกรอง' : 'Screening history'}
        </SecondaryButton>
        <FilteredRecommendations
          plan={record.carePlan}
          data={record.data}
          pathway={record.pathway}
          targetedModule={record.targetedModule}
        />
      </div>
    </PageContainer>
  );
}
