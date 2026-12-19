// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://vnoc.dev',
  integrations: [react(), sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/lab/') })] // /lab/ is for experiments: not in the sitemap (and noindex)
});