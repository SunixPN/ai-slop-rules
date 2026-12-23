// A tiny GitHub REST client (GITHUB_TOKEN: the runner's in the workflows, the owner's git login in review.mjs; no dependencies).
const API = 'https://api.github.com';
export const repo = process.env.GITHUB_REPOSITORY ?? '';

export async function gh(method, path, body) {
  const r = await fetch(API + path.replace('{repo}', repo), {
    method,
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'lampa-myd-rules' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (r.status === 204) return null;
  const j = await r.json().catch(() => null);
  if (!r.ok && r.status !== 422) throw new Error(`${method} ${path}: ${r.status} ${JSON.stringify(j)?.slice(0, 300)}`);
  return j;
}

const COLORS = { candidate: '0e8a16', rejected: 'b60205', duplicate: 'cfd3d7', 'in-pr': '1d76db', confirmed: 'fbca04' };
const made = new Set();
/** labels are created on first use */
export async function label(issue, name) {
  if (!made.has(name)) { await gh('POST', '/repos/{repo}/labels', { name, color: COLORS[name] ?? 'ededed' }); made.add(name); } // 422 = exists
  await gh('POST', `/repos/{repo}/issues/${issue}/labels`, { labels: [name] });
}
export const unlabel = (issue, name) => gh('DELETE', `/repos/{repo}/issues/${issue}/labels/${encodeURIComponent(name)}`).catch(() => {});
export const comment = (issue, body) => gh('POST', `/repos/{repo}/issues/${issue}/comments`, { body });
export const close = (issue, reason = 'not_planned') => gh('PATCH', `/repos/{repo}/issues/${issue}`, { state: 'closed', state_reason: reason });
/** issue search (indexing lags a little behind new issues: fine for rate limits and duplicates) */
export const search = async q => (await gh('GET', `/search/issues?per_page=100&q=${encodeURIComponent(`repo:${repo} is:issue ${q}`)}`))?.items ?? [];
