import type { APIRoute } from 'astro';

const aiCrawlers = [
  'AI2Bot',
  'Amazonbot',
  'Applebot-Extended',
  'Bytespider',
  'CCBot',
  'Claude-SearchBot',
  'ClaudeBot',
  'cohere-training-data-crawler',
  'Diffbot',
  'Google-Extended',
  'GPTBot',
  'ImagesiftBot',
  'meta-externalagent',
  'OAI-SearchBot',
  'omgili',
  'PanguBot',
  'PerplexityBot',
  'Timpibot',
];

const getRobotsTxt = (sitemapURL: URL) => `\
# AI crawlers
${aiCrawlers.map((bot) => `User-agent: ${bot}`).join('\n')}
Disallow: /

# Everyone else
User-agent: *
Allow: /

Sitemap: ${sitemapURL.href}
`;

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL('sitemap-index.xml', site);
  return new Response(getRobotsTxt(sitemapURL));
};
