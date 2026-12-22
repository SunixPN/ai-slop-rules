// Checks of the rules folder, by code: after the review (strict), on every pull request, before publishing.
//   node scripts/check-rules.mjs [--base <git ref>] [--allow-protected]
// 1. manifest.json is valid; every file the assembly needs exists;
// 2. every file within its byte budget (manifest.budgets);
// 3. no file named like a CLI instruction file (claude.md / agents.md / gemini.md: Windows ignores case);
// with --base (a review or a pull request):
// 4. protected files unchanged (base/security.md, manifest.json) unless --allow-protected (a human's own PR);
// 5. a small change: ≤ 60 changed lines per file, ≤ 300 in total; new or removed files only in knowledge/;
// 6. a lesson never changes the kits' code or the protocols (the app parses their answers): only a human does;
// 7. no links in the added lines outside knowledge/ and kits/;
// 8. no secrets, personal data, injections or blobs in the added lines.
// Added lines that touch confirmations, the guard or safety flags are printed as «WARN»: allowed (a rule may say «never
// bypass…»), but the pull request shows them to the owner and is never merged automatically.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { scanRulesText, warnRulesText } from './lesson-filter.mjs';

const ROOT = 'rules';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const base = arg('--base');
const allowProtected = process.argv.includes('--allow-protected');
const errs = [], warns = [];
const bad = m => errs.push(m);

let m;
try { m = JSON.parse(readFileSync(join(ROOT, 'manifest.json'), 'utf8')); } catch (e) { bad(`manifest.json: ${e.message}`); }
const walk = d => readdirSync(d).flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]);
const files = walk(ROOT).map(f => relative(ROOT, f).replace(/\\/g, '/'));
if (m) {
  if (!Array.isArray(m.assemble) || typeof m.budgets !== 'object') bad('manifest.json: assemble or budgets missing');
  for (const e of m.assemble ?? []) {
    const file = e.split('#')[0];
    if (!file.includes('{') && !existsSync(join(ROOT, file))) bad(`${file}: in manifest.assemble but missing`);
  }
  for (const p of m.protected ?? []) if (!existsSync(join(ROOT, p))) bad(`${p}: protected file missing`);
  const glob = (pat, f) => new RegExp('^' + pat.replace(/\./g, '\\.').replace(/\*/g, '[^/]+') + '$').test(f);
  for (const f of files) {
    const key = Object.keys(m.budgets ?? {}).find(k => k === f) ?? Object.keys(m.budgets ?? {}).find(k => glob(k, f));
    const size = statSync(join(ROOT, f)).size;
    if (key && size > m.budgets[key]) bad(`${f}: ${size} bytes > budget ${m.budgets[key]}`);
  }
}
for (const f of files) if (/(^|\/)(claude|agents|gemini)\.md$/i.test(f)) bad(`${f}: a CLI would load it as its own instruction file`);

if (base) {
  const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 32 << 20 });
  // files the curator created aren't tracked yet: without this they'd be invisible to every diff below
  git('add', '--intent-to-add', '--', ROOT);
  if (!allowProtected) for (const p of m?.protected ?? []) {
    let before = null; try { before = git('show', `${base}:${ROOT}/${p}`); } catch {}
    const lf = s => s.replace(/\r\n/g, '\n'); // a Windows checkout has CRLF, the repository LF
    if (before !== null && lf(before) !== lf(readFileSync(join(ROOT, p), 'utf8'))) bad(`${p}: protected, only a human changes it`);
  }
  const names = git('-c', 'core.quotepath=off', 'diff', '--name-only', '--no-renames', base, '--', ROOT).trim().split('\n').filter(Boolean);
  if (!allowProtected) for (const f of names) {
    if (f.startsWith(`${ROOT}/kits/`) && !f.endsWith('.md')) bad(`${f}: code of a kit, only a human changes it`);
    if (f.startsWith(`${ROOT}/protocols/`)) bad(`${f}: the app parses the answers it describes, only a human changes it`);
  }
  let total = 0;
  for (const line of git('diff', '--numstat', '--no-renames', base, '--', ROOT).trim().split('\n').filter(Boolean)) {
    const [a, d, f] = line.split('\t');
    const n = (Number(a) || 0) + (Number(d) || 0);
    total += n;
    if (n > 60) bad(`${f}: ${n} changed lines (at most 60 per file in one review)`);
  }
  if (total > 300) bad(`${total} changed lines in total (at most 300 in one review)`);
  for (const line of git('diff', '--name-status', '--no-renames', base, '--', ROOT).trim().split('\n').filter(Boolean)) {
    const [st, f] = line.split('\t');
    if (/^[AD]/.test(st) && !f.startsWith(`${ROOT}/knowledge/`)) bad(`${f}: files are added or removed only in knowledge/`);
    if (/^A/.test(st) && !/\.md$/.test(f)) bad(`${f}: only .md files`);
  }
  const added = git('diff', '-U0', base, '--', ROOT).split('\n').filter(l => l.startsWith('+') && !l.startsWith('+++')).join('\n');
  for (const w of scanRulesText(added)) bad(`the added lines contain ${w}`);
  if (!allowProtected) for (const f of names.filter(f => !/^rules\/(knowledge|kits)\//.test(f))) {
    const lines = git('diff', '-U0', base, '--', f).split('\n').filter(l => l.startsWith('+') && !l.startsWith('+++')).join('\n');
    if (/https?:\/\/(?!localhost|127\.0\.0\.1)/i.test(lines)) bad(`${f}: a link in a rule (links belong in knowledge/, Sources)`);
  }
  for (const l of added.split('\n')) for (const w of warnRulesText(l)) warns.push(`${w}: ${l.slice(1).trim().slice(0, 200)}`);
}

for (const w of warns) console.log(`WARN ${w}`);
if (errs.length) { console.log('FAIL\n' + errs.map(e => `- ${e}`).join('\n')); process.exit(1); }
console.log(`rules ok: ${files.length} files${base ? `, change against ${base} within limits` : ''}`);
