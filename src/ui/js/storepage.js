import { renderHorizonStore } from './horizonStore.js';
import { setStrings } from './i18n.js';

async function init() {
  const root = document.getElementById('storeRoot');
  if (!root) return;

  let code = 'en';
  try {
    const prefs = (await window.horizonPage?.settings?.get?.()) ?? {};
    const selectedTheme = prefs['appearance.theme'] ?? 'system';
    const isDark = selectedTheme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : selectedTheme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';

    const preferred = prefs['general.language'] ?? 'system';
    const locale = preferred === 'system' ? navigator.language : preferred;
    code = String(locale || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';
  } catch (error) {
    console.warn('[Ocrom Store] Could not load settings:', error);
  }

  document.documentElement.lang = code;
  try {
    const res = await fetch(`horizon://strings/${code}.json`);
    if (res.ok) {
      setStrings(await res.json(), code);
    } else if (code !== 'en') {
      const fallback = await fetch('horizon://strings/en.json');
      if (fallback.ok) setStrings(await fallback.json(), 'en');
    }
  } catch (error) {
    console.warn('[Ocrom Store] Could not load strings:', error);
  }

  const view = renderHorizonStore('all');
  root.append(view);
}

init();
