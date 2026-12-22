// After the curator and the judge (scripts/review.mjs on the owner's computer): check by code, open the pull request, answer every issue.
//   review/out/candidates.json  what was reviewed (collect.mjs)
//   review/out/decisions.json   the judge's final word: {summary, decisions: [{issue, action, file?, reason}]}
//   action: accepted | merged (folded into an existing rule) | rejected
// The changed rules must pass check-rules.mjs against main (strict: protected files, size of the change, secrets).
// If they don't, nothing is published and nobody is answered: the run fails and its log has the reasons.
// A changed file that no accepted lesson names goes back to main; an accepted lesson whose file didn't change stays in the
// queue. Both, and the «WARN» lines of check-rules, are shown in the pull request, and then it is never merged by itself.
// «later» (or no decision) = the lesson stays in the queue.
// AUTO_MERGE=true merges the pull request at once (the owner's choice in the run form); otherwise the owner merges it.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { close, comment, gh, label, unlabel } from './gh.mjs';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const out = (k, v) => process.env.GITHUB_OUTPUT && appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);
const summary = s => { console.log(s); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, s + '\n'); };

const candidates = JSON.parse(readFileSync('review/out/candidates.json', 'utf8'));
const known = new Set(candidates.map(c => c.issue));
let verdict;
try { verdict = JSON.parse(readFileSync('review/out/decisions.json', 'utf8')); } catch (e) { summary(`decisions.json is missing or broken (${e.message}): nothing done`); process.exit(1); }
let decisions = (Array.isArray(verdict.decisions) ? verdict.decisions : [])
  .filter(d => known.has(d.issue) && ['accepted', 'merged', 'rejected'].includes(d.action))
  .map(d => ({ issue: d.issue, action: d.action, file: typeof d.file === 'string' ? d.file.slice(0, 200) : '', reason: String(d.reason ?? '').slice(0, 500) }));

// the review's own working files never go into the rules
git('checkout', '--', 'review/CURATOR.md', 'review/JUDGE.md');
const changedFiles = () => {
  git('add', '--intent-to-add', '--', 'rules');
  return git('-c', 'core.quotepath=off', 'diff', '--name-only', '--no-renames', 'HEAD', '--', 'rules').split('\n').filter(Boolean).map(f => f.replace(/^rules\//, ''));
};
const look = []; // what the owner has to look at before merging
let changed = changedFiles();
if (changed.length) {
  const r = spawnSync('node', ['scripts/check-rules.mjs', '--base', 'origin/main'], { encoding: 'utf8' });
  if (r.status !== 0) { summary(`## Проверка правил не пройдена, ничего не опубликовано\n\n${r.stdout}${r.stderr}`); process.exit(1); }
  summary(r.stdout);
  look.push(...r.stdout.split('\n').filter(l => l.startsWith('WARN ')).map(l => `Строка про защиту или подтверждения: ${l.slice(5)}`));
}
// the decisions and the files must tell the same story
const names = d => d.file.split(/[,;\s]+/).map(f => f.replace(/^\.?\/?(rules\/)?/, '')).filter(Boolean);
const claimed = new Set(decisions.filter(d => d.action !== 'rejected').flatMap(names));
for (const f of changed.filter(f => !claimed.has(f))) {
  const old = spawnSync('git', ['cat-file', '-e', `HEAD:rules/${f}`]).status === 0;
  git('reset', '-q', '--', `rules/${f}`);
  if (old) git('checkout', '-q', 'HEAD', '--', `rules/${f}`); else rmSync(`rules/${f}`);
  look.push(`${f}: правка не названа ни в одном принятом уроке, возвращена как было`);
}
changed = changedFiles();
const empty = decisions.filter(d => d.action !== 'rejected' && !names(d).some(f => changed.includes(f)));
for (const d of empty) look.push(`#${d.issue}: принят, но его файл не изменился; урок остаётся в очереди`);
decisions = decisions.filter(d => !empty.includes(d));
const taken = decisions.filter(d => d.action !== 'rejected');
for (const l of look) summary(`! ${l}`);

const RU = { accepted: 'принят', merged: 'объединён с существующим', rejected: 'отклонён' };
let pr = null;
if (changed.length && taken.length) {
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
    ...(look.length ? ['**Посмотрите внимательно:**', ...look.map(l => `- ${l}`), ''] : []),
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

const merge = !!pr && process.env.AUTO_MERGE === 'true' && !look.length;
if (pr && process.env.AUTO_MERGE === 'true' && look.length) summary('PR не влит автоматически: в нём есть на что посмотреть самому.');
if (merge) {
  await gh('PUT', `/repos/{repo}/pulls/${pr.number}/merge`, { merge_method: 'squash' });
  out('merged', 'true');
  summary('PR влит автоматически (выбрано при запуске).');
}
summary(`Итого: ${decisions.filter(d => d.action === 'accepted').length} принято, ${decisions.filter(d => d.action === 'merged').length} объединено, ${decisions.filter(d => d.action === 'rejected').length} отклонено, ${candidates.length - decisions.length} без решения (останутся в очереди).`);
// for review.mjs: what to tell the owner at the end
writeFileSync('review/out/result.json', JSON.stringify({ pr: pr?.html_url ?? null, merged: merge, taken: taken.length, rejected: decisions.length - taken.length }));
if (!existsSync('review/out/decisions.json')) process.exit(1);
