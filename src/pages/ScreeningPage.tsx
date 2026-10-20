import { Navigate } from 'react-router-dom';
import { useScreening } from '../context/ScreeningContext';
import { CoreForm } from '../components/form/CoreForm';
import { PageContainer } from '../components/layout/PageContainer';

export function ScreeningPage() {
  const { state } = useScreening();

  if (!state.pathway) {
    return <Navigate to="/" replace />;
  }

  return (
    <PageContainer>
      <CoreForm />
    </PageContainer>
  );
}
