import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publish, render } from '../../.github/scripts/quality-comment.mjs';

const repo = { id: 123 };
const run = {
  id: 44, run_attempt: 2, event: 'pull_request', conclusion: 'failure', path: '.github/workflows/quality.yml',
  repository: repo, head_sha: 'a'.repeat(40), head_repository: { id: 9, owner: { login: 'fork' } },
  head_branch: 'feature/example', pull_requests: [],
};
const pr = {
  number: 17, state: 'open', base: { ref: 'main', repo },
  head: { repo: { id: 9 }, sha: run.head_sha, ref: run.head_branch },
};
const artifacts = ['eslint-fail-2-1', 'jscpd-ok-2-500', 'semgrep-skip-0-0', 'trivy-fail-3-2']
  .map((name, i) => ({ id: 101 + i, name: 'quality-2-' + name }));

test('Poročila se povežejo samo z aktualnim poskusom in dovoljenimi števili', () => {
  const body = render(run, [...artifacts, { name: 'quality-1-trivy-ok-0-0', id: 42 }], 'https://example.org');
  assert.match(body, /agentske bližnjice 1/);
  assert.match(body, /5,00 %/);
  assert.match(body, /HIGH ali CRITICAL 2/);
  assert.match(body, /Brez sprememb/);
  assert.equal(body.match(/\/artifacts\//g).length, 4);
  assert.doesNotMatch(body, /artifacts\/42/);
  const hostile = render(run, [
    { id: 54, name: 'quality-2-eslint-ok-0-0\n@attacker' },
    { id: 55, name: 'quality-2-jscpd-ok-0-0', expired: true },
    artifacts[2], artifacts[2],
    { id: 56, name: 'quality-2-trivy-error-0-0' },
  ], 'https://example.org');
  assert.doesNotMatch(hostile, /attacker|artifacts\/5[45]/);
  assert.equal(hostile.match(/Manjka veljavno poročilo/g).length, 3);
  assert.match(hostile, /Napaka/);
});

function mock() {
  const writes = [];
  const comments = [{ id: 80, user: { login: 'someone' }, body: '<!-- getad-quality -->' }];
  const context = { repo: { owner: 'org', repo: 'getad' }, serverUrl: 'https://github.com',
    payload: { workflow_run: structuredClone(run), repository: repo } };
  const github = {
    paginate: fn => fn(),
    rest: {
      actions: { listWorkflowRunArtifacts: () => artifacts, getWorkflowRun: () => ({ data: run }) },
      pulls: { list: () => [pr], get: () => ({ data: pr }) },
      issues: {
        listComments: () => comments,
        createComment: args => {
          writes.push(args);
          comments.push({ ...args, id: 81, user: { login: 'github-actions[bot]' } });
        },
        updateComment: args => writes.push(args),
      },
    },
  };
  return { github, context, writes };
}

test('PR iz forka in ponovitev posodobita en komentar bota', async () => {
  const { github, context, writes } = mock();
  await publish(github, context);
  context.payload.workflow_run.pull_requests = [{ number: pr.number }];
  context.payload.workflow_run.conclusion = 'success';
  github.rest.actions.listWorkflowRunArtifacts = () =>
    ['eslint-ok-0-0', 'jscpd-ok-0-0', 'semgrep-ok-0-8', 'trivy-ok-1-0']
      .map((name, i) => ({ id: 201 + i, name: 'quality-2-' + name }));
  await publish(github, context);
  assert.equal(writes.length, 2);
  assert.match(writes[0].body, /MegaLinter ❌ neuspešno/);
  assert.doesNotMatch(writes[1].body, /❌|artifacts\/101/);
  for (const id of [201, 202, 203, 204]) {
    assert.ok(writes[1].body.includes('https://github.com/org/getad/actions/runs/44/artifacts/' + id));
  }
  assert.equal(writes[0].issue_number, pr.number);
  assert.equal(writes[1].comment_id, 81);
  assert.match(writes[1].body, /MegaLinter ✅ uspešno/);
  assert.match(writes[0].body, /actions\/runs\/44\/artifacts\/101/);
});

test('Nejasen izvor in spremembe med pripravo komentarja preprečijo pisanje', async () => {
  for (const candidates of [[], [pr, pr]]) {
    const { github, context, writes } = mock();
    github.rest.pulls.list = () => candidates;
    await publish(github, context);
    assert.equal(writes.length, 0);
  }
  for (const change of [{ state: 'closed' }, { head: { ...pr.head, sha: 'b'.repeat(40) } },
    { head: { ...pr.head, repo: null } }]) {
    const { github, context, writes } = mock();
    github.rest.pulls.get = () => ({ data: { ...pr, ...change } });
    await publish(github, context);
    assert.equal(writes.length, 0);
  }
});

test('Tuj workflow, napačen PR, zastarel SHA ali poskus ne objavijo komentarja', async () => {
  for (const patch of [{ path: 'other' }, { event: 'push' }, { conclusion: 'cancelled' },
    { head_sha: 'b'.repeat(40) }, { head_repository: null }, { run_attempt: 1 },
    { pull_requests: [{ number: 18 }] }, { repository: { id: 99 } }]) {
    const { github, context, writes } = mock();
    Object.assign(context.payload.workflow_run, patch);
    await publish(github, context);
    assert.equal(writes.length, 0);
  }
  const { github, context, writes } = mock();
  github.rest.pulls.get = () => ({ data: { ...pr, base: { ref: 'other', repo } } });
  await publish(github, context);
  assert.equal(writes.length, 0);
});
