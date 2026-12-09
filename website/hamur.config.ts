import { defineConfig } from 'hamur';
import tailwind from '@hamur/tailwind';
import remarkGfm from 'remark-gfm';
import rehypeShiki from '@shikijs/rehype/core';
import { readFileSync } from 'node:fs';
import rehypeExternalLinks from 'rehype-external-links';
import { getSingletonHighlighter } from 'shiki';
import shikiBash from 'shiki/langs/bash.mjs';
import shikiJson from 'shiki/langs/json.mjs';
import shikiTypeScript from 'shiki/langs/ts.mjs';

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

export default defineConfig({
  framework: 'qwik',
  modules: [tailwind],
  app: {
    trailingSlash: 'always',
  },
  markdown: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      () => rehypeShiki(highlighter, {
        themes: {
          light: 'Pace Light',
          dark: 'Pace Dark',
        },
      }),
      [rehypeExternalLinks, { rel: 'noreferrer', target: '_blank' }],
    ],
    headingLinks: 'prepend',
  },
});
