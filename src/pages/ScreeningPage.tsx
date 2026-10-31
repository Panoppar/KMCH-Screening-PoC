import { Navigate } from 'react-router-dom';
import { useScreening } from '../context/ScreeningContext';
import { CoreForm } from '../components/form/CoreForm';

export function ScreeningPage() {
  const { state } = useScreening();

  if (!state.pathway) {
    return <Navigate to="/" replace />;
  }

  return (
    <CoreForm />
  );
}
