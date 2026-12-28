import rss from '@astrojs/rss';
import { getNotebookPosts, notebookItem } from '../../../../utils/feed-items.js';

// Keys match the section page URLs, e.g. /notebook/sections/everything-else
const sectionMap = {
  'life': 'Life',
  'the-universe': 'The Universe',
  'everything-else': 'Everything Else',
  'stream': 'Stream'
};

export async function getStaticPaths() {
  return Object.keys(sectionMap).map((section) => ({
    params: { section },
  }));
}

export async function GET(context) {
  const targetSection = sectionMap[context.params.section];
  const posts = (await getNotebookPosts()).filter((post) => post.data.sections.includes(targetSection));

  return rss({
    title: `Notebook (${targetSection}) - Thamara Kandabada`,
    description: `Latest posts in the ${targetSection} section.`,
    site: context.site,
    items: posts.map((post) => notebookItem(post, context.site, { showReference: false })),
  });
}
