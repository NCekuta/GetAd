const marker = '<!-- getad-agent-security -->';

function render(run, artifacts, url) {
  const prefix = 'agent-audit-' + run.run_attempt + '-';
  const reports = artifacts.filter(a => !a.expired && a.name.startsWith(prefix));
  const report = reports.length === 1 && reports[0];
  const match = report && /^(?:error|(\d{1,8})-(\d{1,8})-(\d{1,8}))$/.exec(report.name.slice(prefix.length));
  const valid = match && Number.isSafeInteger(report.id) && report.id > 0;
  const summary = valid && match[1]
    ? `Napake: ${match[1]} · Opozorila: ${match[2]} · Informacije: ${match[3]}`
    : 'Povzetek ni na voljo.';
  const status = run.conclusion === 'success' ? '✅ uspešno' : '❌ neuspešno';
  return [
    marker,
    '## cfgaudit – ' + status,
    summary,
    valid ? '[Poročilo](' + url + '/artifacts/' + report.id + ')' : 'Poročilo ni na voljo.',
    '[Zagon](' + url + '/attempts/' + run.run_attempt + ') · ' + run.head_sha.slice(0, 12),
  ].join('\n\n');
}

export async function publish(github, context) {
  const run = context.payload.workflow_run;
  const repo = context.repo;
  if (run.event !== 'pull_request' || run.path !== '.github/workflows/agent-security.yml' ||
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
