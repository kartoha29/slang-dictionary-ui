import assert from 'node:assert/strict';
import test from 'node:test';
import { ADDRESS_KEY, createApi, normalizeAddress, saveAddress } from '../src/api.js';

test('normalizes localhost and https', () => {
  assert.equal(normalizeAddress(' localhost:8000 '), 'http://localhost:8000');
  assert.equal(normalizeAddress('https://example.org/'), 'https://example.org');
});

test('rejects empty addresses, paths and unsupported schemes', () => {
  for (const address of ['', 'http://localhost:8000/entries', 'ftp://example.org']) {
    assert.throws(() => normalizeAddress(address));
  }
});

test('saves normalized address to storage', () => {
  const data = new Map();
  saveAddress({ setItem: (key, value) => data.set(key, value) }, '127.0.0.1:8000');
  assert.equal(data.get(ADDRESS_KEY), 'http://127.0.0.1:8000');
});

test('loads the list and encodes a search term', async () => {
  const calls = [];
  const api = createApi('localhost:8000', async url => {
    calls.push(url);
    return Response.json({ term: 'no cap' });
  });
  await api.list();
  assert.deepEqual(await api.find(' no cap '), { term: 'no cap' });
  assert.deepEqual(calls, ['http://localhost:8000/entries', 'http://localhost:8000/entries/no%20cap']);
});

test('sends a new entry as JSON', async () => {
  const entry = { term: 'imo', meaning: 'in my opinion', translation: 'по-моему', example: 'imo this is great' };
  const api = createApi('localhost:8000', async (url, options) => {
    assert.equal(url, 'http://localhost:8000/entries');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(options.body), entry);
    return Response.json(entry, { status: 201 });
  });
  assert.deepEqual(await api.add(entry), entry);
});

test('explains missing and duplicate entries', async () => {
  const api = status => createApi('localhost:8000', async () => Response.json({}, { status }));
  await assert.rejects(api(404).find('missing'), /нет в словаре/);
  await assert.rejects(api(409).add({ term: 'ngl' }), /уже есть/);
  await assert.rejects(api(400).add({}), /Проверь/);
});

test('explains connection failures', async () => {
  const api = createApi('localhost:8000', async () => { throw new TypeError('network'); });
  await assert.rejects(api.list(), /Не удалось подключиться/);
});
