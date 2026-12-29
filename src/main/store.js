import { app, dialog, shell } from 'electron';
import { existsSync, mkdirSync, writeFileSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { settings } from './settings.js';
import { extensions } from './extensions.js';
import { surface } from './windows.js';
import { neocromOrigin } from '../../sdk/src/neocrom-id.js';

export const OFFICIAL_THEMES = [
  {
    id: 'neocrom',
    name: 'Ocrom Horizon',
    author: 'Ocrom',
    source: 'official',
    version: '1.4.0',
    theme: 'dark',
    accent: '#f8f8f8',
    accentContrast: '#090909',
    darkBackground: '#090909',
    darkSurface: '#141414',
    darkText: '#f8f8f8',
    lightBackground: '#f8f8f8',
    lightSurface: '#ffffff',
    lightText: '#111111',
    radius: 10,
    density: 'cosy',
    fontStack: 'system',
    blur: 16,
    tags: ['official', 'dark', 'ocrom', 'neocrom'],
    description: 'Das offizielle Ocrom-Horizon-Design in klaren Schwarz-, Weiß- und Grautönen.',
  },
  {
    id: 'midnight',
    name: 'Ocrom Horizon Midnight',
    author: 'Ocrom',
    source: 'official',
    version: '1.2.0',
    theme: 'dark',
    accent: '#bdbdbd',
    accentContrast: '#090909',
    darkBackground: '#12141a',
    darkSurface: '#1a1d26',
    darkText: '#e6e9f2',
    lightBackground: '#f2f3f7',
    lightSurface: '#ffffff',
    lightText: '#161923',
    radius: 10,
    density: 'cosy',
    fontStack: 'system',
    blur: 18,
    tags: ['official', 'dark', 'balanced'],
    description: 'Gedämpftes Nacht-Theme für Ocrom Horizon mit ausgewogenen Kontrasten und ruhiger Oberfläche.',
  },
  {
    id: 'purelight',
    name: 'Ocrom Horizon Daylight',
    author: 'Ocrom',
    source: 'official',
    version: '1.1.0',
    theme: 'light',
    accent: '#242424',
    accentContrast: '#f8f8f8',
    darkBackground: '#090909',
    darkSurface: '#141414',
    darkText: '#f8f8f8',
    lightBackground: '#f4f4f4',
    lightSurface: '#ffffff',
    lightText: '#111111',
    radius: 10,
    density: 'cosy',
    fontStack: 'system',
    blur: 12,
    tags: ['official', 'light', 'clean', 'monochrome'],
    description: 'Helles, klares Studio-Design in Ocrom-Monochrom mit maximaler Lesbarkeit für helle Umgebungen.',
  },
  {
    id: 'oled',
    name: 'Ocrom Horizon OLED',
    author: 'Ocrom',
    source: 'official',
    version: '1.0.4',
    theme: 'dark',
    accent: '#f8f8f8',
    accentContrast: '#000000',
    darkBackground: '#000000',
    darkSurface: '#0d0d0d',
    darkText: '#f8f8f8',
    lightBackground: '#f4f4f4',
    lightSurface: '#ffffff',
    lightText: '#111111',
    radius: 7,
    density: 'compact',
    fontStack: 'mono',
    blur: 0,
    tags: ['official', 'dark', 'oled', 'battery-saver', 'high-contrast'],
    description: 'Reines Schwarz für OLED-Displays. Maximale Akkulaufzeit, präzise Typografie und kompromissloser Kontrast.',
  },
  {
    id: 'nord',
    name: 'Ocrom Horizon Nord Frost',
    author: 'Ocrom',
    source: 'official',
    version: '1.0.2',
    theme: 'dark',
    accent: '#88c0d0',
    accentContrast: '#2e3440',
    darkBackground: '#242933',
    darkSurface: '#2e3440',
    darkText: '#eceff4',
    lightBackground: '#e5e9f0',
    lightSurface: '#eceff4',
    lightText: '#2e3440',
    radius: 12,
    density: 'cosy',
    fontStack: 'humanist',
    blur: 20,
    tags: ['official', 'dark', 'nordic', 'calm'],
    description: 'Inspiriert von arktischen Polarnächten und eisblauem Gletscherlicht. Sanft zu den Augen und harmonisch ruhig.',
  },
  {
    id: 'emerald',
    name: 'Ocrom Horizon Emerald',
    author: 'Ocrom',
    source: 'official',
    version: '1.0.1',
    theme: 'dark',
    accent: '#22c08a',
    accentContrast: '#071812',
    darkBackground: '#0c1613',
    darkSurface: '#14241f',
    darkText: '#e2f3ec',
    lightBackground: '#eaf4f0',
    lightSurface: '#f5faf8',
    lightText: '#10281e',
    radius: 12,
    density: 'cosy',
    fontStack: 'geometric',
    blur: 16,
    tags: ['official', 'dark', 'nature', 'green'],
    description: 'Tiefes Nadelwald-Grün mit leuchtendem Smaragdfokus. Natürlich, beruhigend und ermüdungsfrei.',
  },
  {
    id: 'sunset',
    name: 'Ocrom Horizon Ember',
    author: 'Ocrom',
    source: 'official',
    version: '1.0.3',
    theme: 'dark',
    accent: '#ff6b4a',
    accentContrast: '#ffffff',
    darkBackground: '#141118',
    darkSurface: '#1e1924',
    darkText: '#f8f4fc',
    lightBackground: '#fdf6f2',
    lightSurface: '#ffffff',
    lightText: '#291823',
    radius: 14,
    density: 'roomy',
    fontStack: 'geometric',
    blur: 24,
    tags: ['official', 'dark', 'warm', 'orange'],
    description: 'Warme Kontraste mit Ember-Orange auf tiefem Obsidian. Ruhig und ausgewogen.',
  },
];

export const COMMUNITY_THEMES = [
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    author: 'Catppuccin Org',
    source: 'community',
    version: '2.1.0',
    theme: 'dark',
    accent: '#cba6f7',
    accentContrast: '#11111b',
    darkBackground: '#181825',
    darkSurface: '#1e1e2e',
    darkText: '#cdd6f4',
    lightBackground: '#eff1f5',
    lightSurface: '#e6e9ef',
    lightText: '#4c4f69',
    radius: 14,
    density: 'cosy',
    fontStack: 'humanist',
    blur: 20,
    tags: ['community', 'dark', 'pastel', 'aesthetic'],
    description: 'Das geliebte Community-Farbschema: Beruhigende Pastelltöne, sanftes Lavendel und wohlige Farbkontraste für stundenlanges Surfen.',
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    author: 'Folke & Community',
    source: 'community',
    version: '1.5.2',
    theme: 'dark',
    accent: '#7aa2f7',
    accentContrast: '#15161e',
    darkBackground: '#16161e',
    darkSurface: '#1f2335',
    darkText: '#c0caf5',
    lightBackground: '#d5d6db',
    lightSurface: '#e1e2e7',
    lightText: '#343b58',
    radius: 10,
    density: 'cosy',
    fontStack: 'geometric',
    blur: 18,
    tags: ['community', 'dark', 'neon', 'cyberpunk', 'tokyo'],
    description: 'Ein beliebtes dunkles Thema, das die Lichter der Tokioter Innenstadt bei Nacht feiert. Klares Blau, feines Slate und Neon-Akzente.',
  },
  {
    id: 'dracula',
    name: 'Dracula Pro',
    author: 'Zeno Rocha & Community',
    source: 'community',
    version: '3.0.1',
    theme: 'dark',
    accent: '#bd93f9',
    accentContrast: '#282a36',
    darkBackground: '#21222c',
    darkSurface: '#282a36',
    darkText: '#f8f8f2',
    lightBackground: '#f8f8f2',
    lightSurface: '#ffffff',
    lightText: '#282a36',
    radius: 8,
    density: 'compact',
    fontStack: 'mono',
    blur: 14,
    tags: ['community', 'dark', 'gothic', 'purple'],
    description: 'Das berühmte Theme für Entwickler und Kreative: Gotisches Vampir-Violett mit pinken und türkisen Glanzlichtern.',
  },
  {
    id: 'gruvbox-dark',
    name: 'Gruvbox Warm Dark',
    author: 'Pavel Pertsev & Community',
    source: 'community',
    version: '2.0.0',
    theme: 'dark',
    accent: '#fe8019',
    accentContrast: '#1d2021',
    darkBackground: '#1d2021',
    darkSurface: '#282828',
    darkText: '#ebdbb2',
    lightBackground: '#fbf1c7',
    lightSurface: '#ebdbb2',
    lightText: '#282828',
    radius: 6,
    density: 'cosy',
    fontStack: 'humanist',
    blur: 10,
    tags: ['community', 'dark', 'retro', 'warm', 'vintage'],
    description: 'Retro-Ästhetik mit erdigen Vintage-Tönen, sanftem Bernstein-Orange und gemütlicher Pergament-Wärme.',
  },
  {
    id: 'rose-pine',
    name: 'Rosé Pine Dawn',
    author: 'Rosé Pine Community',
    source: 'community',
    version: '1.4.0',
    theme: 'light',
    accent: '#eb6f92',
    accentContrast: '#faf4ed',
    darkBackground: '#191724',
    darkSurface: '#1f1d2e',
    darkText: '#e0def4',
    lightBackground: '#faf4ed',
    lightSurface: '#fffaf3',
    lightText: '#575279',
    radius: 16,
    density: 'roomy',
    fontStack: 'humanist',
    blur: 22,
    tags: ['community', 'light', 'aesthetic', 'rose', 'minimal'],
    description: 'Sanfte Eleganz mit zartem Rosé, Kiefernholz-Untertönen und verträumter Atmosphäre. Eines der beliebtesten hellen Themes.',
  },
  {
    id: 'cyberpunk-2077',
    name: 'Cyberpunk 2077 Neon',
    author: 'NightCity Modders',
    source: 'community',
    version: '1.2.0',
    theme: 'dark',
    accent: '#fee801',
    accentContrast: '#0a0a10',
    darkBackground: '#090a12',
    darkSurface: '#131524',
    darkText: '#00ffff',
    lightBackground: '#090a12',
    lightSurface: '#131524',
    lightText: '#fee801',
    radius: 2,
    density: 'compact',
    fontStack: 'mono',
    blur: 8,
    tags: ['community', 'dark', 'neon', 'cyberpunk', 'futuristic'],
    description: 'Explosives Neon-Gelb und Laser-Cyan auf chromatischem Nachtschwarz. Für Fans von Hi-Tech und futuristischen UIs.',
  },
  {
    id: 'solarized-horizon',
    name: 'Solarized Horizon',
    author: 'Ethan & Community',
    source: 'community',
    version: '1.1.0',
    theme: 'dark',
    accent: '#2aa198',
    accentContrast: '#002b36',
    darkBackground: '#00212b',
    darkSurface: '#002b36',
    darkText: '#93a1a1',
    lightBackground: '#fdf6e3',
    lightSurface: '#eee8d5',
    lightText: '#586e75',
    radius: 8,
    density: 'cosy',
    fontStack: 'geometric',
    blur: 12,
    tags: ['community', 'dark', 'scientific', 'contrast'],
    description: 'Wissenschaftlich abgestimmte Farbkontraste für langes ermüdungsfreies Arbeiten. Solar-Cyan auf samtigem Petrol.',
  },
  {
    id: 'bauhaus-minimal',
    name: 'Bauhaus 1919',
    author: 'Walter G. Studio',
    source: 'community',
    version: '1.0.0',
    theme: 'light',
    accent: '#d92727',
    accentContrast: '#ffffff',
    darkBackground: '#1a1a1a',
    darkSurface: '#242424',
    darkText: '#f5f5f5',
    lightBackground: '#f4f3ef',
    lightSurface: '#ffffff',
    lightText: '#181818',
    radius: 0,
    density: 'compact',
    fontStack: 'geometric',
    blur: 0,
    tags: ['community', 'light', 'bauhaus', 'art', 'minimal'],
    description: 'Hommage an die klassische Moderne: Konsequenter Minimalismus, scharfe geometrische Kanten und kräftiges Bauhaus-Rot.',
  },
];

