import { getCollection } from 'astro:content';

// Drafts can be previewed with `astro dev`, but are left out of the built site
export const getNotebook = () =>
  getCollection('notebook', ({ data }) => import.meta.env.DEV || !data.draft);
