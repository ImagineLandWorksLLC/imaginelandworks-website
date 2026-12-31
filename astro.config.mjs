// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from "@tailwindcss/vite";

import sitemap from '@astrojs/sitemap';
import webmcp from 'astro-webmcp';

import { lastModified } from './scripts/sitemap-lastmod.mjs';

// https://astro.build/config
export default defineConfig({
   site: 'https://imaginelandworks.com',
   trailingSlash: 'always',
   // Astro 7 defaults to JSX whitespace rules, which drop the space around links and bold text that
   // sit on their own source line ("principles:integrity,quality"). Keep the lossless behaviour.
   compressHTML: true,
   server: {
      port: 3030,
   },
   // Article text is published as written: no automatic curly quotes or dashes.
   markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
   integrations: [
      // MDX pages (including the legal pages) keep the default typography.
      mdx({ processor: satteri() }),
      // Noindex pages (error pages, legal pages) must not be listed in the sitemap.
      sitemap({
         filter: (page) => !/[/](404|500|privacy|terms)[/]?$/.test(page),
         serialize: (item) => ({ ...item, lastmod: lastModified(item.url) }),
      }),
      webmcp(),
   ],
   vite: {
      resolve: {
         alias: {
            "@data": "/src/data",
            "@utils": "/src/utils",
         },
      },
      plugins: [tailwindcss()],
      server: {
         watch: {
            usePolling: true,
            interval: 500,
         },
      },
   }
});
