import { el, clear } from '../js/util.js';
import { icon } from '../js/icons.js';
import { ecosystem, horizonGuide } from './ecosystem.js';
import { applySurfaceColors } from './appearance.js';

const page = window.horizonPage;

const settings = {};
let strings = {};
let engines = [];
let engine = null;
let experienceRequest = 0;
let clockTimer = null;

const DESIGN_PRESETS = [
  {
    id: 'ocrom',
    titleKey: 'start.presetOcrom',
    descKey: 'start.presetOcromDesc',
    swatch: 'linear-gradient(135deg, #111111 0%, #3a3a3a 55%, #f8f8f8 100%)',
    patch: {
      'start.layout': 'grid',
      'start.showClock': true,
      'start.showGreeting': true,
      'start.showSearch': true,
      'appearance.accent': '#f8f8f8',
      'appearance.accentContrast': '#090909',
      'appearance.radius': 10,
      'appearance.blur': 18,
    },
  },
  {
    id: 'focus',
    titleKey: 'start.presetFocus',
    descKey: 'start.presetFocusDesc',
    swatch: 'linear-gradient(135deg, #0f172a 0%, #334155 60%, #94a3b8 100%)',
    patch: {
      'start.layout': 'minimal',
      'start.showClock': false,
      'start.showGreeting': false,
      'start.showSearch': true,
      'appearance.accent': '#94a3b8',
      'appearance.accentContrast': '#0f172a',
      'appearance.radius': 12,
      'appearance.blur': 12,
    },
  },
  {
    id: 'aurora',
    titleKey: 'start.presetAurora',
    descKey: 'start.presetAuroraDesc',
    swatch: 'linear-gradient(135deg, #1e1b4b 0%, #3b82f6 55%, #a78bfa 100%)',
    patch: {
      'start.layout': 'grid',
      'start.showClock': true,
      'start.showGreeting': true,
      'start.showSearch': true,
      'appearance.accent': '#60a5fa',
      'appearance.accentContrast': '#081226',
      'appearance.radius': 16,
      'appearance.blur': 26,
    },
  },
  {
    id: 'contrast',
    titleKey: 'start.presetContrast',
    descKey: 'start.presetContrastDesc',
    swatch: 'linear-gradient(135deg, #000000 0%, #18181b 50%, #facc15 100%)',
    patch: {
      'start.layout': 'list',
      'start.showClock': true,
      'start.showGreeting': true,
      'start.showSearch': true,
      'appearance.accent': '#facc15',
      'appearance.accentContrast': '#111111',
      'appearance.radius': 4,
      'appearance.blur': 0,
    },
  },
];

function t(key, values) {
  let text = strings[key];
  if (text === undefined) text = key.split('.').at(-1);
  if (!values) return text;
  return String(text).replaceAll(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match,
  );
}

function value(path, fallback) {
  const found = settings[path];
  return found === undefined ? fallback : found;
}

function looksLikeUrl(text) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return true;
  if (/\s/.test(text)) return false;
  const host = text.split('/')[0];
  if (host.startsWith('localhost') || /^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
  return /^[^.]+\.[^.]{2,}$/.test(host);
}

async function loadSettings() {
  const payload = (await page?.settings?.get()) ?? {};
  Object.assign(settings, payload);
}

async function saveSettings() {
  await page?.settings?.set?.({
    'start.layout': settings['start.layout'],
    'start.background': settings['start.background'],
    'start.backgroundOverlay': settings['start.backgroundOverlay'],
    'start.showClock': settings['start.showClock'],
    'start.showSearch': settings['start.showSearch'],
    'start.showGreeting': settings['start.showGreeting'],
    'start.searchTarget': settings['start.searchTarget'],
    'start.links': settings['start.links'],
  });
  paintLinks();
}

async function applyPatch(patch) {
  Object.assign(settings, patch);
  applyTheme();
  paintBackdrop();
  paintGreeting();
  paintClock();
  paintSearch();
  paintLinks();
  await page?.settings?.set?.(patch);
}

