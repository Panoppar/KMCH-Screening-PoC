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

/** Patient app (opened from the hospital LINE). Staff use the separate admin app. */
export default function App() {
  return (
    <LanguageProvider>
      <LineGate>
        <ScreeningProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <NavBar />
            <main className="main-content">
              <Routes>
                {/* Entry: screening history of this LINE account + "start a screening" -> consent page */}
                <Route path="/" element={<HistoryHomePage />} />
                <Route path="/history/:id" element={<HistoryDetailPage />} />
                <Route path="/start" element={<HomePage />} />
                <Route path="/mission" element={<MissionPage />} />
                <Route path="/screening" element={<ScreeningPage />} />
                <Route path="/module/:moduleId" element={<ModuleStartPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </BrowserRouter>
        </ScreeningProvider>
      </LineGate>
    </LanguageProvider>
  );
}
