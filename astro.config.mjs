import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  // Sample photos are fetched from Unsplash at build time, optimised, and served from the site itself.
  image: { domains: ['images.unsplash.com'] },
  devToolbar: { enabled: false },
});
