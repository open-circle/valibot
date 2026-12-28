import { staticAdapter } from '@builder.io/qwik-city/adapters/static/vite';
import { extendConfig } from '@builder.io/qwik-city/vite';
import baseConfig from '../../vite.config.ts';

export default extendConfig(baseConfig, () => {
  return {
    build: {
      ssr: true,
      rollupOptions: {
        input: ['src/entry.ssr.tsx', 'src/@qwik-city-plan.ts'],
      },
    },
    plugins: [
      staticAdapter({
        origin: 'https://valibot.dev',
        sitemapOutFile: null,
      }),
    ],
  };
});
