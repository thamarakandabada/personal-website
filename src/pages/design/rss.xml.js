import rss from '@astrojs/rss';
import { getDesignPosts, designItem } from '../../utils/feed-items.js';

export async function GET(context) {
  const posts = await getDesignPosts();

  return rss({
    title: 'Design - Thamara Kandabada',
    description: 'Design work and posters.',
    site: context.site,
    items: posts.map((post) => designItem(post, context.site)),
  });
}
