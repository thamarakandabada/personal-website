import { getCollection } from 'astro:content';
import { getNotebook } from '../utils/notebook.js';

export interface OgCard {
  title: string;
  kicker?: string;
  description?: string; // shown below the title
  year?: string;       // shown beside the title
  photo?: string;      // absolute path to a source image, shown in a side panel
  backdrop?: string;   // absolute path to a source image, faded behind the text
  photoOnly?: boolean; // full-bleed photo, no text
}

const SITE_NAME = 'Thamara Kandabada';
// Satori can't shape Sinhala or Tamil properly, so those posts use their photo
const COMPLEX_SCRIPT = /[\u0B80-\u0BFF\u0D80-\u0DFF]/;

const slugify = (value: string) => value.toLowerCase().replace(/\s+/g, '-');
const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const photoPath = (image: unknown) => (image as { fsPath?: string } | undefined)?.fsPath;

async function buildCards() {
  const cards = new Map<string, OgCard>();

  // 1. Every .astro page containing `const pageTitle = "..."`
  const sources = import.meta.glob<string>('/src/pages/**/*.astro', {
    query: '?raw', import: 'default', eager: true,
  });
  for (const [file, source] of Object.entries(sources)) {
    const pageTitle = source.match(/const pageTitle\s*=\s*(["'`])(.+?)\1;/)?.[2];
    if (!pageTitle) continue;
    const route = file
      .replace('/src/pages/', '')
      .replace(/\.astro$/, '')
      .replace(/\/?\[\.\.\.page\]$/, '')
      .replace(/(^|\/)index$/, '');
    const [title, kicker] = pageTitle.split(' - ');
    cards.set(route || 'index', { title, kicker: kicker === SITE_NAME ? undefined : kicker });
  }

  // 2. Notebook
  const notebook = await getNotebook();
  for (const { id, data } of notebook) {
    cards.set(`notebook/${id}`, {
      title: data.title || data.description,
      description: data.title ? data.description : undefined,
      kicker: `${data.title ? 'Notebook' : 'Streamlet'} · ${formatDate(data.pubDate)}`,
      backdrop: photoPath(data.imageUrl),
    });
    cards.set(`notebook/years/${data.pubDate.getFullYear()}`, {
      title: `Posts in ${data.pubDate.getFullYear()}`, kicker: 'Notebook',
    });
    for (const section of data.sections)
      cards.set(`notebook/sections/${slugify(section)}`, { title: section, kicker: 'Notebook' });
    for (const topic of data.topics ?? [])
      cards.set(`notebook/topics/${slugify(topic)}`, { title: topic, kicker: 'Notebook topic' });
  }

  // 3. Design
  for (const { id, data } of await getCollection('design')) {
    cards.set(`design/${id}`, {
      title: data.title, kicker: 'Design',
      year: data.year && !data.title.includes(data.year) ? data.year : undefined,
      photo: photoPath(data.imageUrl),
    });
    for (const category of data.category)
      cards.set(`design/categories/${slugify(category)}`, { title: category, kicker: 'Design' });
  }

  // 4. Gigs
  for (const { id, data } of await getCollection('gigs')) {
    cards.set(`gigs/${id}`, {
      title: data.title, kicker: `${data.venue}, ${data.city} · ${formatDate(data.date)}`,
      photo: photoPath(data.imageUrl),
    });
    cards.set(`gigs/years/${data.date.getFullYear()}`, {
      title: `Gigs in ${data.date.getFullYear()}`, kicker: 'Gigs',
    });
    cards.set(`gigs/cities/${slugify(data.city)}`, { title: data.city, kicker: 'Gigs' });
    cards.set(`gigs/labels/${slugify(data.label)}`, { title: data.label, kicker: 'Gigs' });
  }

  // 5. Desk
  for (const { id, data } of await getCollection('desk'))
    cards.set(`desk/${id}`, {
      title: data.location, kicker: `Desk · ${formatDate(data.date)}`,
      photo: photoPath(data.imageUrl),
    });

  // 6. Projects
  for (const { id, data } of await getCollection('debas'))
    cards.set(`projects/debas/${id}`, {
      title: data.title, kicker: `Debas Archives · ${data.author}`,
      photo: photoPath(data.imageUrl), photoOnly: COMPLEX_SCRIPT.test(data.title + data.author),
    });
  for (const { id, data } of await getCollection('podcast'))
    cards.set(`projects/podcast/${id}`, {
      title: data.title, kicker: `The Bad Take Podcast · Episode ${data.episode}`,
    });

  // Match the Unicode form Astro uses in URLs (matters for the Sinhala slugs)
  return new Map([...cards].map(([route, card]) => [route.normalize(), card]));
}

let cached: ReturnType<typeof buildCards> | undefined;
export const getOgCards = () =>
  import.meta.env.DEV ? buildCards() : (cached ??= buildCards());

// Finds a page's card. Pages without their own (e.g. /gigs/2/) use the nearest parent's.
export async function getOgImage(pathname: string) {
  const cards = await getOgCards();
  let route = decodeURIComponent(pathname).normalize().replace(/\.html$/, '').replace(/^\/+|\/+$/g, '');
  while (route && !cards.has(route)) route = route.split('/').slice(0, -1).join('/');
  return encodeURI(`/og/${route || 'index'}.jpg`);
}