// Only packages shipped with Horizon are listed here. Community packages come
// from the moderated Ocrom API and retain their actual account attribution.
export const OFFICIAL_EXTENSIONS = [
  { id: 'horizonpass', name: 'Horizon Pass', author: 'Ocrom', source: 'official', version: '1.0.0', category: 'security', iconName: 'lock', bundled: true, permissions: ['storage', 'activeTab'], description: 'Local password vault.' },
  { id: 'horizonfocus', name: 'Horizon Focus', author: 'Ocrom', source: 'official', version: '1.0.0', category: 'productivity', iconName: 'eye', bundled: true, permissions: ['activeTab', 'storage'], description: 'Focused reading mode.' },
  { id: 'horizonpanel', name: 'Horizon Panel', author: 'Ocrom', source: 'official', version: '1.0.0', category: 'utilities', iconName: 'layout', bundled: true, permissions: ['activeTab', 'storage'], description: 'Compact page layout.' },
  { id: 'ocromadblock', name: 'Ocrom AdBlock', author: 'Ocrom', source: 'official', version: '1.0.0', category: 'security', iconName: 'shield', bundled: true, permissions: [], description: 'Local ad and tracker filtering.' },
];
export const COMMUNITY_EXTENSIONS = [];
export const WEEKLY_PICKS = [
  ...OFFICIAL_EXTENSIONS.map(item => ({
    id: item.id, type: 'extension', title: item.name,
    badge: { de: 'Tipp der Woche', en: 'Weekly Pick' },
    whatIsIt: { de: item.description, en: item.description },
    focusReason: { de: item.description, en: item.description },
  })),
];

