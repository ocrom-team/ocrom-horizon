import electron from 'electron';
const app = typeof electron === 'object' && electron !== null ? electron.app : null;
import { join } from 'node:path';
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { hostname, parseDomains, shouldFilter } from './adblock-rules.js';

const sources = ['https://easylist.to/easylist/easylist.txt', 'https://easylist.to/easylist/easyprivacy.txt'];
let config;
let updating;
let count = 0;
const file = () => join(app.getPath('userData'), 'ocrom-adblock.json');
function load() {
  if (config) return config;
  let saved = {};
  try { saved = JSON.parse(readFileSync(file(), 'utf8')) || {}; } catch {}
  const domains = value => Array.isArray(value) ? value.filter(v => typeof v === 'string' && /^[a-z0-9.-]+$/.test(v)).slice(0, 100000) : [];
  config = { initialized: saved.initialized === true, enabled: saved.enabled !== false, autoUpdate: saved.autoUpdate === true,
    allowlist: domains(saved.allowlist), custom: domains(saved.custom), downloaded: domains(saved.downloaded),
    updated: Number(saved.updated) || 0 };
  return config;
}
function save() {
  const path = file();
  writeFileSync(path + '.tmp', JSON.stringify(load()), { mode: 0o600 });
  renameSync(path + '.tmp', path);
}
export function initializeAdblock() {
  const state = load();
  if (state.initialized) return false;
  state.initialized = true;
  save();
  return true;
}
export function filterAdRequest(details) {
  const state = load();
  const blocked = shouldFilter(details, state);
  if (blocked) count++;
  if (state.autoUpdate && Date.now() - state.updated > 7 * 86400000 && !updating) {
    // Retry at most once per hour after a failed update.
    if (Date.now() - lastAttempt > 3600000) updateLists().catch(() => {});
  }
  return blocked;
}
let lastAttempt = 0;
export function adblockStatus(url) {
  const state = load();
  const site = hostname(url);
  return { site, enabled: state.enabled, allowed: state.allowlist.includes(site), count,
    autoUpdate: state.autoUpdate, custom: state.custom.map(d => '||' + d + '^').join('\n'), updated: state.updated };
}
export function configureAdblock(url, action, value) {
  const state = load();
  const site = hostname(url);
  if (action === 'site' && site) {
    state.allowlist = state.allowlist.filter(s => s !== site);
    if (value === true) state.allowlist.push(site);
  } else if (action === 'enabled') state.enabled = value === true;
  else if (action === 'autoUpdate') state.autoUpdate = value === true;
  else if (action === 'custom' && typeof value === 'string' && value.length <= 20000) state.custom = parseDomains(value);
  else throw new Error('Invalid setting');
  save();
  return adblockStatus(url);
}
export function updateLists() {
  if (updating) return updating;
  lastAttempt = Date.now();
  updating = (async () => {
    const lists = await Promise.all(sources.map(async url => {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000), redirect: 'error' });
      if (!response.ok || !response.body) throw new Error('Filter list unavailable');
      const reader = response.body.getReader();
      const chunks = [];
      let size = 0;
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          size += value.length;
          if (size > 8 * 1024 * 1024) throw new Error('Filter list too large');
          chunks.push(Buffer.from(value));
        }
      } finally { await reader.cancel().catch(() => {}); }
      return parseDomains(Buffer.concat(chunks).toString('utf8'));
    }));
    const domains = [...new Set(lists.flat())];
    if (!domains.length || domains.length > 100000) throw new Error('Invalid filter lists');
    load().downloaded = domains;
    load().updated = Date.now();
    save();
  })().finally(() => { updating = null; });
  return updating;
}
