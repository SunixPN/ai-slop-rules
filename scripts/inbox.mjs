// A new issue → the code filter. Runs on every opened issue (workflows/inbox.yml), without any model:
//   not a lesson (no marker)  → left alone (the owner's own issues);
//   fails the filter          → comment with the reasons, label «rejected», closed;
//   too many from one install → same (10 a day);
//   the same lesson again     → «+1» on the first one (label «confirmed»), this one closed as a duplicate;
//   passes                    → label «candidate»: it waits for the owner's review (scripts/review.mjs on the owner's computer).
import { readFileSync } from 'node:fs';
import { checkLesson, fingerprint, lessonFromIssue } from './lesson-filter.mjs';
import { close, comment, label, search } from './gh.mjs';

const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const issue = event.issue;
const parsed = lessonFromIssue(issue.body ?? '');
const notLesson = parsed.error === 'not an Lampa MYD lesson (no marker)';
if (notLesson) console.log('not a lesson, skipped');

const reject = async (why, tag = 'rejected') => {
  await comment(issue.number, `Не прошло автоматическую проверку:\n${why.map(w => `- ${w}`).join('\n')}`);
  await label(issue.number, tag);
  await close(issue.number);
  console.log('rejected:', why.join('; '));
};

if (notLesson) { /* the owner's own issue */ }
else if (parsed.error) await reject([parsed.error]);
else {
  const c = checkLesson(parsed.lesson);
  if (!c.ok) await reject(c.errors);
  else {
    const fp = await fingerprint(c.lesson);
    // the same rolling 24 hours as the app (lessons.ts): counting from a calendar date reached up to 48 hours back and
    // closed honest lessons of the next day
    const day = new Date(Date.parse(issue.created_at ?? new Date().toISOString()) - 86_400_000).toISOString().slice(0, 19) + 'Z';
    const same = parsed.install ? (await search(`"install: ${parsed.install}" in:body created:>=${day}`)).filter(i => i.number !== issue.number) : [];
    const dupes = (await search(`"${fp}" in:body`)).filter(i => i.number !== issue.number && !i.labels.some(l => ['rejected', 'duplicate'].includes(l.name)));
    if (same.length >= 10) await reject(['больше 10 уроков за сутки с одной установки']);
    else if (dupes.length) {
      const first = dupes.sort((a, b) => a.number - b.number)[0];
      // the same install again proves nothing new
      const again = !!parsed.install && lessonFromIssue(first.body ?? '').install === parsed.install;
      if (!again) {
        await comment(first.number, `+1: тот же урок пришёл ещё раз (#${issue.number}), это подтверждение.`);
        await label(first.number, 'confirmed');
      }
      await comment(issue.number, `Такой урок уже есть: #${first.number}.${again ? '' : ' Засчитан как подтверждение.'}`);
      await label(issue.number, 'duplicate');
      await close(issue.number);
      console.log('duplicate of', first.number);
    } else {
      await label(issue.number, 'candidate');
      console.log('candidate', fp);
    }
  }
}
