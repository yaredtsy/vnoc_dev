// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.vnoc.dev', // the domain that answers; vnoc.dev should redirect here
  integrations: [react(), sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/lab/') })] // /lab/ is for experiments: not in the sitemap (and noindex)
});