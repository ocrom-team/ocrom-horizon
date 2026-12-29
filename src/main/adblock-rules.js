// Domain rules only. Unsupported filter syntax is intentionally ignored.
export const DEFAULT_DOMAINS = [
  'doubleclick.net', 'googlesyndication.com', 'googleadservices.com',
  'adnxs.com', 'adsrvr.org', 'adform.net', 'taboola.com', 'outbrain.com',
  'scorecardresearch.com', 'quantserve.com', 'analytics.twitter.com',
];

export function hostname(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.hostname.toLowerCase().replace(/\.$/, '') : '';
  } catch { return ''; }
}

export function parseDomains(text) {
  const domains = new Set();
  for (const line of String(text).split(/\r?\n/)) {
    const match = /^\|\|([a-z0-9](?:[a-z0-9.-]*[a-z0-9])?)\^$/i.exec(line.trim());
    if (match && !match[1].includes('..') && match[1].includes('.')) domains.add(match[1].toLowerCase());
  }
  return [...domains];
}

export function matchesDomain(host, domain) {
  return Boolean(host && domain && (host === domain || host.endsWith('.' + domain)));
}

const indexes = new WeakMap();
function indexed(list) {
  let set = indexes.get(list);
  if (!set) { set = new Set(list); indexes.set(list, set); }
  return set;
}
const defaults = new Set(DEFAULT_DOMAINS);
export function shouldFilter(details, config) {
  if (!config.enabled || details.resourceType === 'mainFrame') return false;
  const target = hostname(details.url);
  const site = hostname(details.initiator || details.referrer || '');
  if (!target || !site || config.allowlist.includes(site)) return false;
  const custom = indexed(config.custom), downloaded = indexed(config.downloaded);
  for (let host = target; host; host = host.includes('.') ? host.slice(host.indexOf('.') + 1) : '') {
    if (defaults.has(host) || custom.has(host) || downloaded.has(host)) return true;
  }
  return false;
}
