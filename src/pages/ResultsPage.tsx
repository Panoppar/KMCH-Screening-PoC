import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useScreening } from '../context/ScreeningContext';
import { Button } from '../components/common/Button';
import { PageContainer } from '../components/layout/PageContainer';
import { FilteredRecommendations } from '../components/results/FilteredRecommendations';
import { BookingProvider } from '../components/plan/BookingContext';
import { MODULES } from 'kmch-screening-engine/data/modules';
import { ModuleIcon } from '../components/onboarding/ModuleIcon';

/** Result of the screening just submitted, as stored and scored by the backend. */
export function ResultsPage() {
  const { t, language } = useLanguage();
  const { state, reset, selectPathway } = useScreening();
  const navigate = useNavigate();
  const record = state.record;

  if (!record) {
    return <Navigate to="/" replace />;
  }

  function backHome() {
    reset();
    navigate('/');
  }

  /** Stand-alone module -> whole health, keeping every answer already given. */
  function continueWhole() {
    selectPathway('whole', null);
    navigate('/screening');
  }

  const isTargeted = record.pathway === 'targeted';
  const otherModules = MODULES.filter((m) => m.id !== record.targetedModule);

  return (
    <PageContainer>
      <div className="results-wide">
        <BookingProvider value={{ screeningId: record.screeningId, recommendedCodes: record.recommendedPackageCodes }}>
          <FilteredRecommendations
            plan={record.carePlan}
            data={record.answers}
            pathway={record.pathway}
            targetedModule={record.targetedModule}
          />
        </BookingProvider>

        {isTargeted && (
          <div className="card mt-3">
            <Button block onClick={continueWhole}>
              {t.results.continueWhole}
            </Button>
            <p className="text-muted text-center mb-0">{t.results.continueWholeHint}</p>
            <h2 className="section-heading mt-2">{t.results.otherModules}</h2>
            <div className="stack">
              {otherModules.map((m) => (
                <Link key={m.id} to={`/module/${m.id}`} className="btn btn-ghost btn-sm">
                  <ModuleIcon id={m.id} size={18} /> {m.title[language]}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="flex-between mt-3">
          <Button variant="outline" onClick={backHome}>
            {language === 'th' ? 'กลับหน้าประวัติการคัดกรอง' : 'Back to screening history'}
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}