export class HorizonStore {
  constructor() {
    this.userDataExtensions = join(app.getPath('userData'), 'extensions');
  }

  ensureDir() {
    try {
      if (!existsSync(this.userDataExtensions)) {
        mkdirSync(this.userDataExtensions, { recursive: true });
      }
    } catch (e) {
      console.warn('[HorizonStore] Could not create extensions dir', e);
    }
  }

  getWeeklyPick() {
    const epochWeeks = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
    const pick = WEEKLY_PICKS[Math.abs(epochWeeks) % WEEKLY_PICKS.length];
    return pick;
  }

  catalog() {
    const installedExts = extensions.list();
    const installedExtIds = new Set(installedExts.map((e) => e.id));
    const liveExtIds = new Set(installedExts.filter((e) => e.enabled).map((e) => e.id));
    const activeThemeId = settings.value('store.activeThemeId') || 'neocrom';
    const userCustomThemes = settings.value('store.installedThemes') || [];
    const extensionConfigs = settings.value('store.extensionConfigs') || {};

    const allThemes = [
      ...OFFICIAL_THEMES,
      ...COMMUNITY_THEMES,
      ...userCustomThemes,
    ].map((theme) => ({
      ...theme,
      active: theme.id === activeThemeId,
      installed: true,
    }));

    const allExtensions = [
      ...OFFICIAL_EXTENSIONS,
      ...COMMUNITY_EXTENSIONS,
    ].map((ext) => {
      const isInstalled = installedExtIds.has(ext.id);
      const isEnabled = liveExtIds.has(ext.id);
      const currentConfig = extensionConfigs[ext.id] || {};
      return {
        ...ext,
        installed: isInstalled,
        enabled: isEnabled,
        config: currentConfig,
      };
    });

    const weeklyPickDef = this.getWeeklyPick();
    let weeklyPickItem = null;
    if (weeklyPickDef.type === 'extension') {
      weeklyPickItem = allExtensions.find((e) => e.id === weeklyPickDef.id);
    } else if (weeklyPickDef.type === 'theme') {
      weeklyPickItem = allThemes.find((t) => t.id === weeklyPickDef.id);
    }

    return {
      themes: allThemes,
      extensions: allExtensions,
      communityInstalled: installedExts.filter(e => /^community-[a-f0-9]{32}$/.test(e.id)).map(({ id, enabled, name, version, description }) => ({ id, enabled, name, version, description })),
      activeThemeId,
      weeklyPick: {
        ...weeklyPickDef,
        item: weeklyPickItem,
      },
      installedCount: {
        themes: allThemes.length,
        extensions: allExtensions.filter((e) => e.installed).length,
      },
    };
  }

