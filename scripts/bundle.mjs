// rules/ → the files the app downloads from releases/latest/download/:
//   dist/rules-bundle-2.json  format 2: every file, the starter kits' code (kits/**.css|js|html|svg) included — apps from
//                             2026-12-09 on;
//   dist/rules-bundle.json    format 1: only .md and .json — older apps refuse any other path, so they keep updating.
//   node scripts/bundle.mjs <version>
// {format, version, commit, created, sha256, files: {"base/quality.md": "…", …}}. sha256 is over the files in path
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
const created = new Date().toISOString();
const legacy = Object.fromEntries(Object.entries(files).filter(([p]) => /\.(md|json)$/i.test(p)));
writeFileSync('dist/rules-bundle-2.json', JSON.stringify({ format: 2, version, commit, created, sha256: digest(files), files }));
writeFileSync('dist/rules-bundle.json', JSON.stringify({ format: 1, version, commit, created, sha256: digest(legacy), files: legacy }));
console.log(`rules v${version}: ${Object.keys(files).length} files (format 1 for older apps: ${Object.keys(legacy).length})`);
