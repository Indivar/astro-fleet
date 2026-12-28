import { defineConfig, fontProviders } from 'astro/config';
import { cssTarget } from '@astro-fleet/shared-ui/utils/css-target.mjs';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import responsiveImages from '@astro-fleet/shared-ui/utils/responsive-images.mjs';

export default defineConfig({
  site: 'https://www.olive-and-vine.com',
  integrations: [sitemap(), responsiveImages()],
  vite: { plugins: [tailwindcss()], build: { cssTarget } },
  output: 'static',
  // Astro 7 defaults to 'jsx', which drops the space between inline elements
  // written on separate lines. `true` keeps the space, as Astro 6 did.
  compressHTML: true,
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Playfair Display',
      cssVariable: '--font-heading',
      weights: [400, 600, 700, 800],
    },
    {
      provider: fontProviders.google(),
      name: 'Source Sans 3',
      cssVariable: '--font-body',
      weights: [400, 500, 600, 700],
    },
  ],
});
