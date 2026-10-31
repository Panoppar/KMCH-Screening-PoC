import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { ScreeningProvider } from './context/ScreeningContext';
import { NavBar } from './components/layout/NavBar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { ScreeningPage } from './pages/ScreeningPage';
import { ResultsPage } from './pages/ResultsPage';
import { StaffPage } from './pages/StaffPage';
import { ModuleStartPage } from './pages/ModuleStartPage';
import { MissionPage } from './pages/MissionPage';
import { DonePage, WaitingPage } from './pages/FinishPages';
import { KqGalleryPage } from './pages/KqGalleryPage';

export default function App() {
  return (
    <LanguageProvider>
      <ScreeningProvider>
        <BrowserRouter>
          <NavBar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/mission" element={<MissionPage />} />
              <Route path="/screening" element={<ScreeningPage />} />
              <Route path="/module/:moduleId" element={<ModuleStartPage />} />
              <Route path="/done" element={<DonePage />} />
              <Route path="/waiting" element={<WaitingPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/staff" element={<StaffPage />} />
              {import.meta.env.DEV && <Route path="/kq-gallery" element={<KqGalleryPage />} />}
            </Routes>
          </main>
          <Footer />
        </BrowserRouter>
      </ScreeningProvider>
    </LanguageProvider>
  );
}
