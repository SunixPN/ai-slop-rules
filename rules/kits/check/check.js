// Project check: prints failures and a count only; the full output is in the log file it names.
//   node scripts/check.js [--verbose] [--only=name,name]
const { spawn, spawnSync } = require('node:child_process');
const { mkdtempSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');

// first: a step's own file may require('../check.js').sh
module.exports = { main, sh };

// ---- the project's steps: replace the examples
const steps = [
  // parallel: only for steps that share nothing they change (database, settings, files, ports)
  { name: 'types', run: 'npx tsc --noEmit', parallel: true },
  { name: 'tests', run: 'npm test', parallel: true },
  // { name: 'stack', run: 'docker compose up -d --wait', stop: true },
  // { name: 'catalog', run: require('./checks/catalog.js') },
  { name: 'home', run: async ok => {
    const r = await fetch(process.env.SITE_URL || 'http://127.0.0.1:3000/', { signal: AbortSignal.timeout(15000) });
    ok(r.status === 200, 'home page answers', `expected 200, got ${r.status}`);
  } },
];

// ---- the runner: keep as is
const TAIL = 30, TIMEOUT = 10 * 60_000, TOGETHER = 3;
const verbose = process.argv.includes('--verbose');
const only = process.argv.find(a => a.startsWith('--only='))?.slice(7).toLowerCase().split(',').map(x => x.trim()).filter(Boolean);

/** a shell command that does not stop the steps running beside it → { status, text, error } */
function sh(command, { timeout = TIMEOUT, env } = {}) {
  return new Promise(done => {
    const child = spawn(command, { shell: true, cwd: resolve(__dirname, '..'), windowsHide: true, detached: process.platform !== 'win32',
      stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...env } });
    const parts = [];
    let error, over = false;
    const end = status => { if (over) return; over = true; clearTimeout(timer); done({ status, error, text: Buffer.concat(parts).toString('utf8').trimEnd() }); };
    // the shell and everything it started, only this command's own tree
    const timer = setTimeout(() => {
      error = `no answer in ${Math.round(timeout / 1000)} s, stopped`;
      if (process.platform === 'win32') spawnSync('taskkill', ['/T', '/F', '/PID', String(child.pid)], { windowsHide: true });
      else try { process.kill(-child.pid, 'SIGKILL'); } catch {}
      child.stdout.destroy(); child.stderr.destroy();
      end(null);
    }, timeout);
    child.stdout.on('data', x => parts.push(x));
    child.stderr.on('data', x => parts.push(x));
    child.on('error', e => { error = e.message; end(null); });
    child.on('close', end);
  });
}

/** one step; its lines are kept and printed when its turn comes, so that steps side by side do not mix */
async function runStep(step) {
  const lines = [], started = Date.now();
  let passed = 0, failed = 0;
  const ok = (good, what, detail = '') => {
    if (good) passed++; else failed++;
    lines.push([`${good ? 'OK  ' : 'FAIL'} ${step.name}: ${what}${!good && detail ? ` — ${detail}` : ''}`, !good]);
    return !!good;
  };
  if (typeof step.run === 'string') {
    const r = await sh(step.run);
    if (r.text) lines.push([r.text, false]);
    if (!ok(r.status === 0, step.run, r.error ?? `exit ${r.status}`) && r.text && !verbose)
      lines.push([r.text.split(/\r?\n/).slice(-TAIL).map(l => `     ${l.slice(0, 300)}`).join('\n'), true]);
  } else {
    try { await step.run(ok); if (!passed && !failed) ok(false, 'the step checked nothing'); }
    catch (e) { ok(false, 'the step crashed', e?.message ?? String(e)); lines.push([e?.stack ?? '', false]); }
  }
  return { step, lines, passed, failed, s: Math.round((Date.now() - started) / 1000) };
}

async function main(list) {
  const log = [], started = Date.now(), times = [];
  let passed = 0, failed = 0;
  const say = (line, show) => { log.push(line); if (show || verbose) console.log(line); };
  const chosen = list.filter(s => !only || only.some(o => s.name.toLowerCase().includes(o)));
  for (let i = 0; i < chosen.length;) {
    // neighbours marked `parallel` go together; a `stop` step and an unmarked one always go alone
    const side = s => s && s.parallel && !s.stop;
    let end = i + 1;
    if (side(chosen[i])) while (side(chosen[end])) end++;
    const group = chosen.slice(i, end), results = [];
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(TOGETHER, group.length) }, async () => {
      while (next < group.length) { const k = next++; results[k] = await runStep(group[k]); }
    }));
    for (const r of results) {
      for (const [line, show] of r.lines) say(line, show);
      passed += r.passed; failed += r.failed; times.push(r);
    }
    if (group[0].stop && results[0].failed) { say(`stopped: nothing after «${group[0].name}» can be checked`, true); break; }
    i = end;
  }
  if (!chosen.length) { failed++; say(`FAIL no step matches --only=${only}`, true); }
  const total = Math.round((Date.now() - started) / 1000);
  if (total > 60) say(`slowest: ${times.sort((a, b) => b.s - a.s).slice(0, 3).map(r => `${r.step.name} ${r.s} s`).join(', ')}`, true);
  const file = join(mkdtempSync(join(tmpdir(), 'check-')), 'check.log');
  writeFileSync(file, log.join('\n'));
  console.log(`${passed} passed, ${failed} failed (${total} s), log: ${file}`);
  process.exitCode = failed ? 1 : 0;
}
if (require.main === module) main(steps);