function applyTheme() {
  const selected = value('appearance.theme', 'system');
  const dark = selected === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : selected === 'dark';
  const theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.animations = value('appearance.animations', true) ? 'on' : 'off';

  const root = document.documentElement.style;
  const accent = value('appearance.accent', '#f8f8f8');
  const onAccent = value('appearance.accentContrast', '#090909');
  if (accent === '#f8f8f8' && onAccent === '#090909') {
    root.removeProperty('--accent');
    root.removeProperty('--onAccent');
  } else {
    root.setProperty('--accent', accent);
    root.setProperty('--onAccent', onAccent);
  }
  applySurfaceColors(document.documentElement, theme, value);
  root.setProperty('--radius', `${Number(value('appearance.radius', 10))}px`);
  root.setProperty('--fontSize', `${Number(value('appearance.fontSize', 14))}px`);
  root.setProperty('--blur', `${Number(value('appearance.blur', 18))}px`);
  const font = String(value('appearance.customFont', '')).trim();
  if (font) root.setProperty('--font', `${font}, system-ui, sans-serif`);
  else root.removeProperty('--font');
}

function paintBackdrop() {
  const backdrop = document.getElementById('backdrop');
  const source = String(value('start.background', '') ?? '').trim();
  if (!source) {
    backdrop.classList.remove('active');
    backdrop.style.backgroundImage = '';
    return;
  }
  backdrop.style.backgroundImage = `url("${source.replaceAll('"', '')}")`;
  backdrop.style.opacity = String(Number(value('start.backgroundOverlay', 0.25)));
  backdrop.classList.add('active');
}

function paintGreeting() {
  const node = document.getElementById('greeting');
  if (!value('start.showGreeting', true)) {
    node.textContent = '';
    return;
  }
  const hour = new Date().getHours();
  const key = hour < 5 ? 'night' : hour < 11 ? 'morning' : hour < 18 ? 'day' : hour < 22 ? 'evening' : 'night';
  node.textContent = t(`greeting.${key}`);
}

function paintClock() {
  const node = document.getElementById('clock');
  if (clockTimer) {
    clearInterval(clockTimer);
    clockTimer = null;
  }
  if (!value('start.showClock', true)) {
    node.hidden = true;
    return;
  }
  node.hidden = false;
  const code = document.documentElement.lang;
  const tick = () => {
    const now = new Date();
    clear(node);
    node.append(
      document.createTextNode(new Intl.DateTimeFormat(code, { hour: '2-digit', minute: '2-digit' }).format(now)),
      el('span', { text: new Intl.DateTimeFormat(code, { weekday: 'long', day: 'numeric', month: 'long' }).format(now) }),
    );
  };
  tick();
  clockTimer = setInterval(tick, 10_000);
}

function activeSearchUrl() {
  const override = String(value('start.searchTarget', '') ?? '').trim();
  if (override) return override;
  return engine?.url || '';
}

function paintSearch() {
  const box = document.getElementById('searchBox');
  const input = document.getElementById('searchInput');
  const searchUrl = activeSearchUrl();
  const hasEngine = Boolean(searchUrl);
  box.hidden = !value('start.showSearch', true);
  if (box.hidden) return;

  document.getElementById('searchIcon').innerHTML = icon('search');
  const submit = document.getElementById('searchGo');
  submit.innerHTML = icon('forward');
  submit.setAttribute('aria-label', t('start.searchAction'));
  input.placeholder = hasEngine ? t('start.searchPlaceholder') : t('start.noEngine');
  input.setAttribute('aria-label', input.placeholder);

  box.onsubmit = (event) => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    if (looksLikeUrl(query)) {
      location.assign(looksLikeScheme(query) ? query : `https://${query}`);
      return;
    }
    if (!hasEngine) return;
    const target = searchUrl.includes('{q}') ? searchUrl.replaceAll('{q}', encodeURIComponent(query)) : `${searchUrl}${encodeURIComponent(query)}`;
    location.assign(target);
  };

  if (document.getElementById('welcomeCard').hidden && document.getElementById('editSheet').hidden) {
    input.focus({ preventScroll: true });
  }
}

function looksLikeScheme(text) {
  return /^(https?|horizon|file|data|about|view-source):/i.test(text);
}

function linkNode(entry) {
  const node = el('a', { class: 'link', href: entry.url || '#', title: entry.url || '' });
  node.append(
    el('div', { class: 'linkIcon', text: (entry.title || entry.url || '?').slice(0, 1) }),
    el('div', { class: 'linkLabel', text: entry.title || entry.url || '' }),
  );
  node.addEventListener('click', (event) => {
    if (!entry.url) event.preventDefault();
  });
  return node;
}

function paintLinks() {
  const host = document.getElementById('links');
  const entries = Array.isArray(value('start.links', [])) ? value('start.links', []) : [];
  const layout = value('start.layout', 'grid');

  host.dataset.layout = layout === 'minimal' ? 'list' : layout;
  host.hidden = entries.length === 0;
  if (host.hidden) return;

  clear(host);
  for (const entry of entries) host.append(linkNode(entry));
}

