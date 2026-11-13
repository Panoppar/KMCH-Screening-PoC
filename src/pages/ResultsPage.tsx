import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useScreening } from '../context/ScreeningContext';
import { Button } from '../components/common/Button';
import { PageContainer } from '../components/layout/PageContainer';
import { FilteredRecommendations } from '../components/results/FilteredRecommendations';
import { MODULES } from '../data/modules';
import { ModuleIcon } from '../components/onboarding/ModuleIcon';

export function ResultsPage() {
  const { t, language } = useLanguage();
  const { state, reset, selectPathway } = useScreening();
  const navigate = useNavigate();

  if (!state.carePlan || !state.pathway) {
    return <Navigate to="/" replace />;
  }

  function startOver() {
    reset();
    navigate('/');
  }

  /** Stand-alone module -> whole health, keeping every answer already given. */
  function continueWhole() {
    selectPathway('whole', null);
    navigate('/screening');
  }

  const isTargeted = state.pathway === 'targeted';
  const otherModules = MODULES.filter((m) => m.id !== state.targetedModule);


  return (
    <PageContainer>
      <div className="results-wide">
        <FilteredRecommendations
          plan={state.carePlan}
          data={state.data}
          pathway={state.pathway}
          targetedModule={state.targetedModule}
        />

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
