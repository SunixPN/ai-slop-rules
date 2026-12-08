// rules/ → dist/rules-bundle.json, the one file the app downloads (releases/latest/download/rules-bundle.json).
//   node scripts/bundle.mjs <version>
// {format: 1, version, commit, created, sha256, files: {"base/quality.md": "…", …}}. sha256 is over the files in path
// order, so the app can tell a complete download from a broken one (app/electron/learning/rules-update.ts).
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const version = Number(process.argv[2]);
if (!Number.isInteger(version) || version < 1) { console.log('usage: node scripts/bundle.mjs <version ≥ 1>'); process.exit(1); }
const walk = d => readdirSync(d).flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]);
const files = Object.fromEntries(walk('rules').map(f => [relative('rules', f).replace(/\\/g, '/'), readFileSync(f, 'utf8').replace(/\r\n/g, '\n')])
  .sort(([a], [b]) => (a < b ? -1 : 1)));
export const digest = fs => createHash('sha256').update(Object.entries(fs).map(([p, t]) => `${p}\n${t}`).join('\0')).digest('hex');
let commit = ''; try { commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch {}
mkdirSync('dist', { recursive: true });
writeFileSync('dist/rules-bundle.json', JSON.stringify({ format: 1, version, commit, created: new Date().toISOString(), sha256: digest(files), files }));
console.log(`rules v${version}: ${Object.keys(files).length} files`);
