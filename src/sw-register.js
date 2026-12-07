// Register the service worker so the app works offline after the first visit.
export function registerSW(onReady) {
  if (!('serviceWorker' in navigator) || location.hostname === 'localhost' && !import.meta.env.PROD) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(() => onReady?.())
      .catch(() => {});
  });
}
