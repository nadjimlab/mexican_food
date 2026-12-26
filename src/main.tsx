import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './runtime/adaptiveSurface';
import App from './App.tsx';
import './index.css';

// Recover once from stale PWA caches / old lazy-loaded chunks after a deployment.
const recoveryKey = 'mf39_chunk_recovery_at';
function recoverFromStaleAssets() {
  try {
    const previous = Number(sessionStorage.getItem(recoveryKey) || 0);
    if (Date.now() - previous < 15_000) return;
    sessionStorage.setItem(recoveryKey, String(Date.now()));
    window.location.reload();
  } catch {
    window.location.reload();
  }
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  recoverFromStaleAssets();
});
window.addEventListener('unhandledrejection', (event) => {
  const message = String(event.reason?.message || event.reason || '');
  if (/failed to fetch dynamically imported module|loading chunk|chunkloaderror|importing a module script failed/i.test(message)) {
    recoverFromStaleAssets();
  }
});

registerSW({
  immediate: true,
  onOfflineReady() {
    // Cached shell ready for offline browsing
  },
  onNeedRefresh() {
    // autoUpdate normally reloads; this callback is retained for browsers
    // where an update is waiting behind an active page.
    window.location.reload();
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
