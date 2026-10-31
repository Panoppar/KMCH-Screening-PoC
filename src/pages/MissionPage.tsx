import { Navigate } from 'react-router-dom';
import { useScreening } from '../context/ScreeningContext';
import { MissionScreen } from '../components/mission/MissionScreen';

/** 02 Mission map - whole-health pathway only (single-topic runs go straight to the questions). */
export function MissionPage() {
  const { state } = useScreening();
  if (state.pathway !== 'whole') return <Navigate to="/" replace />;
  return <MissionScreen />;
}
