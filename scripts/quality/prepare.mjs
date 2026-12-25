import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const excluded = new Set([
  'node_modules', 'dist', 'build', 'backend-build', 'coverage', 'generated',
  '.prisma', 'playwright-report', 'test-results', 'blob-report', 'megalinter-reports',
]);

export function selectFiles(root, base, env = process.env) {
  const git = (...args) => execFileSync('git', args, { cwd: root, env, encoding: 'utf8' });
  const tracked = () => git('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0');
  let files;
  if (base === '--all') {
    files = tracked();
  } else {
    const ref = git('rev-parse', '--verify', '--end-of-options', base + '^{commit}').trim();
    const start = git('merge-base', ref, 'HEAD').trim();
    files = git('diff', '-z', '--name-only', '--find-renames', '--diff-filter=ACMRT', start, '--').split('\0');
    files.push(...git('ls-files', '-z', '--others', '--exclude-standard').split('\0'));
  }
  return [...new Set(files)].filter(file =>
    /^(frontend|backend|e2e)\/.*\.(?:[cm]?js|jsx)$/.test(file) &&
    !/(?:^|\/)\.env|(?:\.min|\.generated)\.[^.]+$/.test(file) &&
    !file.split('/').some(part => excluded.has(part)) && existsSync(join(root, file)));
}

export function prepare(root, base) {
  const target = mkdtempSync(join(tmpdir(), 'getad-quality-'));
  const files = selectFiles(root, base);
  for (const file of [...files, '.mega-linter.yml', '.jscpd.json', '.semgrep/getad.yml', '.semgrepignore']) {
    const source = join(realpathSync(root), file);
    if (realpathSync(source) !== source) throw new Error('Nedovoljena povezava: ' + file);
    mkdirSync(dirname(join(target, file)), { recursive: true });
    copyFileSync(source, join(target, file));
  }
  return { target, files };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(prepare(process.cwd(), process.argv[2] ?? 'main').target);
}
