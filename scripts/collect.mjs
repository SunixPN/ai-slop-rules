// The review queue → review/out/candidates.json for the curator. Open issues labelled «candidate» (and not already in a PR),
// oldest first, at most --max. Each one is checked by the filter once more (a lesson edited after it passed).
// Confirmations are the inbox's own «+1» only: the repository is public, anyone can comment.
// Writes count=<n> to GITHUB_OUTPUT: with 0 the review stops before spending anything.
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { checkLesson, lessonFromIssue } from './lesson-filter.mjs';
import { gh } from './gh.mjs';

const max = Number(process.argv[process.argv.indexOf('--max') + 1]) || 20;
const issues = (await gh('GET', '/repos/{repo}/issues?labels=candidate&state=open&sort=created&direction=asc&per_page=100')) ?? [];
const out = [];
for (const i of issues) {
  if (out.length >= max) break;
  if (i.pull_request || i.labels.some(l => l.name === 'in-pr')) continue;
  const p = lessonFromIssue(i.body ?? '');
  const c = p.lesson ? checkLesson(p.lesson) : { ok: false };
  if (!c.ok) continue;
  const comments = i.comments ? (await gh('GET', `/repos/{repo}/issues/${i.number}/comments?per_page=100`)) ?? [] : [];
  out.push({
    issue: i.number,
    confirmations: 1 + comments.filter(x => x.user?.login === 'github-actions[bot]' && x.body?.startsWith('+1:')).length,
    agent: /^agent: (.+)$/m.exec(i.body ?? '')?.[1] ?? '',
    lesson: c.lesson,
  });
}
mkdirSync('review/out', { recursive: true });
writeFileSync('review/out/candidates.json', JSON.stringify(out, null, 2));
console.log(`${out.length} candidate(s)`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `count=${out.length}\n`);
