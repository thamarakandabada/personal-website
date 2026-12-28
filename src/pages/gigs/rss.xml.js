import rss from '@astrojs/rss';
import { getGigPosts, gigItem } from '../../utils/feed-items.js';

export async function GET(context) {
  const posts = await getGigPosts();

  return rss({
    title: 'Gigs - Thamara Kandabada',
    description: 'Concert and gig logs.',
    site: context.site,
    items: posts.map((post) => gigItem(post, context.site)),
  });
}
