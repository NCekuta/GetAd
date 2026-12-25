import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import { projectLint } from './check.mjs';
import { selectFiles } from './prepare.mjs';

const temp = mkdtempSync(join(tmpdir(), 'getad-rules-'));
const branch = n => 'export function foo(x){' + 'if(x) x--;'.repeat(n) + 'return x;}';
const examples = [
  ['no-undef', 'missing();'],
  ['no-unused-vars', 'const unused = 1;'],
  ['no-unused-vars', 'const Unused = 1;'],
  ['no-constant-condition', 'if (true) { use(); }'],
  ['no-constant-binary-expression', 'const x = {} ?? 2;'],
  ['no-dupe-else-if', 'if (a) f(); else if (a) g();'],
  ['no-dupe-keys', 'const obj = {a:1, a:2};'],
  ['no-fallthrough', 'switch(a){case 1: f(); case 2:g();}'],
  ['no-debugger', 'debugger;'],
  ['no-self-assign', 'let x = 0; x = x;'],
  ['no-unreachable', 'export function f(){return 0; return 1;}'],
  ['no-unreachable-loop', 'while (Date.now()) { break; }'],
  ['no-empty', 'try { foo(); } catch {}'],
  ['no-useless-catch', 'try { foo(); } catch(e) { throw e; }'],
  ['no-unsafe-finally', 'export function f(){try{return 1;}finally{return 2;}}'],
  ['no-throw-literal', 'throw 42;'],
  ['prefer-promise-reject-errors', 'Promise.reject(42);'],
  ['no-async-promise-executor', 'new Promise(async () => {});'],
  ['no-promise-executor-return', 'new Promise(r => r(1));'],
  ['complexity', branch(15)],
  ...['try { foo(); } catch { /* ignore */ }', 'test.skip()', 'it.skip()',
    'describe.skip()', 'test.describe.skip()', 'test.only()', 'it.only()', 'describe.only()',
    'test.describe.only()', 'test["only"]()', 'fit()', 'xit()', 'test.skipIf(true)()',
    'test.todo()', 'it.todo()', 'throw new Error("Not implemented")',
    'throw new Error("TODO")', 'function pending() {}', 'const pending = () => {};',
    '// TODO implement', 'test.fixme()'
  ].map(code => ['getad/shortcuts', code]),
];

for (const app of ['frontend', 'backend', 'e2e']) {
  test(app + ' – pravila in meja kompleksnosti', async () => {
    const engine = projectLint(app, temp);
    mkdirSync(join(temp, app), { recursive: true });
    const file = join(temp, app, app === 'frontend' ? 'sample.jsx' : 'sample.js');
    const lint = async code => {
      writeFileSync(file, code);
      const [result] = await engine.lintFiles([file]);
      return result.messages.filter(message => message.severity === 2);
    };
    assert.deepEqual(await lint(branch(14)), []);
    assert.deepEqual(await lint('export function read(fn){try{return fn();}catch{return null;}}'), []);
    if (app === 'frontend') {
      assert.deepEqual(await lint('export function Page(){return <div/>;}'), []);
      const messages = await lint('export function Page(x){ if (x) useState(); return <div/>; }');
      assert.ok(messages.some(m => m.ruleId === 'react-hooks/rules-of-hooks'));
    }
    for (const [id, code] of examples) {
      assert.ok((await lint(code)).some(m => m.ruleId === id), id + ' ' + code);
    }
  });
}

test('izolacija povezav', async () => {
  const engine = projectLint('backend');
  for (const name of ['questSearch', 'submissionFeedback']) {
    const filePath = 'backend/tests/' + name + '.integration.test.js';
    const code = readFileSync(filePath, 'utf8');
    assert.match(code, /\.skipIf\(!databaseUrl\)/);
    for (const changed of [false, true]) {
      const [result] = await engine.lintText(changed ? code.replace('!databaseUrl', 'true') : code, { filePath });
      assert.equal(result.messages.some(m => m.ruleId === 'getad/shortcuts'), changed);
    }
  }
});

test('Git – nove, preimenovane, spremenjene in izbrisane datoteke', () => {
  const root = mkdtempSync(join(tmpdir(), 'getad-diff-'));
  const env = { ...process.env, GIT_DIR: resolve('.git'), GIT_WORK_TREE: root,
    GIT_INDEX_FILE: join(root, 'index') };
  const git = (...args) => execFileSync('git', args, { cwd: root, env });
  git('read-tree', 'HEAD');
  mkdirSync(join(root, 'frontend'));
  copyFileSync('frontend/src/api.js', join(root, 'frontend/novo ime.js'));
  const blob = git('rev-parse', 'HEAD:frontend/src/api.js').toString().trim();
  git('update-index', '--add', '--cacheinfo', '100644', blob, 'frontend/novo ime.js');
  writeFileSync(join(root, 'frontend/vite.config.js'), 'export default {};');
  writeFileSync(join(root, 'frontend/new.jsx'), 'export default 1;');
  for (const folder of ['node_modules', 'dist', 'build', 'coverage', 'generated', '.prisma',
    'playwright-report', 'test-results', 'blob-report', 'megalinter-reports', 'backend-build']) {
    mkdirSync(join(root, 'frontend', folder));
    writeFileSync(join(root, 'frontend', folder, 'report.js'), '');
  }
  writeFileSync(join(root, 'frontend/example.generated.js'), '');
  assert.deepEqual(selectFiles(root, 'HEAD', env).sort(),
    ['frontend/new.jsx', 'frontend/novo ime.js', 'frontend/vite.config.js']);
});
