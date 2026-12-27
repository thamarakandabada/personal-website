// Stylesheet for public/sitemap.xslt, served at /sitemapstyle.css.
// Generated rather than kept in public/ so that it can use the hashed font URLs
// and share the site's own styles.
import type { APIRoute } from 'astro';
import erode from '../fonts/Erode-Variable.woff2?url';
import erodeItalic from '../fonts/Erode-VariableItalic.woff2?url';
import plein from '../fonts/Plein-Variable.woff2?url';
import globalStyles from '../styles/global.css?raw';
import typography from '../styles/typography.css?raw';
import pageLayout from '../styles/page-layout.css?raw';
import mediaQueries from '../styles/media-queries.css?raw';

export const prerender = true;

const fontFace = (family: string, url: string, weight: string, style: string) => `@font-face {
  font-family: '${family}';
  src: url('${url}') format('woff2');
  font-weight: ${weight};
  font-display: swap;
  font-style: ${style};
}`;

const css = [
  fontFace('Erode-Variable', erode, '300 700', 'normal'),
  fontFace('Erode-VariableItalic', erodeItalic, '300 700', 'italic'),
  fontFace('Plein-Variable', plein, '300 900', 'normal'),
  globalStyles,
  typography,
  pageLayout,
  mediaQueries,
].join('\n\n');

export const GET: APIRoute = () =>
  new Response(css, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
