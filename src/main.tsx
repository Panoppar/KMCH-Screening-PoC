import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { engineConfig } from 'kmch-screening-engine';
import '@fontsource/prompt/500.css';
import '@fontsource/prompt/600.css';
import '@fontsource/prompt/700.css';
import '@fontsource/ibm-plex-sans-thai/400.css';
import '@fontsource/ibm-plex-sans-thai/500.css';
import '@fontsource/ibm-plex-sans-thai/600.css';
import './styles/tokens.css';
import './styles/theme.css';
import './styles/global.css';
import App from './App.tsx';
import { config } from './config';

engineConfig.showPrices = config.showPrices;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
