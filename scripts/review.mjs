// The owner's review, run on the owner's own computer (Claude Code never runs on GitHub, no Claude token there):
//   cd <the lampa-mid-rules clone>
//   node scripts/review.mjs [--cli claude-us] [--max 15] [--merge] [--profile <Claude config dir>] [--model claude-opus-5-6] [--effort medium]
// --cli: the command that starts Claude Code with the right subscription (a wrapper such as claude-us that sets its own
// CLAUDE_CONFIG_DIR works as is); --profile: or point plain claude at a config dir.
// 1. collect: the open «candidate» issues → review/out/candidates.json (empty queue → stops, nothing spent)
// 2. curator: the local Claude Code (the owner's subscription, Opus 5.6 · medium) folds the good lessons into rules/
// 3. code: nothing outside rules/ was touched; the exact diff and the code checks are written down for the judge (handoff.mjs)
//    judge: a second, clean Claude Code run checks every change and undoes what fails its checklist
// 4. finish: code checks (protected files, size, secrets), a branch, a pull request, an answer on every issue
// Claude gets only Read/Edit/Write/Glob/Grep (--tools): no shell, no network, no MCP servers, so a lesson that tries to
// instruct it can't do anything outside the files here, and the code checks run after it.
// GitHub access: GITHUB_TOKEN if set, otherwise the token git already uses for this repo (Git Credential Manager).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import * as C from './claude.mjs';
import { prepareJudge, strayChanges } from './handoff.mjs';

const arg = (name, def) => { const i = process.argv.indexOf(name); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : def; };
const MAX = arg('--max', '15');
const MERGE = process.argv.includes('--merge');
const { claude } = C, MODEL = arg('--model', C.MODEL), EFFORT = arg('--effort', C.EFFORT);
const CLI = arg('--cli', 'claude');
const PROFILE = arg('--profile', '');
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const die = msg => { console.error(`\n✗ ${msg}`); process.exit(1); };
const step = msg => console.log(`\n▸ ${msg}`);

if (!existsSync('rules/manifest.json') || !existsSync('review/CURATOR.md')) die('run this inside the lampa-mid-rules clone (cd C:\\D\\development\\lampa-mid-rules)');
if (git('status', '--porcelain')) die('the clone has uncommitted changes: commit or discard them first (git status)');

// ---- the repository and a GitHub token
const url = git('remote', 'get-url', 'origin');
const repo = /github\.com[/:](.+?)(?:\.git)?$/.exec(url)?.[1];
if (!repo) die(`origin is not a GitHub repository: ${url}`);
let token = process.env.GITHUB_TOKEN;
if (!token) {
  const r = spawnSync('git', ['credential', 'fill'], { input: 'protocol=https\nhost=github.com\n\n', encoding: 'utf8' });
  token = /^password=(.+)$/m.exec(r.stdout ?? '')?.[1]?.trim();
  if (!token) die('no GitHub token: git has no saved login for github.com (push once from this clone) or set GITHUB_TOKEN');
}
const env = { ...process.env, GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token, AUTO_MERGE: String(MERGE) };
delete env.GITHUB_OUTPUT; delete env.GITHUB_STEP_SUMMARY; delete env.GITHUB_ACTIONS;
const node = (script, ...a) => spawnSync(process.execPath, [script, ...a], { env, stdio: 'inherit' }).status;

// ---- fresh main
step(`${repo}: обновляю main`);
git('checkout', '-q', 'main');
git('pull', '-q', '--ff-only', 'origin', 'main');

step('Собираю очередь уроков');
rmSync('review/out', { recursive: true, force: true });
if (node('scripts/collect.mjs', '--max', MAX) !== 0) die('collect failed');
const queue = readFileSync('review/out/candidates.json', 'utf8');
const count = JSON.parse(queue).length;
if (!count) { console.log('\nОчередь пуста: ревью не нужно, ничего не потрачено.'); process.exit(0); }

// ---- the local Claude Code
const restore = () => { git('reset', '-q', '--', 'rules'); git('checkout', '-q', '--', '.'); git('clean', '-fdq', '--', 'rules'); };
const run = async (role, prompt, failed) => {
  const ok = await claude(role, prompt, { cli: CLI, model: MODEL, effort: EFFORT, profile: PROFILE });
  const stray = strayChanges();
  if (stray.length) { restore(); die(`${role}: changed files outside rules/ (${stray.slice(0, 5).join(', ')}): nothing published, the lessons stay in the queue. New files there are left for you to look at`); }
  if (!ok) { restore(); die(`${failed}: nothing changed, the lessons stay in the queue`); }
  writeFileSync('review/out/candidates.json', queue); // the lessons as GitHub has them, whatever the run did to its copy
};
await run('Куратор', 'Read review/CURATOR.md and do the review it describes on review/out/candidates.json. Write review/out/curator.json at the end.', 'the curator failed');
prepareJudge();
await run('Судья', "Read review/JUDGE.md and check the curator's changes as it describes. Write review/out/decisions.json at the end.", 'the judge failed');

step('Проверки кодом, PR, ответы на уроки');
const code = node('scripts/finish.mjs');
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
if (branch !== 'main') git('checkout', '-q', 'main');
if (code !== 0) { restore(); die('finish failed (see above): nothing published; the review files are in review/out/'); }
let res = {};
try { res = JSON.parse(readFileSync('review/out/result.json', 'utf8')); } catch { /* an older finish.mjs */ }
if (res.merged) git('pull', '-q', '--ff-only', 'origin', 'main');
const what = res.merged ? `PR влит: ${res.pr}\n  Правила опубликуются через минуту (Actions → Publish rules).`
  : res.pr ? `Посмотрите и влейте PR: ${res.pr}`
  : `PR нет: правила не изменились${res.rejected ? ', отклонённые уроки закрыты с объяснением в Issues' : ''}.`;
console.log(`\n✓ Готово. ${what}\n  Рабочие файлы ревью: review/out/`);
