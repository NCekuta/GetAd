const marker = '<!-- getad-quality -->';
const labels = {
  eslint: 'ESLint 10',
  jscpd: 'JSCPD',
  semgrep: 'Semgrep',
  trivy: 'Trivy',
};
const states = { ok: '✅ Uspešno', fail: '❌ Kršitve', error: '❌ Napaka', skip: 'Brez sprememb' };

function row(tool, artifacts, run, url) {
  const prefix = 'quality-' + run.run_attempt + '-' + tool + '-';
  const candidates = artifacts.filter(a => a.name.startsWith(prefix) && !a.expired);
  const artifact = candidates.length === 1 && candidates[0];
  const match = artifact && /^(ok|fail|skip|error)-(\d{1,9})-(\d{1,9})$/.exec(artifact.name.slice(prefix.length));
  if (!match || !Number.isSafeInteger(artifact.id) || artifact.id < 1) {
    return '| ' + labels[tool] + ' | ❌ Manjka veljavno poročilo | — | — |';
  }
  const [, state, count, detail] = match;
  const details = {
    eslint: count + ' napak, od tega agentske bližnjice ' + detail,
    jscpd: count + ' parov, ' + (Number(detail) / 100).toFixed(2).replace('.', ',') + ' %',
    semgrep: count + ' ugotovitev, pregledanih datotek ' + detail,
    trivy: count + ' ugotovitev, od tega HIGH ali CRITICAL ' + detail,
  };
  const result = ['ok', 'fail'].includes(state) ? details[tool] : '—';
  return '| ' + labels[tool] + ' | ' + states[state] + ' | ' + result +
    ' | [Poročilo](' + url + '/artifacts/' + artifact.id + ') |';
}

export function render(run, artifacts, url) {
  return [
    marker,
    '## GetAd – kakovost in varnost',
    '**MegaLinter ' + (run.conclusion === 'success' ? '✅ uspešno' : '❌ neuspešno') + '**',
    '',
    '| Preverjanje | Rezultat | Ugotovitve | Artefakt |',
    '|---|---|---|---|',
    ...Object.keys(labels).map(tool => row(tool, artifacts, run, url)),
    '',
    'Meji sta kompleksnost 15 in podvajanje 5 %. Napake ESLint, ugotovitve Semgrep in ranljivosti HIGH ali CRITICAL preprečijo uspeh.',
    '[Zagon in dnevniki](' + url + '/attempts/' + run.run_attempt + ') · ' + run.head_sha.slice(0, 12),
  ].join('\n');
}

export async function publish(github, context) {
  const run = context.payload.workflow_run;
  const repo = context.repo;
  if (run.event !== 'pull_request' || run.path !== '.github/workflows/quality.yml' ||
      run.conclusion === 'cancelled' || !run.head_repository || !run.head_branch ||
      run.repository.id !== context.payload.repository.id) return;
  const { actions, pulls, issues } = github.rest;
  // Fork runs can have an empty pull_requests array. Resolve the current PR via GitHub.
  const head = run.head_repository.owner.login + ':' + run.head_branch;
  const current = pr => pr.state === 'open' && pr.base.ref === 'main' &&
    pr.base.repo.id === run.repository.id && pr.head.repo?.id === run.head_repository.id &&
    pr.head.ref === run.head_branch && pr.head.sha === run.head_sha;
  const candidates = (await github.paginate(pulls.list, {
    ...repo, state: 'open', base: 'main', head, per_page: 100,
  })).filter(current);
  if (candidates.length !== 1) return;
  const number = candidates[0].number;
  if (run.pull_requests?.length && !run.pull_requests.some(pr => pr.number === number)) return;
  const artifacts = await github.paginate(actions.listWorkflowRunArtifacts, {
    ...repo, run_id: run.id, per_page: 100,
  });
  const url = context.serverUrl + '/' + repo.owner + '/' + repo.repo + '/actions/runs/' + run.id;
  const body = render(run, artifacts, url);
  const comments = await github.paginate(issues.listComments, { ...repo, issue_number: number, per_page: 100 });
  const prior = comments.find(c => c.user?.login === 'github-actions[bot]' && c.body?.startsWith(marker));
  const { data: pr } = await pulls.get({ ...repo, pull_number: number });
  const { data: latest } = await actions.getWorkflowRun({ ...repo, run_id: run.id });
  if (!current(pr) || latest.run_attempt !== run.run_attempt) return;
  if (prior) await issues.updateComment({ ...repo, comment_id: prior.id, body });
  else await issues.createComment({ ...repo, issue_number: number, body });
}
