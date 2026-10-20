import { useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { LanguageSelector } from '../components/onboarding/LanguageSelector';
import { PathwaySelector } from '../components/onboarding/PathwaySelector';

/** Feature 1 + 4 onboarding: language choice must happen before the user
 * sees any pathway/module choice or form field. */
export function HomePage() {
  const [languageConfirmed, setLanguageConfirmed] = useState(false);

  return (
    <PageContainer>
      {!languageConfirmed ? (
        <LanguageSelector onConfirm={() => setLanguageConfirmed(true)} />
      ) : (
        <PathwaySelector />
      )}
    </PageContainer>
  );
}
