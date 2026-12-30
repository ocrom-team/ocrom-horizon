import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const version = require('../package.json').version;
const sync = require('../website/api/sync.js');
const cutover = JSON.parse(readFileSync(new URL('../website/cutover/vercel.json', import.meta.url), 'utf8'));

test('cutover redirects remain temporary and point to Ocrom', () => {
  const routes = new Map(cutover.redirects.map(route => [route.source, route]));
  for (const [source, destination] of [
    ['/', 'https://ocrom.net/horizon'],
    ['/account', 'https://ocrom.net/#account'],
    ['/docs/user-guide', 'https://ocrom.net/horizon/guide'],
  ]) {
    assert.equal(routes.get(source)?.destination, destination);
    assert.equal(routes.get(source)?.permanent, false);
  }
  for (const route of routes.values()) assert.equal(new URL(route.destination).origin, 'https://ocrom.net');
});

async function request(req) {
  let status, payload;
  const res = {
    setHeader() {},
    status(code) { status = code; return this; },
    json(value) { payload = value; return this; },
    end() { return this; },
  };
  await sync({ headers: {}, ...req }, res);
  return { status, payload };
}

test('legacy sync reports the current version and rejects anonymous sync', async () => {
  const health = await request({ method: 'GET' });
  assert.equal(health.status, 200);
  assert.equal(health.payload.version, version);
  const anonymous = await request({ method: 'POST', body: { action: 'sync' } });
  assert.equal(anonymous.status, 401);
});