function paintEcosystem() {
  document.getElementById('ecosystemTitle').textContent = t('ecosystem.shortcuts');
  const host = document.getElementById('ecosystemLinks');
  for (const { id, url, icon: glyph } of ecosystem) {
    const name = el('strong', { text: t(`ecosystem.${id}`) });
    const description = el('span', { text: t(`ecosystem.${id}Description`) });
    const mark = glyph.endsWith('.svg')
      ? el('img', { src: `horizon://assets/${glyph}`, alt: '', width: 22, height: 22 })
      : el('span', { html: icon(glyph), 'aria-hidden': 'true' });
    host.append(el('a', { class: 'ecosystemTile', href: url }, [
      el('span', { class: 'ecosystemIcon' }, mark),
      el('span', { class: 'ecosystemLabel' }, [name, description]),
      el('span', { class: 'ecosystemArrow', html: icon('forward'), 'aria-hidden': 'true' }),
    ]));
  }
}

async function paintOcromExperience(accountChanged = false) {
  const request = ++experienceRequest;
  const section = document.getElementById('ocromExperience');
  const host = document.getElementById('ocromExperienceLinks');
  if (accountChanged) {
    section.hidden = true;
    clear(host);
  }
  const experience = await page.ocrom.experience().catch(() => null);
  if (!experience || request !== experienceRequest) return;
  clear(host);
  const { connected, items } = experience;
  document.getElementById('ocromExperienceTitle').textContent = t(connected ? 'ecosystem.recommendations' : 'ecosystem.accountTitle');
  if (!connected) {
    section.dataset.connected = 'false';
    document.getElementById('ocromExperienceHint').textContent = t('ecosystem.accountHint');
    host.append(el('button', { class: 'button', type: 'button', text: t('ecosystem.connect'),
      onclick: () => page.ocrom.openAccount() }));
  } else {
    section.dataset.connected = 'true';
    document.getElementById('ocromExperienceHint').textContent = items.length ? t('ecosystem.recommendationHint') : '';
    for (const { id, title } of items) {
      if (!Number.isSafeInteger(id) || id < 1 || typeof title !== 'string') continue;
      host.append(el('a', { class: 'ecosystemTile', href: `https://ocrom.net/#listing/${id}`,
        onclick: () => page.ocrom.recommendationOpened(id) }, el('span', { class: 'ecosystemLabel', text: title })));
    }
    if (experience.channel) host.append(el('a', { class: 'ecosystemTile', href: 'https://ocrom.net/#insider/feedback/horizon' },
      el('span', { class: 'ecosystemLabel', text: 'Insider · ' + experience.channel + ' · Feedback' })));
    if (experience.shortcuts) {
      for (const [label, route] of [['Launcher', 'launcher'], ['Community', 'community']])
        host.append(el('a', { class: 'ecosystemTile', href: 'https://ocrom.net/#' + route },
          el('span', { class: 'ecosystemLabel', text: label })));
    }
    host.append(el('a', { class: 'ecosystemTile', href: 'https://ocrom.net/#privacy' },
      el('span', { class: 'ecosystemLabel', text: t('ecosystem.privacy') })));
  }
  section.hidden = false;
}

function paintFoot() {
  const foot = document.getElementById('foot');
  clear(foot);
  foot.append(el('button', { type: 'button', text: t('start.customize'), onclick: openEditor }));
}

function matchesPreset(preset) {
  return Object.entries(preset.patch).every(([key, expected]) => {
    const current = value(key, undefined);
    if (typeof expected === 'number') return Number(current) === expected;
    if (typeof expected === 'string') return String(current ?? '').toLowerCase() === expected.toLowerCase();
    return Boolean(current) === Boolean(expected);
  });
}

