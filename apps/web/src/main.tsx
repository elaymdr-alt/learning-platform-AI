/// <reference types="vite/client" />
// Design tokens first, so every later stylesheet/utility layers on top of them.
import './design/tokens.css';
// Self-hosted Persian font (OFL): Arabic subset for the script, Latin subset for the digits and
// brand names that appear inside Persian text.
import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-500.css';
import '@fontsource/vazirmatn/arabic-600.css';
import '@fontsource/vazirmatn/arabic-700.css';
import '@fontsource/vazirmatn/latin-400.css';
import '@fontsource/vazirmatn/latin-500.css';
import '@fontsource/vazirmatn/latin-600.css';
import '@fontsource/vazirmatn/latin-700.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';

import { App } from './App.js';
import { queryClient } from './lib/query-client.js';
import { initLanguage } from './lib/i18n/index.js';
import { initTheme } from './lib/theme.js';

// Before the first render, not in an effect: the attribute has to be on the
// document before React commits, or a light-theme user sees a dark frame.
initTheme();
// Same reasoning for `lang`/`dir`: a Persian reader must not see one left-to-right frame.
initLanguage();

const root = document.getElementById('root');
if (root === null) throw new Error('missing #root element');

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
