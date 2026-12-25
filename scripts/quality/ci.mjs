import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { docker, findings, image, scanDependencies } from './dependencies.mjs';
import { prepare } from './prepare.mjs';
import { lint } from './check.mjs';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const write = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + '\n');

function verifyImage() {
  const label = key => execFileSync('docker',
    ['image', 'inspect', '--format', '{{index .Config.Labels "org.opencontainers.image.' + key + '"}}', image],
    { encoding: 'utf8' }).trim();
  if (label('version') !== 'v9.4.0' || label('revision') !== '8fbdead70d1409964ab3d5afa885e18ee85388bb') {
    throw new Error('Nepričakovana izdaja MegaLinterja.');
  }
}

export function outcome(code, count, detail, blocked) {
  if (![count, detail].every(n => Number.isSafeInteger(n) && n >= 0) || code !== Number(blocked)) {
    throw new Error('Neveljavno poročilo ali nepričakovana izhodna koda: ' + code);
  }
  return { state: blocked ? 'fail' : 'ok', count, detail };
}

async function analyze(tool, base, dir) {
  if (tool !== 'eslint') verifyImage();
  if (tool === 'trivy') {
    const code = scanDependencies(process.cwd(), dir);
    const rows = findings(read(join(dir, 'trivy.json')));
    const blocking = rows.filter(r => ['HIGH', 'CRITICAL'].includes(r.severity)).length;
    return outcome(code, rows.length, blocking, blocking > 0);
  }

  const { target, files } = prepare(process.cwd(), base);
  write(join(dir, 'files.json'), files);
  if (!files.length) return { state: 'skip', count: 0, detail: 0 };
  if (tool === 'eslint') {
    const results = await lint(files, target);
    write(join(dir, 'eslint.json'), results);
    if (results.length !== files.length || results.some(r => r.fatalErrorCount || r.messages.some(m => !m.ruleId))) {
      throw new Error('ESLint ni uspešno pregledal vseh datotek.');
    }
    const errors = results.reduce((n, r) => n + r.errorCount, 0);
    const shortcuts = results.flatMap(r => r.messages).filter(m => m.ruleId === 'getad/shortcuts').length;
    return outcome(Number(errors > 0), errors, shortcuts, errors > 0);
  }
  const output = ['-v', dir + ':/out'];
  if (tool === 'semgrep') {
    const code = docker(target, [...output, '-e', 'ENABLE_LINTERS=REPOSITORY_SEMGREP',
      '-e', 'REPOSITORY_SEMGREP_ARGUMENTS=--metrics=off --strict --json-output=/out/semgrep.json']);
    const report = read(join(dir, 'semgrep.json'));
    const scanned = new Set(report.paths.scanned.map(path => path.replace(/^(\/tmp\/lint\/|\.\/)/, '')));
    if (report.errors.length || files.some(file => !scanned.has(file))) {
      throw new Error('Semgrep ni uspešno pregledal vseh datotek.');
    }
    return outcome(code, report.results.length, scanned.size, report.results.length > 0);
  }
  // MegaLinter removes the JSCPD report on success. Preserve the same detector's JSON separately.
  const direct = docker(target, [...output, '-w', '/tmp/lint', '--entrypoint', 'jscpd'],
    ['-c', '.jscpd.json', '--output', '/out', '.']);
  const code = docker(target, ['-e', 'ENABLE_LINTERS=COPYPASTE_JSCPD']);
  const { clones, percentage } = read(join(dir, 'jscpd-report.json')).statistics.total;
  if (direct !== code || !Number.isFinite(percentage)) throw new Error('Neskladna rezultata JSCPD.');
  return outcome(code, clones, Math.round(percentage * 100), percentage > 5);
}

export async function runCheck(tool, base, folder) {
  if (!['eslint', 'jscpd', 'semgrep', 'trivy'].includes(tool) || !base) throw new Error('Neveljaven zagon.');
  const dir = resolve(folder);
  mkdirSync(dir, { recursive: true });
  let result;
  try {
    result = await analyze(tool, base, dir);
  } catch (error) {
    console.error(error);
    result = { state: 'error', count: 0, detail: 0 };
  }
  write(join(dir, 'result.json'), result);
  const value = [result.state, result.count, result.detail].join('-');
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'result=' + value + '\n');
  console.log(tool, value);
  return ['ok', 'skip'].includes(result.state) ? 0 : 1;
}

if (import.meta.main) process.exitCode = await runCheck(...process.argv.slice(2));
