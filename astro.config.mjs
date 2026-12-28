import { defineConfig } from 'astro/config';

// SITE_URL and BASE_PATH are set by the GitHub workflow. The defaults suit local work.
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  base: process.env.BASE_PATH ?? '/',
  build: { format: 'file', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
