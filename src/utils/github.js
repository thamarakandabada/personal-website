// Commit lookups for pages that show when they were last updated.
// The token raises GitHub's rate limit from 60 to 5,000 requests an hour.
const COMMITS_API = 'https://api.github.com/repos/thamarakandabada/personal-website/commits';
const token = import.meta.env.GITHUB_TOKEN;

export const fetchCommits = (query) =>
  fetch(`${COMMITS_API}?${query}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

/**
 * Date of the last commit to a file, e.g. "28 Dec 2026".
 * Never throws: a failed request shows "Unknown" rather than failing the deploy.
 */
export async function getLastUpdated(path) {
  try {
    const response = await fetchCommits(`path=${path}&per_page=1`);
    if (!response.ok) throw new Error(`GitHub API: ${response.status} ${response.statusText}`);
    const [latest] = await response.json();
    return new Date(latest.commit.author.date).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    console.error(`[github] could not get the last commit for ${path}:`, error);
    return 'Unknown';
  }
}
