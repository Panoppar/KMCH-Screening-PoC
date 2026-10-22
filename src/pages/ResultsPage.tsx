import { Navigate, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useScreening } from '../context/ScreeningContext';
import { Button } from '../components/common/Button';
import { PageContainer } from '../components/layout/PageContainer';
import { FilteredRecommendations } from '../components/results/FilteredRecommendations';

export function ResultsPage() {
  const { t } = useLanguage();
  const { state, reset } = useScreening();
  const navigate = useNavigate();

  if (!state.carePlan || !state.pathway) {
    return <Navigate to="/" replace />;
  }

  function startOver() {
    reset();
    navigate('/');
  }

  return (
    <PageContainer>
      <div className="form-container">
        <FilteredRecommendations
          plan={state.carePlan}
          data={state.data}
          pathway={state.pathway}
          targetedModule={state.targetedModule}
        />
        <div className="flex-between mt-3">
          <Button variant="outline" onClick={startOver}>
            {t.results.startOver}
          </Button>
          <Button variant="ghost" onClick={() => navigate('/staff')}>
            {t.results.viewStaffConsole}
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}
