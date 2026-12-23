import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connection, localOrigin } from './environment.js';

const url = `postgresql://getad_e2e:${'a'.repeat(64)}@127.0.0.1:5433/getad_e2e_test`;
const env = { NODE_ENV: 'test', E2E_DB_PORT: '5433', DATABASE_URL: url, E2E_DATABASE_URL: url };

test('accepts the dedicated local connection', () => assert.equal(connection(env), url));
test('rejects missing or inconsistent settings', () => {
  for (const changes of [{ NODE_ENV: 'production' }, { DATABASE_URL: '' }, { E2E_DB_PORT: '5434' }]) {
    assert.throws(() => connection({ ...env, ...changes }));
  }
});
test('rejects other hosts, users, databases, protocols and parameters', () => {
  for (const value of [undefined, url.replace('127.0.0.1', 'remote.invalid'),
    url.replace('getad_e2e:', 'other:'), url.slice(0, -5), url.replace('postgresql', 'http'),
    url + '?host=remote.invalid', url + '#fragment']) {
    assert.throws(() => connection({ ...env, DATABASE_URL: value, E2E_DATABASE_URL: value }));
  }
});
test('only constructs loopback origins', () => {
  assert.equal(localOrigin(5173), 'http://127.0.0.1:5173');
  for (const port of [0, 65536, '3000@remote.invalid']) assert.throws(() => localOrigin(port));
});
