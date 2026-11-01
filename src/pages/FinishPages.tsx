import { Navigate } from 'react-router-dom';
import { useScreening } from '../context/ScreeningContext';
import { WaitingScreen } from '../components/gamify/FinishScreens';

/**
 * R1 Waiting for the plan. Not linked from the default flow: it is for deployments (e.g. the mobile
 * unit) where staff review results before the person is told - the team decides when to route here.
 */
export function WaitingPage() {
  const { state } = useScreening();
  if (!state.carePlan) return <Navigate to="/" replace />;
  return <WaitingScreen />;
}
