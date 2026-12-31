import rss from '@astrojs/rss';
import {
  getNotebookPosts, notebookItem,
  getGigPosts, gigItem,
  getDeskPosts, deskItem,
  getDesignPosts, designItem,
} from '../utils/feed-items.js';

// The individual feeds carry the full archive
const MAX_ITEMS = 50;

const sources = [
  { label: 'Notebook', path: '/notebook/', getPosts: getNotebookPosts, toItem: notebookItem },
  { label: 'Gigs', path: '/gigs/', getPosts: getGigPosts, toItem: gigItem },
  { label: 'Desk', path: '/desk/', getPosts: getDeskPosts, toItem: deskItem },
  { label: 'Design', path: '/design/', getPosts: getDesignPosts, toItem: designItem },
];

export async function GET(context) {
  const items = await Promise.all(
    sources.map(async ({ label, path, getPosts, toItem }) =>
      (await getPosts()).map((post) => {
        const item = toItem(post, context.site);
        // Many readers hide categories, so show the content type in the body too
        const sourceHtml = `<p>Posted in <a href="${new URL(path, context.site).href}">${label}</a></p>`;
        return {
          ...item,
          // Label each item with its content type so readers can filter on it
          categories: [label, ...(item.categories ?? [])],
          content: `${sourceHtml}${item.content}`,
        };
      })
    )
  );

  return rss({
    title: 'All Updates - Thamara Kandabada',
    description: 'The latest from my notebook, gigs, desk, and design feeds.',
    site: context.site,
    items: items
      .flat()
      .sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf())
      .slice(0, MAX_ITEMS),
  });
}
