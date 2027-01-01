// Registers the service worker (offline support) on every page.
export function registerPwa(root: string) {
  if (!('serviceWorker' in navigator)) return;
  const register = () => navigator.serviceWorker.register(`${root}sw.js`, { scope: root })
    .then(() => navigator.serviceWorker.ready)
    .then(saveForOffline)
    .catch(() => undefined);
  // Page scripts run after the load event (they await data first), so
  // register straight away when the document is already complete.
  if (document.readyState === 'complete') void register();
  else window.addEventListener('load', () => void register());
}

// The service worker only caches what passes through it, and on a first visit
// everything has loaded before it starts. Save those files too, so one visit
// is enough for the app to open with no internet. The name matches sw.js.
async function saveForOffline() {
  const cache = await caches.open('alfurqan-v2');
  const save = async (url: string) => {
    if (new URL(url).origin !== location.origin) return;
    if (!(await cache.match(url, { ignoreSearch: true, ignoreVary: true }))) await cache.add(url).catch(() => undefined);
  };
  void save(location.href);
  new PerformanceObserver((list) => list.getEntries().forEach((e) => void save(e.name)))
    .observe({ type: 'resource', buffered: true });
}
