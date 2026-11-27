// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://rakanizi.dev',
  integrations: [mdx(), sitemap()],
  vite: {
    build: {
      assetsInlineLimit: 0,
      modulePreload: {
        resolveDependencies: (_filename, deps) =>
          deps.filter((dep) => !/bp-sec0[1-4]|bp-sec00-c2/.test(dep)),
      },
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalized = id.replace(/\\/g, '/');
            const match = normalized.match(/\/src\/blueprint\/chunks\/(bp-sec\d+-c[12])\.ts$/);
            if (match) {
              return match[1];
            }
            return undefined;
          },
          chunkFileNames(chunkInfo) {
            if (chunkInfo.name && /^bp-sec\d+-c[12]$/.test(chunkInfo.name)) {
              return '_astro/[name].[hash].js';
            }
            return '_astro/[name].[hash].js';
          },
        },
      },
    },
  },
});
