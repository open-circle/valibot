import fonts from '@hamur/fonts';
import tailwind from '@hamur/tailwind';
import rehypeShiki from '@shikijs/rehype/core';
import { defineConfig } from 'hamur';
import { readFileSync } from 'node:fs';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeExternalLinks from 'rehype-external-links';
import remarkGfm from 'remark-gfm';
import { getSingletonHighlighter } from 'shiki';
import shikiBash from 'shiki/langs/bash.mjs';
import shikiJson from 'shiki/langs/json.mjs';
import shikiTypeScript from 'shiki/langs/ts.mjs';
import { mdxOnly } from './app/compat.ts';
import { rehypeTableWrapper } from './rehype-table-wrapper.ts';

const highlighter = await getSingletonHighlighter();
await Promise.all([
  highlighter.loadLanguage(shikiTypeScript, shikiBash, shikiJson),
  highlighter.loadTheme(
    JSON.parse(
      readFileSync(
        new URL('./shiki/pace-theme-light+.json', import.meta.url),
        'utf8'
      )
    ),
    JSON.parse(
      readFileSync(
        new URL('./shiki/pace-theme-dark.json', import.meta.url),
        'utf8'
      )
    )
  ),
]);

const IMMUTABLE = 'public, max-age=31536000, s-maxage=31536000, immutable';

export default defineConfig(({ mode }) => ({
  framework: 'qwik',
  preset: 'cloudflare',
  use: [
    tailwind(),
    fonts({
      priority: ['local'],
      families: ['Segoe WPC', 'HelveticaNeue-Light', 'Droid Sans'].map(
        (name) => ({ name, provider: 'none' })
      ),
    }),
  ],
  site: {
    url: 'https://valibot.dev',
    ...(mode === 'demo' && { env: 'demo' }),
  },
  app: {
    trailingSlash: 'always',
    rootAttrs: { class: 'flex flex-1 flex-col' },
  },
  prerender: {
    staticPages: true,
  },
  redirects: 'redirects.json',
  routeRules: {
    '/fonts/**': { headers: { 'cache-control': IMMUTABLE } },
    '/og/**': {
      headers: { 'cache-control': 'public, max-age=86400, s-maxage=86400' },
    },
    '/bundles/**': { headers: { 'access-control-allow-origin': '*' } },
    '/feed.xml': {
      headers: {
        'content-type': 'application/atom+xml; charset=utf-8',
        'cache-control': 'public, max-age=3600, s-maxage=3600',
      },
    },
  },
  cloudflare: {
    runWorkerFirst: [
      '/',
      '/mcp',
      '/mcp/',
      '/guides/*',
      '/api/*',
      '/blog/*',
      '/.well-known/api-catalog',
      '!/guides/*/_payload.json',
      '!/api/*/_payload.json',
      '!/blog/*/_payload.json',
    ],
  },
  markdown: {
    remarkPlugins: [mdxOnly(remarkGfm)],
    rehypePlugins: [
      mdxOnly(() =>
        rehypeShiki(highlighter, {
          themes: {
            light: 'Pace Light',
            dark: 'Pace Dark',
          },
        })
      ),
      [mdxOnly(rehypeExternalLinks), { rel: 'noreferrer', target: '_blank' }],
      mdxOnly(rehypeAutolinkHeadings),
      mdxOnly(rehypeTableWrapper),
    ],
  },
}));
