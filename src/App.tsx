import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { ScreeningProvider } from './context/ScreeningContext';
import { LineGate } from './line/LineGate';
import { NavBar } from './components/layout/NavBar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { ScreeningPage } from './pages/ScreeningPage';
import { ResultsPage } from './pages/ResultsPage';
import { ModuleStartPage } from './pages/ModuleStartPage';
import { MissionPage } from './pages/MissionPage';
import { HistoryHomePage } from './pages/HistoryHomePage';
import { HistoryDetailPage } from './pages/HistoryDetailPage';
import { BookingPage } from './pages/BookingPage';
import { SatisfactionPage } from './pages/SatisfactionPage';

/** Patient app (opened from the hospital LINE). Staff use the separate admin app. */
export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          {/* Public: reached by a QR code posted in the hospital, no LINE session,
              no patient identity attached. Must stay outside LineGate/ScreeningProvider. */}
          <Route path="/satisfaction" element={<SatisfactionPage />} />
          <Route path="/*" element={<ScreeningApp />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

/** Everything that needs a LINE session: the screening flow itself. */
function ScreeningApp() {
  return (
    <LineGate>
      <ScreeningProvider>
        <NavBar />
        <main className="main-content">
          <Routes>
            {/* Relative to the "/*" wildcard this component is mounted under (see App above) -
                "" is the base itself, not "/", since a nested <Routes> resolves against the
                portion of the URL its parent <Route> wildcard consumed. */}
            {/* Entry: screening history of this LINE account + "start a screening" -> consent page */}
            <Route path="" element={<HistoryHomePage />} />
            <Route path="history/:id" element={<HistoryDetailPage />} />
            <Route path="start" element={<HomePage />} />
            <Route path="mission" element={<MissionPage />} />
            <Route path="screening" element={<ScreeningPage />} />
            <Route path="module/:moduleId" element={<ModuleStartPage />} />
            <Route path="results" element={<ResultsPage />} />
            <Route path="booking" element={<BookingPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </ScreeningProvider>
    </LineGate>
  );
}
