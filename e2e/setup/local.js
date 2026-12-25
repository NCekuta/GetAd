import { execFileSync, fork } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, realpathSync, rmSync, lstatSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connection, database, host, localOrigin, user } from '../helpers/environment.js';

const root = resolve(import.meta.dirname, '../..');
const playwright = process.argv[2] === '--playwright';
const upgrade = !playwright && process.argv.includes('--upgrade');
const children = [];
const used = new Set();
async function freePort(start) {
  for (let port = start; port < start + 100; port++) {
    if (used.has(port)) continue;
    const free = await new Promise((done, reject) => {
      const server = createServer();
      server.once('error', err => ['EACCES', 'EADDRINUSE'].includes(err.code) ? done(false) : reject(err));
      server.listen(port, host, () => server.close(() => done(true)));
    });
    if (free) {
      used.add(port);
      return String(port);
    }
  }
  throw new Error('Ni prostih vrat.');
}

// GitHub Actions upravlja življenjski cikel PostgreSQL service containerja.
const service = playwright && process.env.GITHUB_ACTIONS === 'true';
const dbPort = service ? process.env.E2E_SERVICE_PORT : await freePort(5433);
const port = await freePort(3000);
const webPort = await freePort(5173);
const secret = () => randomBytes(32).toString('hex');
const password = service ? process.env.E2E_SERVICE_PASSWORD : secret();
const url = `postgresql://${user}:${password}@${host}:${dbPort}/${database}`;
const system = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
  /^(path|pathext|systemroot|comspec|temp|tmp|userprofile|appdata|localappdata|home|windir|programfiles|systemdrive)$/i.test(key)));
const env = {
  ...system, NODE_ENV: 'test', E2E_DB_PORT: dbPort, DATABASE_URL: url, E2E_DATABASE_URL: url,
  PORT: port, E2E_WEB_PORT: webPort, VITE_API_URL: '', JWT_SECRET: secret(),
  PRISMA_SKIP_POSTINSTALL_GENERATE: '1',
  ...(service && { CI: 'true' }),
};
connection(env);
console.log(`PostgreSQL ${dbPort}, Express ${port}, Vite ${webPort}`);
const tempRoot = realpathSync.native(tmpdir());
const work = mkdtempSync(join(tempRoot, 'getad-e2e-'));
let container;
let interrupted = false;
process.on('SIGINT', () => { interrupted = true; });

function copy(file, destination = file) {
  cpSync(join(root, file), join(work, destination), {
    recursive: true,
    filter: path => !/^(\.env.*|node_modules|uploads|\.prisma)$/i.test(basename(path)) &&
      !lstatSync(path).isSymbolicLink(),
  });
}

function docker(args, options = {}) {
  return execFileSync('docker', args, { encoding: 'utf8', ...options }).trim();
}

function run(folder, ...args) {
  connection(env);
  if (interrupted) throw new Error('Zagon prekinjen.');
  execFileSync(process.execPath, args, { cwd: join(work, folder), env, stdio: 'inherit' });
}
function prisma(...args) {
  run('backend', 'node_modules/prisma/build/index.js', ...args);
}
function check(mode) {
  run('e2e', 'setup/check.js', mode);
}
async function start(folder, origin) {
  const child = fork(join(work, 'e2e/setup/server.js'), [folder], { cwd: join(work, folder), env });
  children.push(child);
  let cause;
  for (let i = 0; i < 100 && child.exitCode === null && !interrupted; i++) {
    await delay(250);
    try {
      const res = await fetch(origin + '/api/health', { signal: AbortSignal.timeout(1000), redirect: 'error' });
      if ((await res.json()).ok) return;
      cause = new Error(`Strežnik še ni pripravljen (HTTP ${res.status}).`);
    } catch (error) {
      cause = error;
    }
  }
  throw new Error(`Zagon ni uspel: ${folder}`, { cause });
}

function runPlaywright() {
  try {
    run('e2e', 'node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(3));
  } finally {
    // Posnetki in poročilo morajo preživeti tudi neuspešen zagon.
    for (const folder of ['test-results', 'playwright-report']) {
      const source = join(work, 'e2e', folder);
      if (existsSync(source)) cpSync(source, join(root, 'e2e', folder, basename(work)), { recursive: true });
    }
    console.log('Rezultati:', basename(work));
  }
}

async function startLocalDatabase() {
  container = docker(['run', '--rm', '-d', '--name', 'getad-e2e-' + secret().slice(0, 10),
    '-p', `${host}:${dbPort}:5432`, '-e', 'POSTGRES_PASSWORD', '-e', 'POSTGRES_USER=' + user,
    '-e', 'POSTGRES_DB=' + database, 'postgres:17'], { env: { ...system, POSTGRES_PASSWORD: password } });
  if (!/^[a-f0-9]{64}$/.test(container)) throw new Error('Neveljaven ID vsebnika.');
  console.log('Začasni PostgreSQL', container.slice(0, 12));
  for (let i = 0; ; i++) {
    try {
      docker(['exec', container, 'pg_isready', '-h', host, '-U', user, '-d', database]);
      break;
    } catch (err) {
      if (i >= 60 || interrupted) throw err;
      await delay(500);
    }
  }
}

try {
  if (playwright) {
    copy('e2e/tests');
    copy('e2e/fixtures');
  }
  for (const folder of ['backend', 'frontend', 'e2e']) {
    for (const file of ['package.json', 'package-lock.json']) copy(`${folder}/${file}`);
  }
  for (const file of ['backend/src', 'backend/tests', 'backend/eslint.config.js', 'frontend/src',
    'frontend/eslint.config.js', 'frontend/index.html', 'frontend/vite.config.js',
    'backend/prisma/schema.prisma', 'e2e/helpers', 'e2e/setup', 'e2e/playwright.config.js']) copy(file);
  const migrations = 'backend/prisma/migrations';
  if (upgrade) {
    copy(migrations + '/migration_lock.toml');
    copy(migrations + '/20261108131127_init');
  } else copy(migrations);

  if (!service) await startLocalDatabase();
  const npm = process.env.npm_execpath;
  for (const folder of upgrade ? ['backend'] : ['backend', 'frontend', 'e2e']) {
    run(folder, npm, 'ci', '--prefer-offline', '--no-audit', '--no-fund');
  }
  prisma('generate');
  prisma('migrate', 'deploy');
  if (upgrade) {
    check('before');
    copy(migrations);
    prisma('migrate', 'deploy');
    check('after');
  } else {
    await start('backend', localOrigin(port));
    await start('frontend', localOrigin(webPort));
    if (playwright) runPlaywright();
    else check('health');
    if (process.argv.includes('--quality')) {
      for (const folder of ['frontend', 'backend']) {
        run(folder, npm, 'run', 'lint');
        run(folder, npm, 'run', 'test');
      }
      run('frontend', npm, 'run', 'build');
    }
  }
} finally {
  await Promise.all(children.map(child => new Promise(done => {
    if (child.exitCode !== null || child.signalCode) {
      done();
      return;
    }
    child.once('exit', done);
    child.kill();
  })));
  try {
    if (/^[a-f0-9]{64}$/.test(container)) docker(['stop', '-t', '3', container]);
  } finally {
    if (resolve(work, '..') === tempRoot && basename(work).startsWith('getad-e2e-')) {
      rmSync(work, { recursive: true, maxRetries: 5, retryDelay: 300 });
    }
  }
  console.log('Čiščenje končano.');
}
