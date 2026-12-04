/**
 * Real GitHub contribution calendar via the GraphQL API.
 * Requires GITHUB_TOKEN (a fine-grained token with no extra scopes is enough for public data).
 * The REST profile/repos data is fetched by the browser directly; only this needs a token.
 */
const cache = new Map();
const TTL = 60 * 60 * 1000;

export class GitHubError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function getContributions(env = process.env) {
  const user = env.GITHUB_USERNAME || 'Neelabh-Sharma';
  // Not an error: the client falls back to the public events heatmap.
  if (!env.GITHUB_TOKEN) return { user, available: false, reason: 'GITHUB_TOKEN is not configured on the server.' };
  const hit = cache.get(user);
  if (hit && Date.now() - hit.at < TTL) return hit.data;

  const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'neelabh-os' },
    body: JSON.stringify({ query, variables: { login: user } }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new GitHubError(502, `GitHub GraphQL responded with ${res.status}.`);
  const json = await res.json();
  const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) throw new GitHubError(502, json?.errors?.[0]?.message || 'No contribution data returned.');
  const data = {
    user,
    total: cal.totalContributions,
    days: cal.weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))),
    fetchedAt: Date.now(),
  };
  cache.set(user, { at: Date.now(), data });
  return data;
}
