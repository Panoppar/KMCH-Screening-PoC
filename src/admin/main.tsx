import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/prompt/500.css';
import '@fontsource/prompt/600.css';
import '@fontsource/ibm-plex-sans-thai/400.css';
import '@fontsource/ibm-plex-sans-thai/500.css';
import '@fontsource/ibm-plex-sans-thai/600.css';
import '../styles/tokens.css';
import '../styles/theme.css';
import '../styles/global.css';
import './admin.css';
import { AdminApp } from './AdminApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AdminApp />
  </StrictMode>,
);
