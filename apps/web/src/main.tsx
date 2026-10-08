/// <reference types="vite/client" />
// Design tokens first, so every later stylesheet/utility layers on top of them.
import './design/tokens.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';

import { App } from './App.js';
import { queryClient } from './lib/query-client.js';
import { initTheme } from './lib/theme.js';

// Before the first render, not in an effect: the attribute has to be on the
// document before React commits, or a light-theme user sees a dark frame.
initTheme();

const root = document.getElementById('root');
if (root === null) throw new Error('missing #root element');

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
