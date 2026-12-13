import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { setDailyFavicon } from './icons/daily.js';

import '../styles.css';
import '../logo.css';
import '../sections.css';
import '../article.css';
import '../creator.css';
import '../goal.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

// Today's mark in the browser tab (Amit, 2026-12-13: a different on-brand icon every day). The installed app's
// home-screen icon is fixed at install on most phones; see devdash/curated/pwa.md.
setDailyFavicon();

// Installable app: the service worker (public/sw.js) lets the installed app open offline. Not on localhost, so dev
// builds never cache.
if ('serviceWorker' in navigator && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}
