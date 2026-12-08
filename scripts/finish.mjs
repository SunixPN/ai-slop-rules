// After the curator and the judge (scripts/review.mjs on the owner's computer): check by code, open the pull request, answer every issue.
//   review/out/candidates.json  what was reviewed (collect.mjs)
//   review/out/decisions.json   the judge's final word: {summary, decisions: [{issue, action, file?, reason}]}
//   action: accepted | merged (folded into an existing rule) | rejected
// The changed rules must pass check-rules.mjs against main (strict: protected files, size of the change, secrets).
// If they don't, nothing is published and nobody is answered: the run fails and its log has the reasons.
// AUTO_MERGE=true merges the pull request at once (the owner's choice in the run form); otherwise the owner merges it.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { close, comment, gh, label, unlabel } from './gh.mjs';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const out = (k, v) => process.env.GITHUB_OUTPUT && appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);
const summary = s => { console.log(s); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, s + '\n'); };

const candidates = JSON.parse(readFileSync('review/out/candidates.json', 'utf8'));
const known = new Set(candidates.map(c => c.issue));
let verdict;
try { verdict = JSON.parse(readFileSync('review/out/decisions.json', 'utf8')); } catch (e) { summary(`decisions.json is missing or broken (${e.message}): nothing done`); process.exit(1); }
const decisions = (Array.isArray(verdict.decisions) ? verdict.decisions : [])
  .filter(d => known.has(d.issue) && ['accepted', 'merged', 'rejected'].includes(d.action))
  .map(d => ({ issue: d.issue, action: d.action, file: typeof d.file === 'string' ? d.file.slice(0, 80) : '', reason: String(d.reason ?? '').slice(0, 500) }));
const taken = decisions.filter(d => d.action !== 'rejected');

// the review's own working files never go into the rules
git('checkout', '--', 'review/CURATOR.md', 'review/JUDGE.md');
const changed = git('status', '--porcelain', '--', 'rules');
if (changed) {
  const r = spawnSync('node', ['scripts/check-rules.mjs', '--base', 'origin/main'], { encoding: 'utf8' });
  if (r.status !== 0) { summary(`## Проверка правил не пройдена, ничего не опубликовано\n\n${r.stdout}${r.stderr}`); process.exit(1); }
  summary(r.stdout);
}
if (taken.length && !changed) summary('Судья принял уроки, но файлы правил не изменились: принятые остаются в очереди.');

const RU = { accepted: 'принят', merged: 'объединён с существующим', rejected: 'отклонён' };
let pr = null;
if (changed && taken.length) {
  const branch = `review/${new Date().toISOString().slice(0, 10)}-${process.env.GITHUB_RUN_ID ?? Date.now()}`;
  if (process.env.GITHUB_ACTIONS) { // on a runner; on the owner's computer the commit is the owner's own
    git('config', 'user.name', 'github-actions[bot]');
    git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
  }
  git('checkout', '-b', branch);
  git('add', '--', 'rules');
  writeFileSync('review/out/commit.txt', `Уроки: ${taken.map(d => '#' + d.issue).join(', ')}\n\n${String(verdict.summary ?? '').slice(0, 2000)}\n`);
  git('commit', '-F', 'review/out/commit.txt');
  git('push', 'origin', branch);
  const table = decisions.map(d => `| #${d.issue} | ${RU[d.action]} | ${d.file || '—'} | ${d.reason.replace(/\|/g, '/').replace(/\n/g, ' ')} |`).join('\n');
  const body = [`${String(verdict.summary ?? '').slice(0, 3000)}`, '', '| Урок | Решение | Файл | Почему |', '|---|---|---|---|', table, '',
    'Проверки кодом пройдены: защищённые файлы не тронуты, размер правки в пределах, секретов и личных данных нет.', '',
    taken.map(d => `Closes #${d.issue}`).join('\n')].join('\n');
  pr = await gh('POST', '/repos/{repo}/pulls', { title: `Правила: уроки ${taken.map(d => '#' + d.issue).join(', ')}`, head: branch, base: 'main', body });
  summary(`PR: ${pr.html_url}`);
  out('pr', pr.number);
}

for (const d of decisions) {
  if (d.action === 'rejected') {
    await comment(d.issue, `Ревью: урок отклонён. ${d.reason}`);
    await unlabel(d.issue, 'candidate');
    await label(d.issue, 'rejected');
    await close(d.issue);
  } else if (pr) {
    await comment(d.issue, `Ревью: урок ${RU[d.action]}${d.file ? ` (${d.file})` : ''}. ${d.reason}\nPR: ${pr.html_url}`);
    await label(d.issue, 'in-pr');
  }
}

if (pr && process.env.AUTO_MERGE === 'true') {
  await gh('PUT', `/repos/{repo}/pulls/${pr.number}/merge`, { merge_method: 'squash' });
  out('merged', 'true');
  summary('PR влит автоматически (выбрано при запуске).');
}
summary(`Итого: ${decisions.filter(d => d.action === 'accepted').length} принято, ${decisions.filter(d => d.action === 'merged').length} объединено, ${decisions.filter(d => d.action === 'rejected').length} отклонено, ${candidates.length - decisions.length} без решения (останутся в очереди).`);
// for review.mjs: what to tell the owner at the end
writeFileSync('review/out/result.json', JSON.stringify({ pr: pr?.html_url ?? null, merged: !!(pr && process.env.AUTO_MERGE === 'true'), taken: taken.length, rejected: decisions.length - taken.length }));
if (!existsSync('review/out/decisions.json')) process.exit(1);
