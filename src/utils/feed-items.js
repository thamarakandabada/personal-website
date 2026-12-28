// Builds RSS items for each content type, so the individual feeds and the
// combined feed (/rss.xml) always share the same markup.
import { getCollection } from 'astro:content';
import sanitizeHtml from 'sanitize-html';
import MarkdownIt from 'markdown-it';
import { resolveFeedImages } from './feed-images.js';

const parser = new MarkdownIt({ html: true });

// Posts that should appear in feeds
export const getNotebookPosts = () => getCollection('notebook', ({ data }) => !data.draft);
export const getGigPosts = () => getCollection('gigs', ({ data }) => !data.upcoming);
export const getDeskPosts = () => getCollection('desk');
export const getDesignPosts = () => getCollection('design');

const renderBody = (post, postUrl) =>
  resolveFeedImages(parser.render(post.body || ''), post, postUrl);

const renderFeaturedImage = ({ imageUrl, imageAlt, imageCaption }, siteUrl) =>
  imageUrl
    ? `<figure>
        <img src="${new URL(imageUrl.src, siteUrl).href}" alt="${imageAlt || ''}" />
        ${imageCaption ? `<figcaption>${imageCaption}</figcaption>` : ''}
      </figure>`
    : '';

const renderSubtitle = (description) =>
  description ? `<p><em>${description}</em></p><hr>` : '';

// Ensures valid XML for RSS clients and Webmention.io
const sanitize = (html) =>
  sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'figure', 'figcaption', 'hr', 'div']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ['src', 'alt', 'title', 'width', 'height'],
      div: ['class'], // Keeps md-grid photo galleries intact in readers that support it
    },
  });

export function notebookItem(post, siteUrl, { showReference = true } = {}) {
  const { title, pubDate, description, topics } = post.data;
  const link = `/notebook/${post.id}/`;
  const postUrl = new URL(link, siteUrl).href;

  // Rebuild the sections the page layouts add around the markdown body
  const topicsHtml = topics?.length
    ? `<p><strong>Topics:</strong> ${topics.map((topic) => {
        const topicPath = `/notebook/topics/${topic.toLowerCase().replace(/\s+/g, '-')}/`;
        return `<a href="${new URL(topicPath, siteUrl).href}">${topic}</a>`;
      }).join(', ')}</p>`
    : '';

  // Keep this wording in sync with src/components/PostReference.astro
  const referenceHtml = `<p><strong>Reference this post:</strong> When referencing this post, I prefer to be called Thamara, Thamara Kandabada, or Thamara's Notebook.</p>
    <p><strong>Permalink:</strong> <a href="${postUrl}">${postUrl}</a></p>`;

  const footerHtml = showReference ? `<hr>${topicsHtml}${referenceHtml}` : '';

  return {
    title,
    pubDate,
    description,
    link,
    categories: topics,
    content: sanitize(`${renderFeaturedImage(post.data, siteUrl)}${renderSubtitle(description)}${renderBody(post, postUrl)}${footerHtml}`),
  };
}

export function gigItem(post, siteUrl) {
  const { title, date, description, venue, city, support } = post.data;
  const link = `/gigs/${post.id}/`;
  const postUrl = new URL(link, siteUrl).href;

  const metaHtml = `<p><em>At ${venue} (${city})</em></p>`;
  const supportHtml = support ? `<p>${support}</p>` : '';
  const descriptionHtml = description ? `<p>${description}</p>` : '';

  return {
    title,
    pubDate: date,
    description,
    link,
    content: sanitize(`${renderFeaturedImage(post.data, siteUrl)}${metaHtml}${supportHtml}${descriptionHtml}<hr>${renderBody(post, postUrl)}`),
  };
}

export function deskItem(post, siteUrl) {
  const { date, description } = post.data;
  const link = `/desk/${post.id}/`;
  const postUrl = new URL(link, siteUrl).href;

  return {
    title: description || 'Desk Update', // The desk schema has no title field
    pubDate: date,
    description,
    link,
    content: sanitize(`${renderFeaturedImage(post.data, siteUrl)}${renderSubtitle(description)}${renderBody(post, postUrl)}`),
  };
}

export function designItem(post, siteUrl) {
  const { title, pubDate, description } = post.data;
  const link = `/design/${post.id}/`;
  const postUrl = new URL(link, siteUrl).href;

  return {
    title,
    pubDate,
    description,
    link,
    content: sanitize(`${renderFeaturedImage(post.data, siteUrl)}${renderSubtitle(description)}${renderBody(post, postUrl)}`),
  };
}
