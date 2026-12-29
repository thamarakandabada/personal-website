import { readFile } from 'node:fs/promises';
import satori from 'satori';
import sharp from 'sharp';
import type { OgCard } from './og-pages';

const WIDTH = 1200;
const HEIGHT = 630;
const PHOTO_WIDTH = 480;
const BACKDROP_OPACITY = 0.075;

const colours = {
  background: '#16213E', // --bg-primary
  altBackground: '#161B22', // --bg-secondary
  altAccent: '#533483',  // --alt-accent
  title: '#CBD5E1',      // --text-primary
  muted: '#94A3B8',      // --text-secondary
  accent: '#E94560',     // --border-color
};

const fonts = [
  { name: 'Erode', data: await readFile('./src/fonts/og/Erode-Medium.ttf'), weight: 500 as const },
  { name: 'Plein', data: await readFile('./src/fonts/og/Plein-Regular.ttf'), weight: 400 as const },
  { name: 'JetBrains Mono', data: await readFile('./src/fonts/og/JetBrainsMono-Regular.ttf'), weight: 400 as const },
];

// Tiny stand-in for JSX, so React isn't needed
const el = (type: string, style: object, children?: unknown, attrs: object = {}) =>
  ({ type, props: { style, children, ...attrs } });

const titleSize = (length: number) =>
  length > 110 ? 48 : length > 60 ? 60 : length > 28 ? 76 : 100;

const loadPhoto = (path: string, width: number) =>
  sharp(path).rotate().resize(width, HEIGHT, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 85 }).toBuffer();

const toDataUri = async (path: string, width: number) =>
  `data:image/jpeg;base64,${(await loadPhoto(path, width)).toString('base64')}`;

// Satori can't mix text styles in one paragraph, so each word is a flex item.
// That lets the year follow the last word, even when the title wraps.
const titleWithYear = (title: string, year: string, style: { fontSize: number }) =>
  el('div', { ...style, display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: style.fontSize * 0.25 }, [
    ...title.split(' ').map((word) => el('div', {}, word)),
    el('div', { fontFamily: 'Plein', fontSize: style.fontSize * 0.6, color: colours.muted }, year),
  ]);

export async function renderOgImage({ title, description, year, kicker, photo, backdrop, photoOnly }: OgCard) {
  if (photo && photoOnly) return loadPhoto(photo, WIDTH);

  const titleStyle = {
    fontFamily: 'Erode', lineHeight: 1.1, color: colours.title,
    fontSize: titleSize(title.length) * (photo ? 0.8 : 1),
  };

  const text = el('div', {
    position: 'relative', // keeps the text above the backdrop
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    flex: 1, padding: 72, borderLeft: `16px solid ${colours.altAccent}`,
  }, [
    el('div', { display: 'flex', fontSize: 30, color: colours.muted }, kicker ?? ' '),
    el('div', { display: 'flex', flexDirection: 'column' }, [
      year
        ? titleWithYear(title, year, titleStyle)
        : el('div', { ...titleStyle, display: 'block', lineClamp: description ? 3 : 5, textWrap: 'balance' }, title),
      description && el('div', {
        display: 'block', lineClamp: 3, marginTop: 24, fontSize: 34, lineHeight: 1.35, color: colours.muted,
      }, description),
    ].filter(Boolean)),
    el('div', { display: 'flex', fontFamily: 'JetBrains Mono', fontSize: 28, color: colours.accent }, 'thamara.co.uk'),
  ]);

  const panel = photo && el('img', { width: PHOTO_WIDTH, height: HEIGHT }, undefined, {
    src: await toDataUri(photo, PHOTO_WIDTH), width: PHOTO_WIDTH, height: HEIGHT,
  });
  const overlay = backdrop && el('img', {
    position: 'absolute', top: 0, left: 0, width: WIDTH, height: HEIGHT, opacity: BACKDROP_OPACITY,
  }, undefined, { src: await toDataUri(backdrop, WIDTH), width: WIDTH, height: HEIGHT });

  const svg = await satori(
    el('div', {
      display: 'flex', width: '100%', height: '100%',
      backgroundImage: `linear-gradient(135deg, ${colours.altBackground} 25%, ${colours.background} 100%)`,
      fontFamily: 'Plein',
    }, [overlay, text, panel].filter(Boolean)) as any,
    { width: WIDTH, height: HEIGHT, fonts },
  );

  return sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toBuffer();
}