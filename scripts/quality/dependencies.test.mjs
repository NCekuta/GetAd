import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import { findings, scanDependencies } from './dependencies.mjs';

test('Manjkajoči pregled ali manjkajoča datoteka prekine preverjanje', () => {
  assert.throws(() => findings({ Results: [] }), /Manjka pregled/);
  const empty = mkdtempSync(join(tmpdir(), 'getad-empty-'));
  assert.throws(() => scanDependencies(empty), /ENOENT/);
});

// Synthetic npm metadata only. No packages are installed or executed.
for (const [name, version, expected] of [
  ['is-number', '7.0.0', 0],
  ['minimatch', '11.0.9', 0],
  ['effect', '3.21.0', 1],
  ['vite', '8.3.6', 1],
]) {
  test(name + '@' + version, () => {
    const root = mkdtempSync(join(tmpdir(), 'getad-lock-'));
    for (const app of ['frontend', 'backend']) {
      const folder = join(root, app);
      mkdirSync(folder);
      const manifest = { name: app, version: '1.0.0', devDependencies: { [name]: version } };
      const packages = { '': manifest, ['node_modules/' + name]: { version, dev: true } };
      writeFileSync(join(folder, 'package.json'), JSON.stringify(manifest));
      writeFileSync(join(folder, 'package-lock.json'), JSON.stringify({ ...manifest, lockfileVersion: 3, packages }));
    }
    assert.equal(scanDependencies(root), expected);
  });
}
