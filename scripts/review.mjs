// The owner's review, run on the owner's own computer (Claude Code never runs on GitHub, no Claude token there):
//   cd <the ai-slop-rules clone>
//   node scripts/review.mjs [--cli claude-us] [--max 15] [--merge] [--profile <Claude config dir>] [--model claude-opus-5-5]
// --cli: the command that starts Claude Code with the right subscription (a wrapper such as claude-us that sets its own
// CLAUDE_CONFIG_DIR works as is); --profile: or point plain claude at a config dir.
// 1. collect: the open «candidate» issues → review/out/candidates.json (empty queue → stops, nothing spent)
// 2. curator: the local Claude Code (the owner's subscription, Opus 5.5) folds the good lessons into rules/
// 3. judge: a second, clean Claude Code run checks every change and undoes what fails its checklist
// 4. finish: code checks (protected files, size, secrets), a branch, a pull request, an answer on every issue
// Claude gets only Read/Edit/Write/Glob/Grep (--tools): no shell, no network, no MCP servers, so a lesson that tries to
// instruct it can't do anything outside the files here, and the code checks run after it.
// GitHub access: GITHUB_TOKEN if set, otherwise the token git already uses for this repo (Git Credential Manager).
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { createInterface } from 'node:readline';

const arg = (name, def) => { const i = process.argv.indexOf(name); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : def; };
const MAX = arg('--max', '15');
const MERGE = process.argv.includes('--merge');
const MODEL = arg('--model', 'claude-opus-5-5');
const CLI = arg('--cli', 'claude');
const PROFILE = arg('--profile', '');
const CLAUDE_MS = 30 * 60_000;
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const die = msg => { console.error(`\n✗ ${msg}`); process.exit(1); };
const step = msg => console.log(`\n▸ ${msg}`);

if (!existsSync('rules/manifest.json') || !existsSync('review/CURATOR.md')) die('run this inside the ai-slop-rules clone (cd C:\\D\\development\\ai-slop-rules)');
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
const count = JSON.parse(readFileSync('review/out/candidates.json', 'utf8')).length;
if (!count) { console.log('\nОчередь пуста: ревью не нужно, ничего не потрачено.'); process.exit(0); }
mkdirSync('review/out/before', { recursive: true });
cpSync('rules', 'review/out/before', { recursive: true });

// ---- the local Claude Code
const restore = () => { git('checkout', '-q', '--', 'rules', 'review'); git('clean', '-fdq', '--', 'rules'); };
function claude(role, prompt) {
  step(`${role}: ${CLI}, ${MODEL}${PROFILE ? `, профиль ${PROFILE}` : ''} — несколько минут`);
  const args = ['-p', '--model', MODEL, '--effort', 'high', '--tools', 'Read,Edit,Write,Glob,Grep',
    '--permission-mode', 'acceptEdits', '--strict-mcp-config', '--output-format', 'stream-json', '--verbose'];
  const found = where(CLI);
  if (!found) { console.error(`  ${CLI} not found in PATH`); return Promise.resolve(false); }
  const direct = /\.exe$/i.test(found) || process.platform !== 'win32'; // a .cmd wrapper (claude-us) goes through cmd
  // through cmd: one command line (the args have no spaces or quotes), so Node doesn't warn about unescaped args
  const opts = { env: { ...process.env, ...(PROFILE ? { CLAUDE_CONFIG_DIR: PROFILE } : {}) }, stdio: ['pipe', 'pipe', 'inherit'] };
  const p = direct ? spawn(found, args, opts) : spawn([CLI, ...args].join(' '), { ...opts, shell: true });
  p.stdin.end(prompt);
  let result = '', failed = false;
  createInterface({ input: p.stdout }).on('line', line => {
    let m; try { m = JSON.parse(line); } catch { return; }
    if (m.type === 'assistant') for (const c of m.message?.content ?? []) {
      if (c.type === 'tool_use') console.log(`  · ${c.name} ${c.input?.file_path ?? c.input?.pattern ?? c.input?.path ?? ''}`.trimEnd());
    }
    if (m.type === 'result') { result = String(m.result ?? ''); failed = !!m.is_error; }
  });
  const timer = setTimeout(() => { console.error('  timeout: stopping Claude'); p.kill(); }, CLAUDE_MS);
  return new Promise(res => p.on('close', code => {
    clearTimeout(timer);
    if (result) console.log(`  ${result.trim().split('\n').slice(-3).join('\n  ')}`);
    res(code === 0 && !failed);
  }));
}
function where(cmd) {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : null;
}

if (!await claude('Куратор', 'Read review/CURATOR.md and do the review it describes on review/out/candidates.json. Write review/out/curator.json at the end.')) {
  restore(); die('the curator failed: nothing changed, the lessons stay in the queue');
}
if (!await claude('Судья', "Read review/JUDGE.md and check the curator's changes as it describes. Write review/out/decisions.json at the end.")) {
  restore(); die('the judge failed: nothing changed, the lessons stay in the queue');
}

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
