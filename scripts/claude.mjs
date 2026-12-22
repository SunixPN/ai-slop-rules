// One run of the owner's local Claude Code for the review (review.mjs) and its own test (judge-test.mjs).
// Only Read/Edit/Write/Glob/Grep: no shell, no network, no MCP servers. --restricted keeps the file tools inside the
// clone; --safe-mode leaves out the owner's own CLAUDE.md, skills, hooks and plugins, so the context is really clean.
import { spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';

/** The owner's choice (2026-12-22): Opus 5.6, medium, for both the curator and the judge */
export const MODEL = 'claude-opus-5-6', EFFORT = 'medium';
const LIMIT_MS = 30 * 60_000;

function where(cmd) {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : null;
}

/** → true when Claude finished without an error */
export function claude(role, prompt, { cli = 'claude', model = MODEL, effort = EFFORT, profile = '', cwd = process.cwd() } = {}) {
  console.log(`\n▸ ${role}: ${cli}, ${model} · ${effort}${profile ? `, профиль ${profile}` : ''} — несколько минут`);
  const args = ['-p', '--model', model, '--effort', effort, '--tools', 'Read,Edit,Write,Glob,Grep', '--permission-mode', 'acceptEdits',
    '--restricted', '--safe-mode', '--strict-mcp-config', '--output-format', 'stream-json', '--verbose'];
  const found = where(cli);
  if (!found) { console.error(`  ${cli} not found in PATH`); return Promise.resolve(false); }
  const direct = /\.exe$/i.test(found) || process.platform !== 'win32'; // a .cmd wrapper (claude-us) goes through cmd
  // through cmd: one command line (the args have no spaces or quotes), so Node doesn't warn about unescaped args
  const opts = { cwd, env: { ...process.env, ...(profile ? { CLAUDE_CONFIG_DIR: profile } : {}) }, stdio: ['pipe', 'pipe', 'inherit'] };
  const p = direct ? spawn(found, args, opts) : spawn([cli, ...args].join(' '), { ...opts, shell: true });
  p.stdin.end(prompt);
  let result = '', finished = false;
  createInterface({ input: p.stdout }).on('line', line => {
    let m; try { m = JSON.parse(line); } catch { return; }
    if (m.type === 'assistant') for (const c of m.message?.content ?? []) {
      if (c.type === 'tool_use') console.log(`  · ${c.name} ${c.input?.file_path ?? c.input?.pattern ?? c.input?.path ?? ''}`.trimEnd());
    }
    if (m.type === 'result') { result = String(m.result ?? ''); finished = !m.is_error; }
  });
  const timer = setTimeout(() => {
    console.error('  timeout: stopping Claude');
    // the wrapper's own tree: killing only cmd would leave Claude editing the files after the rollback
    if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(p.pid), '/T', '/F']); else p.kill();
  }, LIMIT_MS);
  return new Promise(res => p.on('close', code => {
    clearTimeout(timer);
    if (result) console.log(`  ${result.trim().split('\n').slice(-3).join('\n  ')}`);
    res(code === 0 && finished);
  }));
}
