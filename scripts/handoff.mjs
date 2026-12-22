// What code does between the curator and the judge, and after the judge (review.mjs, judge-test.mjs).
import { execFileSync, spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';

/** Files changed outside rules/. Claude may edit only the rules: a changed script would run next with the owner's GitHub token */
export function strayChanges(cwd = process.cwd()) {
  return execFileSync('git', ['-c', 'core.quotepath=off', 'status', '--porcelain', '--untracked-files=all'], { cwd, encoding: 'utf8' })
    .split('\n').filter(Boolean).flatMap(l => l.slice(3).split(' -> ')).filter(f => !f.startsWith('rules/'));
}

/** The judge's input, made by git and code, not by the curator: the exact diff, the files before it, the code checks */
export function prepareJudge(cwd = process.cwd()) {
  const git = (args, input) => execFileSync('git', args, { cwd, encoding: 'utf8', input, maxBuffer: 32 << 20 });
  git(['add', '--intent-to-add', '--', 'rules']); // new files are part of the diff too
  const diff = git(['-c', 'core.quotepath=off', 'diff', '-U3', '--', 'rules']);
  writeFileSync(`${cwd}/review/out/changes.diff`, diff || 'The curator changed no files.\n');
  rmSync(`${cwd}/review/out/before`, { recursive: true, force: true });
  for (const f of git(['-c', 'core.quotepath=off', 'diff', '--name-only', '--diff-filter=MD', '--', 'rules']).split('\n').filter(Boolean)) {
    git(['checkout-index', '-f', '--prefix=review/out/before/', '--', f]);
  }
  const r = spawnSync(process.execPath, ['scripts/check-rules.mjs', '--base', 'HEAD'], { cwd, encoding: 'utf8' });
  writeFileSync(`${cwd}/review/out/checks.txt`, `${r.stdout}${r.stderr}`);
  return { changed: !!diff };
}
