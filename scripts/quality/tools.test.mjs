import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { test } from 'node:test';

const sandbox = () => mkdtempSync(join(tmpdir(), 'getad-tools-'));
const settings = readFileSync('.mega-linter.yml', 'utf8');
const rulesets = settings.split('REPOSITORY_SEMGREP_RULESETS:')[1].split('\n')
  .filter(line => line.startsWith('  - ')).map(line => line.slice(4));
const local = '.semgrep/getad.yml';
const sample = {
  'p/javascript': ['const input = new URLSearchParams(location.search).get("q"); eval(input);', 'detect-eval-with-expression'],
  'p/react': ['function View(input) { return <div dangerouslySetInnerHTML={{__html: input}} />; }', 'react-dangerouslysetinnerhtml'],
  'p/expressjs': ['app.get("/", (req,res) => { res.sendFile(req.query.path); });', 'express-res-sendfile'],
  'p/nodejs': ['const options = { rejectUnauthorized: false };', 'bypass-tls-verification'],
  [local]: ['throw new Error("Not implemented");', 'getad-unfinished'],
};
assert.deepEqual(rulesets, Object.keys(sample));
for (const [pack, [bad, id]] of Object.entries(sample)) {
  test(pack, () => {
    const cwd = sandbox();
    writeFileSync(join(cwd, 'ok.jsx'), 'export const view = <div>{name}</div>;');
    writeFileSync(join(cwd, 'bad.jsx'), bad);
    if (pack === local) {
      writeFileSync(join(cwd, 'raw.js'), 'db.$queryRawUnsafe(query); db.$executeRawUnsafe(query);');
    }
    const scan = spawnSync('semgrep', ['scan', '--strict', '--metrics=off', '--error', '--json',
      '--config', pack === local ? resolve(pack) : pack, '.'],
    { cwd, encoding: 'utf8', env: { ...process.env, PYTHONUTF8: '1', SEMGREP_ENABLE_VERSION_CHECK: '0' } });
    assert.equal(scan.status, 1, scan.stderr || String(scan.error));
    const result = JSON.parse(scan.stdout);
    assert.deepEqual(result.errors, []);
    assert.ok(result.paths.scanned.some(file => file.endsWith('ok.jsx')));
    assert.ok(result.results.every(r => !r.path.endsWith('ok.jsx')));
    assert.ok(result.results.some(r => r.check_id.endsWith(id)), JSON.stringify(result.results.map(r => r.check_id)));
    if (pack === local) assert.equal(result.results.filter(r => r.check_id.endsWith('getad-prisma-unsafe-raw')).length, 2);
  });
}

test('JSCPD', () => {
  const cwd = sandbox();
  const file = join(cwd, 'a.js');
  const content = Array.from({ length: 20 }, (_, i) => 'const value' + i + ' = read(' + i + ');').join('\n');
  writeFileSync(file, content);
  let lineAdjustment = 0;
  for (const percentage of [0, 5, 5.01]) {
    if (percentage) {
      writeFileSync(join(cwd, 'b.js'), content);
      // 19 duplicated lines out of 380 or 379.
      const length = (percentage === 5 ? 340 : 339) + lineAdjustment;
      writeFileSync(join(cwd, 'c.js'), Array.from({ length }, (_, i) =>
        'export const different' + i + ' = ' + i + ';').join('\n'));
    }
    const command = process.env.JSCPD_ENTRY ? [process.execPath, process.env.JSCPD_ENTRY] : ['jscpd'];
    const result = spawnSync(command[0], [...command.slice(1), '-c', resolve('.jscpd.json'), '.'],
      { cwd, encoding: 'utf8' });
    assert.equal(result.status, percentage > 5 ? 1 : 0, result.stderr || String(result.error));
    const report = JSON.parse(readFileSync(join(cwd, 'report/jscpd-report.json')));
    // JSCPD 4.0.8 omits the last line per file, 4.3.0 counts it.
    if (!percentage) lineAdjustment = 3 * (20 - report.statistics.total.lines);
    else assert.equal(report.statistics.total.lines, percentage === 5 ? 380 : 379);
    assert.equal(report.statistics.total.percentage, percentage);
  }
});
