import rss from '@astrojs/rss';
import { getNotebookPosts, notebookItem } from '../../utils/feed-items.js';

export async function GET(context) {
  const posts = await getNotebookPosts();

  return rss({
    title: 'Notebook - Thamara Kandabada',
    description: 'Generalist. Tinkerer.',
    site: context.site,
    items: posts.map((post) => notebookItem(post, context.site)),
  });
}
