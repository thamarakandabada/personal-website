import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import pagefind from "astro-pagefind";

export default defineConfig({
  site: "https://thamara.co.uk",
  trailingSlash: "always", // matches vercel.json
  adapter: vercel(),
  devToolbar: {
    enabled: false
  },
  build: {
    inlineStylesheets: `always`,
  },
  integrations: [
    sitemap({
      xslURL: '/sitemap.xslt'
    }),
    pagefind(),
  ],
});
