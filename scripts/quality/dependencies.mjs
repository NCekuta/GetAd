import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// ghcr.io/oxsecurity/megalinter:v9.4.0, linux/amd64
export const image = 'ghcr.io/oxsecurity/megalinter@sha256:ed944524cb36342a3693f5297ab92aef7188beff0a20a396fe9e90b4dcbbacfb';
const apps = ['frontend', 'backend'];

export function docker(target, options, args = []) {
  const result = spawnSync('docker', ['run', '--rm', '-v', target + ':/tmp/lint', ...options, image, ...args],
    { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status === null) throw new Error('Zagon Dockerja je bil prekinjen.');
  return result.status;
}

export function findings(report) {
  return apps.flatMap(app => {
    const result = report.Results.find(r => r.Target === app + '/package-lock.json' && r.Type === 'npm');
    if (!result?.Packages?.length) throw new Error('Manjka pregled odvisnosti: ' + app);
    console.log(app, result.Packages.length, 'paketov');
    return (result.Vulnerabilities ?? []).map(v => ({
      app, id: v.VulnerabilityID, package: v.PkgName, version: v.InstalledVersion,
      severity: v.Severity, fixed: v.FixedVersion ?? '—',
    }));
  });
}

export function scanDependencies(root = process.cwd(), reportDir) {
  const target = mkdtempSync(join(tmpdir(), 'getad-deps-'));
  for (const app of apps) {
    mkdirSync(join(target, app));
    for (const name of ['package.json', 'package-lock.json']) {
      const source = join(realpathSync(root), app, name);
      if (realpathSync(source) !== source) throw new Error('Nedovoljena povezava: ' + source);
      copyFileSync(source, join(target, app, name));
    }
  }
  copyFileSync('.mega-linter.yml', join(target, '.mega-linter.yml'));
  // Trivy checks freshness on every run. Only mount the dedicated cache.
  const cache = join(realpathSync(tmpdir()), 'getad-trivy-004');
  mkdirSync(cache, { recursive: true, mode: 0o700 });
  if (realpathSync(cache) !== cache) throw new Error('Nedovoljena povezava predpomnilnika.');
  const mount = ['-v', cache + ':/cache'];
  const output = join(reportDir ?? target, 'trivy.json');
  console.log('Celotno poročilo:', output);
  const status = docker(target, [...mount, '-v', (reportDir ?? target) + ':/out', '--entrypoint', 'trivy'], [
    'fs', '--scanners', 'vuln', '--cache-dir', '/cache', '--no-progress', '--include-dev-deps',
    '--list-all-pkgs', '--format', 'json', '--output', '/out/trivy.json', '/tmp/lint',
  ]);
  if (status !== 0) throw new Error('Pregled Trivy ni uspel.');
  const rows = findings(JSON.parse(readFileSync(output, 'utf8')));
  console.table(rows);
  const gate = docker(target, [...mount, '-e', 'ENABLE_LINTERS=REPOSITORY_TRIVY']);
  const expected = Number(rows.some(row => ['HIGH', 'CRITICAL'].includes(row.severity)));
  if (gate !== expected) throw new Error('Rezultat MegaLinterja se razlikuje od poročila Trivy.');
  return gate;
}

if (import.meta.main) process.exitCode = scanDependencies();
