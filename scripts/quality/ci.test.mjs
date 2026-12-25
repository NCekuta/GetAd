import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { outcome } from './ci.mjs';

const root = mkdtempSync(join(tmpdir(), 'getad-ci-tests-'));
const env = { ...process.env, GIT_DIR: resolve('.git'), GIT_WORK_TREE: root, GIT_INDEX_FILE: join(root, 'index') };
for (const dir of ['frontend', 'backend', '.semgrep']) mkdirSync(join(root, dir));
for (const path of ['.jscpd.json', '.mega-linter.yml', '.semgrepignore', '.semgrep/getad.yml']) {
  copyFileSync(path, join(root, path));
}

function run(tool, name, state, options = {}) {
  const dir = join(root, 'reports', name);
  mkdirSync(dir, { recursive: true });
  const output = join(dir, 'outputs');
  const result = spawnSync(process.execPath, [resolve('scripts/quality/ci.mjs'), tool, '--all', dir], {
    cwd: root, env: { ...env, GITHUB_OUTPUT: output, ...options }, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
  });
  writeFileSync(join(dir, 'tool.log'), result.stdout + result.stderr);
  const summary = JSON.parse(readFileSync(join(dir, 'result.json')));
  assert.equal(summary.state, state, join(dir, 'tool.log'));
  assert.equal(result.status, ['ok', 'skip'].includes(state) ? 0 : 1);
  assert.equal(readFileSync(output, 'utf8').trim(), 'result=' + [state, summary.count, summary.detail].join('-'));
  return summary;
}

test('Napake procesov in neveljavna števila ne pomenijo uspeha', () => {
  for (const code of [1, 2, null, 125]) assert.throws(() => outcome(code, 0, 0, false));
  assert.throws(() => outcome(0, NaN, 0, false));
  assert.throws(() => outcome(0, 1, 1, true));
  assert.equal(outcome(0, 1, 500, false).state, 'ok');
  assert.equal(outcome(1, 1, 501, true).state, 'fail');
});

test('Prazna sprememba, pravilna koda, agentska bližnjica in napaka orodja', () => {
  run('eslint', 'empty', 'skip');
  const source = join(root, 'frontend', 'page.jsx');
  writeFileSync(source, 'export function Page() { return <div />; }');
  run('eslint', 'valid', 'ok');
  writeFileSync(source, 'test.only("example", () => {});');
  assert.equal(run('eslint', 'shortcut', 'fail').detail, 1);
  run('semgrep', 'no-docker', 'error', { PATH: '' });
});

test('MegaLinter zavrne podvajanje, lokalno pravilo in ranljivo razvojno odvisnost', () => {
  const duplicate = Array.from({ length: 30 }, (_, i) => 'const value' + i + ' = read(' + i + ');').join('\n');
  for (const file of ['a', 'b']) writeFileSync(join(root, 'backend', file + '.js'), duplicate);
  writeFileSync(join(root, 'backend/check.js'), 'db.$queryRawUnsafe(input);');
  for (const app of ['frontend', 'backend']) {
    const manifest = { name: app, version: '1.0.0', devDependencies: { effect: '3.21.0' } };
    const packages = { '': manifest, 'node_modules/effect': { version: '3.21.0', dev: true } };
    writeFileSync(join(root, app, 'package.json'), JSON.stringify(manifest));
    writeFileSync(join(root, app, 'package-lock.json'), JSON.stringify({ ...manifest, lockfileVersion: 3, packages }));
  }
  assert.ok(run('jscpd', 'duplicates', 'fail').detail > 500);
  assert.ok(run('semgrep', 'unsafe', 'fail').count > 0);
  assert.ok(run('trivy', 'vulnerable', 'fail').detail >= 2);
});
