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
