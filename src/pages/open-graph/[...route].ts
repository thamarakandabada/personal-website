// src/pages/open-graph/[...route].ts

import { OGImageRoute } from 'astro-og-canvas';

export const { getStaticPaths, GET } = await OGImageRoute({
  // A collection of pages to generate images for.
  // The keys of this object are used to generate the path for that image.
  // In this example, we generate one image at `/open-graph/example.png`.
  pages: {
   'example': {
     title: 'Example Page',
     description: 'Description of this page shown in smaller text',
   }
  },

  // For each page, this callback will be used to customize the OpenGraph image.
  getImageOptions: (path, page) => ({
    title: page.title,
    description: page.description,
    logo: {
      path: './src/assets/images/main/tk.png',
    },
    // There are a bunch more options you can use here!
  }),
});