function openEditor() {
  const sheet = document.getElementById('editSheet');
  const closeBtn = document.getElementById('drawerClose');
  const doneBtn = document.getElementById('linkClose');
  const themeHost = document.getElementById('themeSegmented');
  const presetHost = document.getElementById('presetGrid');
  const toggleHost = document.getElementById('displayToggles');
  const layoutHost = document.getElementById('layoutSegmented');
  const bgUrlInput = document.getElementById('bgUrlInput');
  const bgOverlayInput = document.getElementById('bgOverlayInput');
  const bgOverlayValue = document.getElementById('bgOverlayValue');
  const bgResetBtn = document.getElementById('bgReset');
  const searchSelect = document.getElementById('searchEngineSelect');
  const searchCustomInput = document.getElementById('searchCustomInput');
  const editor = document.getElementById('linkEditor');

  document.getElementById('editTitle').textContent = t('start.customizeTitle');
  document.getElementById('editHint').textContent = t('start.customizeHint');
  document.getElementById('themeSectionTitle').textContent = t('start.themeSection');
  document.getElementById('presetsSectionTitle').textContent = t('start.presetsSection');
  document.getElementById('displaySectionTitle').textContent = t('start.displaySection');
  document.getElementById('layoutLabel').textContent = t('start.layoutLabel');
  document.getElementById('backgroundSectionTitle').textContent = t('start.backgroundSection');
  document.getElementById('bgOverlayLabel').textContent = t('start.backgroundOverlay');
  bgUrlInput.placeholder = t('start.backgroundUrlPlaceholder');
  bgResetBtn.textContent = t('start.backgroundReset');
  document.getElementById('searchSectionTitle').textContent = t('start.searchSection');
  searchCustomInput.placeholder = t('start.searchCustomPlaceholder');
  document.getElementById('linksSectionTitle').textContent = t('start.title');
  document.getElementById('linksSectionHint').textContent = t('start.hint');
  document.getElementById('linkAdd').textContent = t('start.addLink');
  doneBtn.textContent = t('start.done');
  closeBtn.innerHTML = icon('close');
  closeBtn.setAttribute('aria-label', t('start.close'));

  function renderTheme() {
    clear(themeHost);
    const current = value('appearance.theme', 'system');
    const modes = [
      { id: 'system', icon: 'monitor', label: t('start.themeSystem') },
      { id: 'light', icon: 'sun', label: t('start.themeLight') },
      { id: 'dark', icon: 'moon', label: t('start.themeDark') },
    ];
    for (const mode of modes) {
      themeHost.append(
        el('button', {
          class: 'segmentedBtn',
          type: 'button',
          'aria-pressed': String(current === mode.id),
          onclick: async () => {
            await applyPatch({ 'appearance.theme': mode.id });
            renderTheme();
          },
        }, [
          el('span', { html: icon(mode.icon), 'aria-hidden': 'true' }),
          el('span', { text: mode.label }),
        ]),
      );
    }
  }

  function renderPresets() {
    clear(presetHost);
    for (const preset of DESIGN_PRESETS) {
      presetHost.append(
        el('button', {
          class: 'presetCard',
          type: 'button',
          'aria-pressed': String(matchesPreset(preset)),
          onclick: async () => {
            await applyPatch(preset.patch);
            renderAll();
          },
        }, [
          el('span', { class: 'presetSwatch', style: `background: ${preset.swatch}`, 'aria-hidden': 'true' }),
          el('strong', { text: t(preset.titleKey) }),
          el('span', { text: t(preset.descKey) }),
        ]),
      );
    }
  }

  function renderToggles() {
    clear(toggleHost);
    const items = [
      { key: 'start.showClock', label: t('start.showClock') },
      { key: 'start.showGreeting', label: t('start.showGreeting') },
      { key: 'start.showSearch', label: t('start.showSearch') },
    ];
    for (const item of items) {
      const checkbox = el('input', { type: 'checkbox' });
      checkbox.checked = Boolean(value(item.key, true));
      checkbox.addEventListener('change', async () => {
        await applyPatch({ [item.key]: checkbox.checked });
        renderPresets();
      });
      toggleHost.append(
        el('label', { class: 'toggleRow' }, [
          el('span', { text: item.label }),
          checkbox,
        ]),
      );
    }
  }

  function renderLayout() {
    clear(layoutHost);
    const current = value('start.layout', 'grid');
    const layouts = [
      { id: 'grid', label: t('start.layoutGrid') },
      { id: 'list', label: t('start.layoutList') },
      { id: 'minimal', label: t('start.layoutMinimal') },
    ];
    for (const layout of layouts) {
      layoutHost.append(
        el('button', {
          class: 'segmentedBtn',
          type: 'button',
          text: layout.label,
          'aria-pressed': String(current === layout.id),
          onclick: async () => {
            await applyPatch({ 'start.layout': layout.id });
            renderLayout();
            renderPresets();
          },
        }),
      );
    }
  }

  function renderBackground() {
    bgUrlInput.value = String(value('start.background', '') ?? '');
    const overlay = Number(value('start.backgroundOverlay', 0.25));
    bgOverlayInput.value = String(overlay);
    bgOverlayValue.textContent = `${Math.round(overlay * 100)}%`;

    bgUrlInput.onchange = () => void applyPatch({ 'start.background': bgUrlInput.value.trim() });
    bgOverlayInput.oninput = () => {
      const next = Number(bgOverlayInput.value);
      bgOverlayValue.textContent = `${Math.round(next * 100)}%`;
      settings['start.backgroundOverlay'] = next;
      paintBackdrop();
    };
    bgOverlayInput.onchange = () => void applyPatch({ 'start.backgroundOverlay': Number(bgOverlayInput.value) });
    bgResetBtn.onclick = async () => {
      await applyPatch({ 'start.background': '', 'start.backgroundOverlay': 0.25 });
      renderBackground();
    };
  }

  function renderSearchEngines() {
    clear(searchSelect);
    const current = String(value('start.searchTarget', '') ?? '').trim();
    searchSelect.append(el('option', { value: '', text: t('start.searchDefault') }));
    let matchedKnown = current === '';
    for (const entry of engines) {
      if (!entry?.url) continue;
      if (entry.url === current) matchedKnown = true;
      searchSelect.append(el('option', { value: entry.url, text: entry.name || entry.url }));
    }
    searchSelect.append(el('option', { value: '__custom__', text: t('start.searchCustom') }));
    searchSelect.value = matchedKnown ? current : '__custom__';
    searchCustomInput.hidden = searchSelect.value !== '__custom__';
    searchCustomInput.value = matchedKnown ? '' : current;

    searchSelect.onchange = () => {
      if (searchSelect.value === '__custom__') {
        searchCustomInput.hidden = false;
        searchCustomInput.focus();
        return;
      }
      searchCustomInput.hidden = true;
      searchCustomInput.value = '';
      void applyPatch({ 'start.searchTarget': searchSelect.value });
    };
    searchCustomInput.onchange = () => {
      void applyPatch({ 'start.searchTarget': searchCustomInput.value.trim() });
    };
  }

  function renderLinks() {
    clear(editor);
    const entries = [...(value('start.links', []) ?? [])];
    entries.forEach((entry, index) => {
      const title = el('input', {
        type: 'text',
        value: entry.title ?? '',
        placeholder: t('start.linkTitlePlaceholder'),
        'aria-label': t('start.linkTitlePlaceholder'),
      });
      const url = el('input', {
        type: 'text',
        value: entry.url ?? '',
        placeholder: t('start.linkUrlPlaceholder'),
        'aria-label': t('start.linkUrlPlaceholder'),
      });
      const commit = () => {
        entries[index] = { title: title.value, url: url.value };
        settings['start.links'] = entries;
        saveSettings();
      };
      title.addEventListener('change', commit);
      url.addEventListener('change', commit);

      const moveUp = el('button', {
        class: 'iconButton rotateUp',
        type: 'button',
        html: icon('chevronDown'),
        title: t('start.moveUp'),
        'aria-label': t('start.moveUp'),
        onclick: () => {
          if (index === 0) return;
          [entries[index - 1], entries[index]] = [entries[index], entries[index - 1]];
          settings['start.links'] = entries;
          saveSettings();
          renderLinks();
        },
      });
      moveUp.disabled = index === 0;

      const moveDown = el('button', {
        class: 'iconButton',
        type: 'button',
        html: icon('chevronDown'),
        title: t('start.moveDown'),
        'aria-label': t('start.moveDown'),
        onclick: () => {
          if (index >= entries.length - 1) return;
          [entries[index], entries[index + 1]] = [entries[index + 1], entries[index]];
          settings['start.links'] = entries;
          saveSettings();
          renderLinks();
        },
      });
      moveDown.disabled = index >= entries.length - 1;

      const remove = el('button', {
        class: 'iconButton',
        type: 'button',
        html: icon('trash'),
        title: t('start.removeLink'),
        'aria-label': t('start.removeLink'),
        onclick: () => {
          entries.splice(index, 1);
          settings['start.links'] = entries;
          saveSettings();
          renderLinks();
        },
      });

      editor.append(
        el('div', { class: 'listItem' }, [
          el('div', { class: 'listItemFields' }, [title, url]),
          el('div', { class: 'listItemActions' }, [moveUp, moveDown, remove]),
        ]),
      );
    });
  }

  function renderAll() {
    renderTheme();
    renderPresets();
    renderToggles();
    renderLayout();
    renderBackground();
    renderSearchEngines();
    renderLinks();
  }

  const closeDrawer = async () => {
    window.removeEventListener('keydown', onKeyDown);
    await saveSettings();
    sheet.hidden = true;
  };

  const onKeyDown = (event) => {
    if (event.key === 'Escape' && !sheet.hidden) {
      event.preventDefault();
      void closeDrawer();
    }
  };

  renderAll();
  sheet.hidden = false;
  window.addEventListener('keydown', onKeyDown);

  document.getElementById('linkAdd').onclick = () => {
    settings['start.links'] = [...(settings['start.links'] ?? []), { title: '', url: '' }];
    renderLinks();
  };
  closeBtn.onclick = () => void closeDrawer();
  doneBtn.onclick = () => void closeDrawer();
}

