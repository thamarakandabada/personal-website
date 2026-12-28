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
  { label: 'Notebook', getPosts: getNotebookPosts, toItem: notebookItem },
  { label: 'Gigs', getPosts: getGigPosts, toItem: gigItem },
  { label: 'Desk', getPosts: getDeskPosts, toItem: deskItem },
  { label: 'Design', getPosts: getDesignPosts, toItem: designItem },
];

export async function GET(context) {
  const items = await Promise.all(
    sources.map(async ({ label, getPosts, toItem }) =>
      (await getPosts()).map((post) => {
        const item = toItem(post, context.site);
        // Label each item with its content type so readers can filter on it
        return { ...item, categories: [label, ...(item.categories ?? [])] };
      })
    )
  );

  return rss({
    title: 'All Updates - Thamara Kandabada',
    description: 'The latest from my notebook, gigs, desk, and design pages.',
    site: context.site,
    items: items
      .flat()
      .sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf())
      .slice(0, MAX_ITEMS),
  });
}
