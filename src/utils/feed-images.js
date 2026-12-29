// Feeds render raw markdown with markdown-it, which bypasses Astro's image
// pipeline. This maps each source image to the /_astro/... URL Astro emits.
const images = import.meta.glob(
  '/src/content/{notebook,gigs,desk,design}/**/*.{avif,gif,jpeg,jpg,png,webp,AVIF,GIF,JPEG,JPG,PNG,WEBP}',
  { eager: true, import: 'default' }
);

/**
 * Rewrite relative image paths in rendered markdown to absolute URLs.
 * @param {string} html Rendered markdown body
 * @param {{ filePath?: string }} post Collection entry the body came from
 * @param {string} postUrl Absolute URL of the post, used for any other relative path
 */
export function resolveFeedImages(html, post, postUrl) {
  return html.replace(/src="([^"]+)"/g, (match, src) => {
    // Leave external URLs alone (e.g. Wikimedia links)
    if (/^(https?:|data:|\/\/)/.test(src)) return match;

    // Image paths are relative to the markdown file, not to the post's URL
    const sourcePath = decodeURIComponent(new URL(src, `file:///${post.filePath}`).pathname);
    const path = images[sourcePath]?.src ?? src;
    return `src="${new URL(path, postUrl).href}"`;
  });
}

/**
 * Make relative and root-relative links absolute, as not every reader resolves them.
 * @param {string} html Rendered markdown body
 * @param {string} postUrl Absolute URL of the post
 */
export function resolveFeedLinks(html, postUrl) {
  return html.replace(/href="([^"]+)"/g, (match, href) => {
    // Leave absolute URLs and mailto: links alone
    if (/^([a-z][a-z\d+.-]*:|\/\/)/i.test(href) || !URL.canParse(href, postUrl)) return match;
    return `href="${new URL(href, postUrl).href}"`;
  });
}

// Embed players, and how to turn each one's URL into its public page
const EMBEDS = [
  [/^https:\/\/www\.youtube\.com\/embed\/([\w-]+).*/, 'https://www.youtube.com/watch?v=$1', 'Watch on YouTube'],
  [/^https:\/\/widget\.deezer\.com\/widget\/\w+\/(\w+\/\d+).*/, 'https://www.deezer.com/$1', 'Listen on Deezer'],
  [/^https:\/\/embed\.music\.apple\.com\/([^?]+).*/, 'https://music.apple.com/$1', 'Listen on Apple Music'],
  [/^https:\/\/open\.spotify\.com\/embed\/([^?]+).*/, 'https://open.spotify.com/$1', 'Listen on Spotify'],
  [/^https:\/\/creators\.spotify\.com\/(.+?)\/embed\/([^?]+).*/, 'https://creators.spotify.com/$1/$2', 'Listen on Spotify'],
];

/**
 * Swap embeds for plain links, as feeds can't include iframes or scripts.
 * @param {string} html Rendered markdown body
 */
export function resolveFeedEmbeds(html) {
  return html
    .replace(/<iframe\b([^>]*)>\s*<\/iframe>/g, (match, attributes) => {
      const src = attributes.match(/\ssrc="([^"]+)"/)?.[1];
      if (!src) return match;
      const [pattern, page, label] = EMBEDS.find(([pattern]) => pattern.test(src)) ?? [/$^/, '', 'View embedded content'];
      // Deezer gives every player the same placeholder title
      const title = attributes.match(/\stitle="([^"]+)"/)?.[1].replace(/^deezer-widget$/, '');
      return `<p><a href="${src.replace(pattern, page)}">${label}${title ? `: ${title}` : ''}</a></p>`;
    })
    .replace(
      /<div class="strava-embed-placeholder"[^>]*\sdata-embed-id="(\d+)"[^>]*><\/div>/g,
      '<p><a href="https://www.strava.com/activities/$1">View activity on Strava</a></p>'
    );
}
