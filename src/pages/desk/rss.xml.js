import rss from '@astrojs/rss';
import { getDeskPosts, deskItem } from '../../utils/feed-items.js';

export async function GET(context) {
  const posts = await getDeskPosts();

  return rss({
    title: 'Desk - Thamara Kandabada',
    description: 'Workspace setup updates.',
    site: context.site,
    items: posts.map((post) => deskItem(post, context.site)),
  });
}