function flatten(source, prefix = '', target = {}) {
  for (const [key, value] of Object.entries(source ?? {})) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) flatten(value, path, target);
    else target[path] = String(value);
  }
  return target;
}

async function loadStrings() {
  const preferred = value('general.language', 'system');
  const locale = preferred === 'system' ? navigator.language : preferred;
  const code = String(locale || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';
  document.documentElement.lang = code;
  try {
    const response = await fetch(`locales/${code}.json`);
    if (response.ok) return flatten(await response.json());
    const fallback = await fetch('locales/en.json');
    return fallback.ok ? flatten(await fallback.json()) : {};
  } catch {
    return {};
  }
}

function paintWelcomeCard() {
  const card = document.getElementById('welcomeCard');
  if (!card) return;
  const hasRun = Boolean(value('general.hasRunBefore', false));
  if (hasRun) {
    card.hidden = true;
    return;
  }

  card.hidden = false;
  document.getElementById('welcomeTitle').textContent = t('welcome.title');
  document.getElementById('welcomeSubtitle').textContent = t('welcome.subtitle');
  document.getElementById('pillarPrivacyTitle').textContent = t('welcome.featPrivacyTitle');
  document.getElementById('pillarPrivacyDesc').textContent = t('welcome.featPrivacyDesc');
  document.getElementById('pillarSpeedTitle').textContent = t('welcome.featSpeedTitle');
  document.getElementById('pillarSpeedDesc').textContent = t('welcome.featSpeedDesc');
  document.getElementById('pillarCustomTitle').textContent = t('welcome.featCustomTitle');
  document.getElementById('pillarCustomDesc').textContent = t('welcome.featCustomDesc');
  document.getElementById('welcomeSetDefault').textContent = t('welcome.btnDefault');
  document.getElementById('welcomeOpenGuide').textContent = t('welcome.btnGuide');
  document.getElementById('welcomeDismiss').textContent = t('welcome.btnDismiss');

  const dismiss = async () => {
    card.hidden = true;
    const focusTarget = document.getElementById('searchBox').hidden
      ? document.querySelector('#ecosystemLinks a') : document.getElementById('searchInput');
    focusTarget?.focus({ preventScroll: true });
    settings['general.hasRunBefore'] = true;
    await page?.settings?.set?.({ 'general.hasRunBefore': true });
  };

  document.getElementById('welcomeClose').onclick = dismiss;
  document.getElementById('welcomeDismiss').onclick = dismiss;
  document.getElementById('welcomeOpenGuide').onclick = () => {
    page?.open?.(horizonGuide);
  };
  document.getElementById('welcomeSetDefault').onclick = async () => {
    const button = document.getElementById('welcomeSetDefault');
    button.disabled = true;
    const isDefault = await page?.app?.setDefaultBrowser?.();
    button.textContent = t(isDefault ? 'welcome.isDefault' : 'welcome.confirmDefault');
    button.disabled = Boolean(isDefault);
  };
}

async function boot() {
  await loadSettings();
  strings = await loadStrings();
  engines = (await page?.search?.engines?.()) ?? [];
  engine = engines[0] ?? null;

  applyTheme();
  page?.settings?.onAppearanceChanged?.(async () => {
    await loadSettings();
    applyTheme();
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  paintBackdrop();
  paintWelcomeCard();
  paintGreeting();
  paintClock();
  paintSearch();
  paintLinks();
  paintEcosystem();
  paintFoot();
  if (page?.ocrom) {
    page.ocrom.onAccountChanged(() => void paintOcromExperience(true));
    window.addEventListener('focus', () => void paintOcromExperience());
    void paintOcromExperience();
  }
}

boot();
