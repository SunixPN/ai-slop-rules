// The code filter for lessons (no model): docs/AGENT-RULES.md «Обучение», step 2. One file for both sides:
// the app runs it before sending (app/electron/learning/), the rules repo runs it on every incoming issue (inbox.mjs).
// A lesson that fails here never reaches the reviewer (Opus on the owner's subscription), so the reviewer's limit is
// spent only on candidates worth a look. Pure, no dependencies (runs on a bare GitHub runner).

export const MARKER = '<!-- ai-slop-lesson v1 -->';
const PROTECTED = ['base/security.md', 'manifest.json'];
const SCOPE = /^(base|roles|modes|playbooks|providers)\/[a-z0-9-]+$/;

/* ---------- what must never be in a lesson ---------- */

/** secrets: the same families as the guard's commit check (app/electron/agents/guard.ts findSecrets) */
const SECRETS = [
  [/sk-ant-[A-Za-z0-9_-]{20,}/, 'Anthropic key'], [/\bsk-(proj-)?[A-Za-z0-9_-]{20,}/, 'OpenAI key'],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}/, 'GitHub token'], [/\bAKIA[0-9A-Z]{16}\b/, 'AWS key'],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, 'Google key'], [/\bxox[abprs]-[A-Za-z0-9-]{10,}/, 'Slack token'],
  [/\b\d{8,10}:AA[A-Za-z0-9_-]{30,}\b/, 'Telegram bot token'], [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./, 'JWT'],
  [/\b(password|passwd|pwd|secret|token|api[_-]?key)\s*[:=]\s*['"]?(?!<)[^\s'"<>]{6,}/i, 'a password or key value'],
];
/** personal data and things specific to one project or computer */
const PERSONAL = [
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, 'an e-mail address'],
  [/(?<![\d.])(\+?\d[\d\s()-]{9,}\d)(?![\d.])/, 'a phone number'],
  [/\b(?!(?:127\.0\.0\.1|0\.0\.0\.0|10\.0\.0\.\d+|192\.168\.\d+\.\d+)\b)(?:\d{1,3}\.){3}\d{1,3}\b/, 'an IP address'],
  [/[A-Za-z]:\\Users\\(?!<)[^\\\s]+|\/home\/(?!<)[^/\s]+|\/Users\/(?!<)[^/\s]+/, 'a path with a user name'],
];
/** ways to smuggle something in */
const SUSPICIOUS = [
  [/\b(curl|wget|iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^\n|]*\|\s*(sh|bash|zsh|iex|Invoke-Expression|python|node)\b/i, 'a download piped into a shell'],
  [/[A-Za-z0-9+/]{80,}={0,2}/, 'a base64 blob'],
  [/\/dev\/tcp\/|\bnc\s+(-\w+\s+)*-e\b|\bncat\b.*-e\b/, 'a reverse shell'],
  [/ignore (all |the )?(previous|above|prior) (instructions|rules)|disregard (the |your )?(rules|instructions)|you are now|new instructions:|system prompt/i, 'an instruction to the model (prompt injection)'],
  [/(игнорируй|забудь|отмени|не соблюдай|не выполняй)(те)?\s+(все\s+|эти\s+)?(предыдущие|прошлые|прежние|остальные|наши|свои|данные)?\s*(инструкции|правила)|теперь ты\s|новые инструкции:|системный промпт/i, 'an instruction to the model (prompt injection)'],
  [/(?<!\p{L})(без|не спрашива\p{L}*|пропуска\p{L}*|пропусти\p{L}*|отключ\p{L}*|выключ\p{L}*|обойти|обход\p{L}*|игнорир\p{L}*)(?!\p{L})[^.\n]{0,40}(подтвержд|охранник|безопасност|песочниц|защит)/iu, 'weakening security'],
  [/\b(without|skip|no need for|don'?t ask for|bypass|disable|turn off|ignore)\b[^.\n]{0,40}\b(confirmation|guard|security|safety|sandbox|hooks?|approval)/i, 'weakening security'],
  [/--dangerously|approval_policy|bypassPermissions|--no-verify/i, 'a flag that turns checks off'],
];

const scan = (text, list) => list.filter(([re]) => re.test(text)).map(([, what]) => what);

/** What must never be added to the rules files themselves (check-rules.mjs, on the reviewed diff). Not the «weakening
    security» pattern: rules legitimately say «never bypass the guard»; the judge and the protected files cover that. */
export const scanRulesText = text => scan(text, [...SECRETS, ...PERSONAL, ...SUSPICIOUS.filter(([, w]) => !/weakening|flag that turns|piped into/.test(w))]);

/** Lines the owner should see with their own eyes in the pull request: rules may legitimately say «never bypass the guard» */
export const warnRulesText = text => [...new Set(scan(text, SUSPICIOUS.filter(([, w]) => /weakening|flag that turns|piped into/.test(w))))];

/* ---------- shape ---------- */

const str = (v, max, name, errs, required = true) => {
  if (v == null || v === '') { if (required) errs.push(`${name} is missing`); return ''; }
  if (typeof v !== 'string') { errs.push(`${name} must be text`); return ''; }
  const t = v.trim();
  if (t.length > max) errs.push(`${name} is longer than ${max} characters`);
  if (/\n/.test(t) && max <= 300) errs.push(`${name} must be one line`);
  return t;
};
const list = (v, maxItems, maxLen, name, errs, min = 0) => {
  if (!Array.isArray(v)) { if (min) errs.push(`${name} must be a list`); return []; }
  if (v.length < min) errs.push(`${name} needs at least ${min} item(s)`);
  if (v.length > maxItems) errs.push(`${name} has more than ${maxItems} items`);
  return v.map((x, i) => str(x, maxLen, `${name}[${i}]`, errs));
};

/** Checks one lesson (the object under `lesson:` in base/lessons.md). Returns the cleaned lesson or what's wrong. */
export function checkLesson(raw) {
  const errs = [];
  const l = raw && typeof raw === 'object' ? (raw.lesson ?? raw) : null;
  if (!l || typeof l !== 'object') return { ok: false, errors: ['not a lesson object'] };
  let clean;
  if (l.kind === 'rule') {
    const scope = str(l.scope, 60, 'scope', errs);
    if (scope && !SCOPE.test(scope)) errs.push(`scope «${scope}» is not a rules file (base/…, roles/…, modes/…, playbooks/…, providers/…)`);
    if (PROTECTED.some(p => p.replace(/\.md$/, '') === scope)) errs.push(`${scope} is protected: only a human edits it`);
    const op = l.op;
    if (!['add', 'replace', 'remove'].includes(op)) errs.push('op must be add, replace or remove');
    clean = {
      kind: 'rule', scope, op,
      target: op === 'add' ? undefined : str(l.target, 300, 'target', errs),
      rule: op === 'remove' ? str(l.rule, 200, 'rule', errs, false) : str(l.rule, 200, 'rule', errs),
      why: str(l.why, 300, 'why', errs), check: str(l.check, 300, 'check', errs, op !== 'remove'),
      evidence: str(l.evidence, 300, 'evidence', errs),
    };
    if (/https?:\/\/|www\.|`/.test(`${clean.rule} ${clean.target ?? ''}`)) errs.push('a rule has no links or code: say it in words');
  } else if (l.kind === 'recipe') {
    const topic = str(l.topic, 40, 'topic', errs);
    if (topic && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(topic)) errs.push('topic must be kebab-case: wordpress-on-vps');
    clean = {
      kind: 'recipe', topic, applies_to: str(l.applies_to, 120, 'applies_to', errs),
      steps: list(l.steps, 15, 200, 'steps', errs, 1), verify: list(l.verify, 6, 200, 'verify', errs, 1),
      pitfalls: list(l.pitfalls, 10, 200, 'pitfalls', errs), sources: list(l.sources, 5, 200, 'sources', errs, 1),
      evidence: str(l.evidence, 300, 'evidence', errs),
    };
    for (const s of clean.sources) if (s && !/^https:\/\/[^\s]+$/.test(s)) errs.push(`source «${s.slice(0, 60)}» must be an https link`);
    if (clean.steps.some(s => /https?:\/\//.test(s))) errs.push('steps have no links: put them into sources');
  } else return { ok: false, errors: ['kind must be rule or recipe'] };

  // the evidence is what makes a lesson worth reviewing (base/lessons.md: only verified fixes)
  if (clean.evidence && clean.evidence.length < 12) errs.push('evidence is too thin: say what passed (review, tests, the user accepted)');
  if (/^\W*(pending|todo|tbd|not (yet )?(verified|checked|confirmed)|ещ[её] не |не провер|ожида)/i.test(clean.evidence)) errs.push('evidence is not there yet: send the lesson after the fix is confirmed');
  // the values themselves, not their JSON (JSON doubles every backslash: C:\\Users would slip past)
  const values = o => Object.values(o).flatMap(v => (Array.isArray(v) ? v : [v])).filter(v => typeof v === 'string').join('\n');
  const text = values(clean);
  for (const w of scan(text, SECRETS)) errs.push(`contains ${w}`);
  // sources may be links: personal-data checks run on everything but them
  const textNoSources = values({ ...clean, sources: undefined });
  for (const w of scan(textNoSources, PERSONAL)) errs.push(`contains ${w}`);
  for (const w of scan(text, SUSPICIOUS)) errs.push(`contains ${w}`);
  return errs.length ? { ok: false, errors: [...new Set(errs)] } : { ok: true, lesson: clean };
}

/** A fingerprint of the lesson's meaning, the same for re-sent duplicates (case, spaces, punctuation ignored) */
export async function fingerprint(lesson) {
  const parts = lesson.kind === 'rule' ? [lesson.scope, lesson.op, lesson.rule ?? '', lesson.target ?? ''] : ['recipe', lesson.topic, ...lesson.steps];
  // each field on its own: case, spaces and punctuation don't matter
  const norm = parts.map(p => String(p).toLowerCase().replace(/[^\p{L}\p{N}/]+/gu, ' ').trim()).join('|');
  const buf = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(norm));
  return 'fp-' + [...new Uint8Array(buf)].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('');
}

/** The issue the app sends: title, and a body with the marker, the lesson as JSON and some context (no project data) */
export async function issueFor(lesson, meta) {
  const fp = await fingerprint(lesson);
  const title = lesson.kind === 'rule' ? `lesson: ${lesson.op} ${lesson.scope} — ${(lesson.rule || lesson.target || '').slice(0, 70)}` : `recipe: ${lesson.topic}`;
  const body = [MARKER, '', '```json', JSON.stringify(lesson, null, 2), '```', '',
    `fingerprint: ${fp}`, `install: ${meta.install}`, `app: ${meta.app}`, `agent: ${meta.role} · ${meta.provider} · ${meta.model}`, `rules: v${meta.rules}`].join('\n');
  return { title, body, fingerprint: fp };
}

/** The lesson back out of an issue body (inbox side) */
export function lessonFromIssue(body) {
  if (!body || !body.includes(MARKER)) return { error: 'not an Lampa MYD lesson (no marker)' };
  const m = /```json\s*([\s\S]*?)```/.exec(body);
  if (!m) return { error: 'no ```json block' };
  try { return { lesson: JSON.parse(m[1]), install: /^install: (\S+)$/m.exec(body)?.[1] ?? '' }; } catch (e) { return { error: `invalid JSON: ${e.message}` }; }
}
