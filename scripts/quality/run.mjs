import { prepare } from './prepare.mjs';
import { lint } from './check.mjs';
import { docker, scanDependencies } from './dependencies.mjs';

const { files, target } = prepare(process.cwd(), process.argv[2] ?? 'main');
const results = await lint(files, target);
if (results.some(result => result.errorCount)) process.exitCode = 1;
if (files.length) {
  console.log('Delovni imenik in poročila:', target);
  const status = docker(target, ['-e', 'ENABLE_LINTERS=COPYPASTE_JSCPD,REPOSITORY_SEMGREP']);
  if (status !== 0) process.exitCode = 1;
}
if (scanDependencies() !== 0) process.exitCode = 1;
