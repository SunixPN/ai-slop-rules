// Project check: prints failures and a count only; the full output is in the log file it names.
//   node scripts/check.js [--verbose] [--only=name]
const { spawnSync } = require('node:child_process');
const { mkdtempSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');

// ---- the project's steps: replace the examples
const steps = [
  { name: 'types', run: 'npx tsc --noEmit' },
  { name: 'tests', run: 'npm test' },
  // { name: 'stack', run: 'docker compose up -d --wait', stop: true },
  // { name: 'catalog', run: require('./checks/catalog.js') },
  { name: 'home', run: async ok => {
    const r = await fetch(process.env.SITE_URL || 'http://127.0.0.1:3000/', { signal: AbortSignal.timeout(15000) });
    ok(r.status === 200, 'home page answers', `expected 200, got ${r.status}`);
  } },
];

// ---- the runner: keep as is
const TAIL = 30, TIMEOUT = 10 * 60_000;
const verbose = process.argv.includes('--verbose');
const only = process.argv.find(a => a.startsWith('--only='))?.slice(7).toLowerCase();

async function main(list) {
  const log = [], started = Date.now();
  let passed = 0, failed = 0, ran = 0;
  const say = (line, show) => { log.push(line); if (show || verbose) console.log(line); };
  for (const step of list) {
    if (only && !step.name.toLowerCase().includes(only)) continue;
    ran++;
    const before = failed;
    const ok = (good, what, detail = '') => {
      if (good) passed++; else failed++;
      say(`${good ? 'OK  ' : 'FAIL'} ${step.name}: ${what}${!good && detail ? ` — ${detail}` : ''}`, !good);
      return !!good;
    };
    if (typeof step.run === 'string') {
      const r = spawnSync(step.run, { shell: true, cwd: resolve(__dirname, '..'), encoding: 'utf8', windowsHide: true, timeout: TIMEOUT, maxBuffer: 64 << 20 });
      const text = `${r.stdout ?? ''}${r.stderr ?? ''}`.trimEnd();
      say(text, false);
      if (!ok(r.status === 0, step.run, r.error ? r.error.message : `exit ${r.status}`) && text && !verbose)
        console.log(text.split(/\r?\n/).slice(-TAIL).map(l => `     ${l.slice(0, 300)}`).join('\n'));
    } else {
      const count = passed + failed;
      try { await step.run(ok); if (passed + failed === count) ok(false, 'the step checked nothing'); }
      catch (e) { ok(false, 'the step crashed', e.message); log.push(e.stack ?? ''); }
    }
    if (step.stop && failed > before) { say(`stopped: nothing after «${step.name}» can be checked`, true); break; }
  }
  if (!ran) { failed++; say(`FAIL no step matches --only=${only}`, true); }
  const file = join(mkdtempSync(join(tmpdir(), 'check-')), 'check.log');
  writeFileSync(file, log.join('\n'));
  console.log(`${passed} passed, ${failed} failed (${Math.round((Date.now() - started) / 1000)} s), log: ${file}`);
  process.exitCode = failed ? 1 : 0;
}
if (require.main === module) main(steps);
module.exports = { main };