  async installCommunityExtension(rawId, locale = 'en') {
    if (typeof rawId !== 'string' || !/^[a-f0-9]{32}$/.test(rawId)) throw new Error('Invalid extension ID');
    const id = `community-${rawId}`;
    if (extensions.list().some(item => item.id === id)) throw new Error('Extension already installed');
    const response = await fetch(`${neocromOrigin}/api/horizon/extensions/${rawId}.json`, { redirect: 'error', signal: AbortSignal.timeout(20000) });
    if (!response.ok || !response.body) throw new Error('Extension is unavailable');
    const reader = response.body.getReader();
    const chunks = []; let length = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > 32768) throw new Error('Extension package is too large');
        chunks.push(Buffer.from(value));
      }
    } finally { await reader.cancel().catch(() => {}); }
    const { manifest, source } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const allowed = new Set(['activeTab', 'storage', 'tabs', 'contextMenus', 'alarms', 'notifications']);
    if (!manifest || manifest.manifest_version !== 3 || typeof manifest.name !== 'string' || manifest.name.length < 3 || manifest.name.length > 100
      || typeof manifest.version !== 'string' || !/^\d{1,5}(\.\d{1,5}){0,3}$/.test(manifest.version)
      || typeof manifest.description !== 'string' || manifest.description.length > 132
      || !Array.isArray(manifest.permissions) || manifest.permissions.some(p => !allowed.has(p))
      || Object.keys(manifest).some(key => !['manifest_version', 'name', 'description', 'version', 'permissions', 'background'].includes(key))
      || JSON.stringify(manifest.background) !== JSON.stringify({ service_worker: 'background.js' })
      || typeof source !== 'string' || !source.trim() || source.length > 5000) throw new Error('Invalid extension package');
    const de = locale.startsWith('de');
    const confirmation = await dialog.showMessageBox({ type: 'question', title: 'Ocrom Horizon',
      message: de ? `„${manifest.name}“ installieren?` : `Install “${manifest.name}”?`,
      detail: `${manifest.description}\n\n${de ? 'Berechtigungen' : 'Permissions'}: ${manifest.permissions.join(', ') || (de ? 'Keine' : 'None')}`,
      buttons: de ? ['Installieren', 'Abbrechen'] : ['Install', 'Cancel'], defaultId: 1, cancelId: 1 });
    if (confirmation.response !== 0) return { ok: false, cancelled: true };
    this.ensureDir();
    const target = join(this.userDataExtensions, id);
    mkdirSync(target, { recursive: false });
    try {
      writeFileSync(join(target, 'manifest.json'), JSON.stringify(manifest), 'utf8');
      writeFileSync(join(target, 'background.js'), source, 'utf8');
      await extensions.install(target, { id });
      if (!extensions.isEnabled(id)) { await extensions.uninstall(id); throw new Error('Extension could not be loaded'); }
      return { ok: true, id };
    } catch (error) { rmSync(target, { recursive: true, force: true }); throw error; }
  }

  async installExtension(id, customConfig = null) {
    this.ensureDir();
    const all = [...OFFICIAL_EXTENSIONS, ...COMMUNITY_EXTENSIONS];
    const item = all.find((e) => e.id === id);
    if (!item) throw new Error('Extension not found in Horizon Store: ' + id);

    // If it's a bundled extension, enable it directly
    if (item.bundled) {
      await extensions.setEnabled(id, true);
      if (customConfig) {
        this.saveExtensionConfig(id, customConfig);
      }
      return { ok: true, id, bundled: true };
    }

    // Build the package files
    const config = customConfig || settings.value('store.extensionConfigs')?.[id] || {};
    const files = buildExtensionFiles(id, config);
    if (!files) throw new Error('Package generator missing for: ' + id);

    const targetDir = join(this.userDataExtensions, id);
    if (!existsSync(targetDir)) {
      mkdirSync(targetDir, { recursive: true });
    }

    for (const [name, content] of Object.entries(files)) {
      writeFileSync(join(targetDir, name), content, 'utf8');
    }

    // Enable unpacked if required
    settings.set('extensions.allowUnpacked', true);

    const installedId = await extensions.install(targetDir);
    if (customConfig) {
      this.saveExtensionConfig(id, customConfig);
    }
    return { ok: true, id: installedId, path: targetDir };
  }

  async uninstallExtension(id) {
    const all = [...OFFICIAL_EXTENSIONS, ...COMMUNITY_EXTENSIONS];
    const item = all.find((e) => e.id === id);

    if (item?.bundled) {
      await extensions.setEnabled(id, false);
      return { ok: true, bundled: true };
    }

    await extensions.uninstall(id);

    return { ok: true };
  }

  saveExtensionConfig(id, config) {
    const current = settings.value('store.extensionConfigs') || {};
    current[id] = { ...(current[id] || {}), ...config };
    settings.set('store.extensionConfigs', current);
    surface.send('extensions:changed');
    return { ok: true, config: current[id] };
  }

  getExtensionConfig(id) {
    const current = settings.value('store.extensionConfigs') || {};
    return current[id] || {};
  }

  applyTheme(theme) {
    if (!theme || typeof theme !== 'object') throw new Error('Invalid theme definition');

    // Merge settings directly into Ocrom Horizon appearance schema
    const patch = {};
    if (theme.theme) patch['appearance.theme'] = theme.theme;
    if (theme.accent) patch['appearance.accent'] = theme.accent;
    if (theme.accentContrast) patch['appearance.accentContrast'] = theme.accentContrast;
    if (theme.darkBackground) patch['appearance.darkBackground'] = theme.darkBackground;
    if (theme.darkSurface) patch['appearance.darkSurface'] = theme.darkSurface;
    if (theme.darkText) patch['appearance.darkText'] = theme.darkText;
    if (theme.lightBackground) patch['appearance.lightBackground'] = theme.lightBackground;
    if (theme.lightSurface) patch['appearance.lightSurface'] = theme.lightSurface;
    if (theme.lightText) patch['appearance.lightText'] = theme.lightText;
    if (typeof theme.radius === 'number') patch['appearance.radius'] = theme.radius;
    if (theme.density) patch['appearance.density'] = theme.density;
    if (theme.fontStack) patch['appearance.fontStack'] = theme.fontStack;
    if (typeof theme.blur === 'number') patch['appearance.blur'] = theme.blur;

    patch['store.activeThemeId'] = theme.id;
    settings.merge(patch);
    surface.send('settings:changed', settings.all());
    return { ok: true, id: theme.id };
  }

  installCommunityTheme(theme, apply = false) {
    if (!theme || !theme.name || !theme.id) throw new Error('Invalid community theme');
    const customThemes = settings.value('store.installedThemes') || [];
    const index = customThemes.findIndex((t) => t.id === theme.id);

    const enriched = {
      ...theme,
      source: 'community',
      version: theme.version || '1.0.0',
      author: theme.author || 'Community',
      tags: theme.tags || ['community', 'custom'],
    };

    if (index >= 0) {
      customThemes[index] = enriched;
    } else {
      customThemes.push(enriched);
    }

    settings.set('store.installedThemes', customThemes);
    if (apply) {
      this.applyTheme(enriched);
    }
    return { ok: true, theme: enriched };
  }

  uninstallCommunityTheme(id) {
    const customThemes = settings.value('store.installedThemes') || [];
    const filtered = customThemes.filter((t) => t.id !== id);
    settings.set('store.installedThemes', filtered);

    if (settings.value('store.activeThemeId') === id) {
      this.applyTheme(OFFICIAL_THEMES[0]);
    }
    return { ok: true };
  }

  async exportThemeFile(theme) {
    const result = await dialog.showSaveDialog(surface.window, {
      title: 'Horizon Store: Design exportieren',
      defaultPath: `${(theme.name || 'theme').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.horizontheme.json`,
      filters: [{ name: 'Ocrom Horizon Theme', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return { ok: false };
    writeFileSync(result.filePath, JSON.stringify(theme, null, 2), 'utf8');
    return { ok: true, path: result.filePath };
  }

  async importThemeFile() {
    const result = await dialog.showOpenDialog(surface.window, {
      title: 'Horizon Store: Community-Design importieren',
      filters: [{ name: 'Ocrom Horizon Theme (*.json)', extensions: ['json'] }],
      properties: ['openFile'],
    });
    if (result.canceled || !result.filePaths?.length) return { ok: false };
    try {
      const raw = readFileSync(result.filePaths[0], 'utf8');
      const parsed = JSON.parse(raw);
      if (!parsed.name) throw new Error('Das Design hat keinen Namen.');
      const id = parsed.id || parsed.name.toLowerCase().replace(/[^a-z0-9]+/g, '');
      const installed = this.installCommunityTheme({ ...parsed, id }, true);
      return { ok: true, theme: installed.theme };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }
}

export const horizonStore = new HorizonStore();
