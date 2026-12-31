import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri, satteriHeadingIdsPlugin } from '@astrojs/markdown-satteri';
import { createAccessibleTablesPlugin } from './src/plugins/rehype-accessible-tables.mjs';

const site = process.env.SITE_URL || 'https://aliazizidh.github.io';

export default defineConfig({
  site,
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  markdown: {
    processor: satteri({
      hastPlugins: [satteriHeadingIdsPlugin(), createAccessibleTablesPlugin()],
    }),
  },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/404/'),
    }),
  ],
});
