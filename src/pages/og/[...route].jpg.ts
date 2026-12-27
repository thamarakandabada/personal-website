import type { APIRoute, GetStaticPaths } from 'astro';
import { getOgCards, type OgCard } from '../../lib/og-pages';
import { renderOgImage } from '../../lib/og-render';

export const getStaticPaths = (async () =>
  [...(await getOgCards())].map(([route, card]) => ({ params: { route }, props: { card } }))
) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await renderOgImage(props.card as OgCard)), {
    headers: { 'Content-Type': 'image/jpeg' },
  });