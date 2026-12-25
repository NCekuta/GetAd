import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, chmodSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

// ghcr.io/cfgaudit/cfgaudit:1.24.0
const image = 'ghcr.io/cfgaudit/cfgaudit@sha256:b5f7d1888c9b66c9b153c3345d02f2ccc35403635d501ac8afa3d6be97a6dd0b';
const paths = ['AGENTS.md', '.agents/skills/', '.codex/config.toml', '.codex/hooks.json',
  '.codex/hooks/', '.codex/rules/'];

function stage(root) {
  const git = (...args) => execFileSync('git', args);
  const entries = git('ls-files', '-sz', '--', ...paths).toString().split('\0').filter(Boolean);
  for (const entry of entries) {
    const match = /^100(?:644|755) ([a-f0-9]+) 0\t(.+)$/.exec(entry);
    if (!match || /(^|\/)\.env|\\/i.test(match[2])) throw new Error('Nedovoljena datoteka v izboru.');
    const file = join(root, match[2]);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, git('cat-file', 'blob', match[1]), { flag: 'wx' });
  }
  return entries.length;
}

const temp = process.env.RUNNER_TEMP || tmpdir();
const dir = mkdtempSync(join(temp, 'agent-input-'));
const report = join(temp, 'agent-report.json');
writeFileSync(report, JSON.stringify({ status: 'error' }));
const files = stage(dir);
chmodSync(dir, 0o755);
const scan = spawnSync('docker', ['run', '--rm', '--network=none', '--read-only',
  '--cap-drop=ALL', '--security-opt=no-new-privileges', '-v', dir + ':/work:ro',
  '-w', '/work', image, '--format', 'json', '.'], { encoding: 'utf8' });
if (scan.error || ![0, 1].includes(scan.status)) throw new Error('Zagon cfgaudit ni uspel.');
const counts = { error: 0, warn: 0, info: 0 };
const findings = JSON.parse(scan.stdout).map(({ RuleID, Severity, File, Line }) => {
  if (!Object.hasOwn(counts, Severity) || !/^CFG\d+$/.test(RuleID)) throw new Error('Neveljaven rezultat.');
  counts[Severity]++;
  return { RuleID, Severity, File, Line };
});
if (scan.status !== Number(counts.error > 0)) throw new Error('Nepričakovana izhodna koda.');
writeFileSync(report, JSON.stringify({ files, counts, findings }, null, 2));
console.log(report, counts);
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, 'counts=' + Object.values(counts).join('-') + '\n');
}
process.exitCode = scan.status;

