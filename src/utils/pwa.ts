// Injeta as tags PWA no <head> em runtime (só na web).
// O Expo 52 com output "single" gera um HTML mínimo; pra PWA
// precisamos adicionar <link rel="manifest"> e <meta name="theme-color">
// manualmente.

export function installPwaTags() {
  if (typeof document === 'undefined') return;

  const head = document.head;

  const add = (tag: string, attrs: Record<string, string>) => {
    if (document.querySelector(`${tag}[${Object.keys(attrs)[0]}="${Object.values(attrs)[0]}"]`)) return;
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    head.appendChild(el);
  };

  add('link', { rel: 'manifest', href: '/manifest.json' });
  add('link', { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon-180.png' });
  add('link', { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/icons/icon-192.png' });
  add('meta', { name: 'theme-color', content: '#121212' });
  add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
  add('meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' });
  add('meta', { name: 'apple-mobile-web-app-title', content: 'GoJukebox' });
}

export function registerServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((e) =>
      console.warn('[pwa] SW falhou:', e)
    );
  });
}
