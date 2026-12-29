import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDomains, shouldFilter } from '../../src/main/adblock-rules.js';

const config = () => ({ enabled: true, allowlist: [], custom: [], downloaded: [] });
const request = (url, initiator = 'https://news.example/') => ({ url, initiator, resourceType: 'script' });

test('only simple domain rules are accepted', () => {
  assert.deepEqual(parseDomains('! comment\n||Ads.Example^\n||ads.example^\n@@||safe.example^\n||bad.example/path^'), ['ads.example']);
});
test('blocks domain boundaries and respects site exceptions and navigation', () => {
  const state = config();
  assert.equal(shouldFilter(request('https://x.doubleclick.net/a'), state), true);
  assert.equal(shouldFilter(request('https://notdoubleclick.net/a'), state), false);
  state.allowlist.push('news.example');
  assert.equal(shouldFilter(request('https://doubleclick.net/a'), state), false);
  state.allowlist = [];
  assert.equal(shouldFilter({ ...request('https://doubleclick.net/'), resourceType: 'mainFrame' }, state), false);
  assert.equal(shouldFilter(request('https://doubleclick.net/', ''), state), false);
  state.enabled = false;
  assert.equal(shouldFilter(request('https://doubleclick.net/'), state), false);
});
test('updated rule arrays replace cached indexes', () => {
  const state = config();
  state.custom = ['ads.example'];
  assert.equal(shouldFilter(request('https://a.ads.example/'), state), true);
  state.custom = [];
  assert.equal(shouldFilter(request('https://a.ads.example/'), state), false);
});
