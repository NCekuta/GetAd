import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { selectFiles } from './prepare.mjs';

export function projectLint(app, cwd = process.cwd()) {
  const project = app === 'e2e' ? 'backend' : app;
  const { ESLint } = createRequire(resolve(import.meta.dirname, '../..', project, 'package.json'))('eslint');
  if (!ESLint.version.startsWith('10.')) throw new Error('Zahtevan je projektni ESLint 10.');
  return new ESLint({ cwd, overrideConfigFile: resolve(import.meta.dirname, 'eslint.mjs') });
}

export async function lint(files, cwd = process.cwd()) {
  const reports = [];
  console.log('Izbrane datoteke:', files.length);
  for (const app of ['frontend', 'backend', 'e2e']) {
    const selected = files.filter(file => file.startsWith(app + '/'));
    if (!selected.length) continue;
    const engine = projectLint(app, cwd);
    const results = await engine.lintFiles(selected);
    reports.push(...results);
    console.log((await engine.loadFormatter('stylish')).format(results));
  }
  return reports;
}

if (import.meta.main) {
  const results = await lint(selectFiles(process.cwd(), process.argv[2] ?? 'main'));
  if (results.some(result => result.errorCount)) process.exitCode = 1;
}
