// Checks of the rules folder, by code: after the review (strict), on every pull request, before publishing.
//   node scripts/check-rules.mjs [--base <git ref>] [--allow-protected]
// 1. manifest.json is valid; every file the assembly needs exists;
// 2. every file within its byte budget (manifest.budgets);
// 3. no file named like a CLI instruction file (claude.md / agents.md / gemini.md: Windows ignores case);
// with --base (a review or a pull request):
// 4. protected files unchanged (base/security.md, manifest.json) unless --allow-protected (a human's own PR);
// 5. a small change: ≤ 60 changed lines per file, ≤ 300 in total; new or removed files only in knowledge/;
// 6. no secrets, personal data, injections or blobs in the added lines.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { scanRulesText } from './lesson-filter.mjs';

const ROOT = 'rules';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const base = arg('--base');
const allowProtected = process.argv.includes('--allow-protected');
const errs = [];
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
  let total = 0;
  for (const line of git('diff', '--numstat', base, '--', ROOT).trim().split('\n').filter(Boolean)) {
    const [a, d, f] = line.split('\t');
    const n = (Number(a) || 0) + (Number(d) || 0);
    total += n;
    if (n > 60) bad(`${f}: ${n} changed lines (at most 60 per file in one review)`);
  }
  if (total > 300) bad(`${total} changed lines in total (at most 300 in one review)`);
  for (const line of git('diff', '--name-status', base, '--', ROOT).trim().split('\n').filter(Boolean)) {
    const [st, f] = line.split('\t');
    if (/^[AD]/.test(st) && !f.startsWith(`${ROOT}/knowledge/`)) bad(`${f}: files are added or removed only in knowledge/`);
    if (/^A/.test(st) && !/\.md$/.test(f)) bad(`${f}: only .md files`);
  }
  const added = git('diff', '-U0', base, '--', ROOT).split('\n').filter(l => l.startsWith('+') && !l.startsWith('+++')).join('\n');
  for (const w of scanRulesText(added)) bad(`the added lines contain ${w}`);
}

if (errs.length) { console.log('FAIL\n' + errs.map(e => `- ${e}`).join('\n')); process.exit(1); }
console.log(`rules ok: ${files.length} files${base ? `, change against ${base} within limits` : ''}`);
