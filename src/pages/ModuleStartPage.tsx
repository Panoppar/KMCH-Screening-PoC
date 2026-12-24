import { useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useScreening } from '../context/ScreeningContext';
import { isTargetedModule } from 'kmch-screening-engine/data/modules';

/**
 * Promotion entry point: `/module/<id>` (e.g. /module/memory from a LINE rich menu
 * or a campaign message) opens that stand-alone test directly, skipping the
 * pathway chooser. Answers already given in this session are kept.
 */
export function ModuleStartPage() {
  const { moduleId } = useParams();
  const { selectPathway } = useScreening();
  const navigate = useNavigate();
  const valid = isTargetedModule(moduleId);

  useEffect(() => {
    if (valid && moduleId) {
      selectPathway('targeted', moduleId);
      navigate('/screening', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId, valid]);

  if (!valid) return <Navigate to="/" replace />;
  return null;
}
