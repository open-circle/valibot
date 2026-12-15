import {
  Outlet,
  useHead,
  useMarkdownPage,
  useRoute,
} from '@hamur/adapter-qwik';
import { $, component$, useOnWindow } from '@qwik.dev/core';
import type { HeadInput } from 'hamur/app';
import {
  CHAPTERS_HIDDEN_CLASS,
  CHAPTERS_KEY,
  useChaptersProvider,
} from './plugin@chapters.ts';
import { THEME_KEY, useThemeProvider } from './plugin@theme.ts';
import './styles/root.css';
import { disableTransitions } from './utils/index.ts';

// Keys and classes are imported from the plugins so these pre-hydration
// scripts cannot drift from the runtime stores that read the same values.
const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem('${THEME_KEY}');document.documentElement.classList.toggle('dark',t==='dark'||t!=='light'&&!matchMedia('(prefers-color-scheme:light)').matches);}catch(e){}`;

const CHAPTERS_INIT_SCRIPT = `try{document.documentElement.classList.toggle('${CHAPTERS_HIDDEN_CLASS}',localStorage.getItem('${CHAPTERS_KEY}')==='false');}catch(e){}`;

function ogImagePath(pathname: string): string {
  if (pathname === '/') return '/og/index.png';
  const slug = pathname.replace(/^\/+|\/+$/g, '').replace(/\//g, '_');
  return `/og/${slug}.png`;
}

/**
 * Root application component. Mounts global state providers (theme, chapters),
 * writes the document head and renders the routed page tree.
 */
export default component$(() => {
  useThemeProvider();
  useChaptersProvider();

  const route = useRoute();
  const markdownPage = useMarkdownPage();

  useHead((): Omit<HeadInput, 'titleTemplate'> & { titleTemplate: string } => {
    const frontmatter = markdownPage.value?.frontmatter;
    const title =
      typeof frontmatter?.title === 'string' ? frontmatter.title : undefined;
    const description =
      typeof frontmatter?.description === 'string'
        ? frontmatter.description
        : undefined;
    return {
      titleTemplate: route.path === '/' ? '%s' : '%s | Valibot',
      htmlAttrs: { lang: 'en', class: 'dark' },
      hydrationSafe: ['class'],
      bodyAttrs: {
        class:
          'font-lexend flex min-h-screen flex-col bg-white text-slate-600 dark:bg-gray-900 dark:text-slate-400',
      },
      script: [
        { innerHTML: THEME_INIT_SCRIPT, tagPriority: 'critical' },
        { innerHTML: CHAPTERS_INIT_SCRIPT, tagPriority: 'critical' },
      ],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
        {
          name: 'theme-color',
          media: '(prefers-color-scheme: light)',
          content: '#fff',
          key: 'theme-color-light',
        },
        {
          name: 'theme-color',
          media: '(prefers-color-scheme: dark)',
          content: '#111827',
          key: 'theme-color-dark',
        },
        {
          property: 'og:type',
          content:
            route.path === '/' || route.path === '/playground/'
              ? 'website'
              : 'article',
        },
        ...(title ? [{ property: 'og:title', content: title }] : []),
        ...(description
          ? [{ property: 'og:description', content: description }]
          : []),
        { property: 'og:image', content: ogImagePath(route.path) },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.json' },
        {
          rel: 'alternate',
          type: 'application/atom+xml',
          title: 'Valibot Blog',
          href: '/feed.xml',
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '32x32',
          href: '/icon-32px.png',
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '16x16',
          href: '/icon-16px.png',
        },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/icon-180px.jpg' },
        ...['lexend-exa-500', 'lexend-500', 'lexend-400'].map((font) => ({
          rel: 'preload',
          href: `/fonts/${font}.woff2`,
          as: 'font',
          type: 'font/woff2',
          crossorigin: '',
        })),
      ],
    };
  });

  useOnWindow(
    'resize',
    $(() => disableTransitions())
  );

  return (
    <>
      {/* Hint for AI agents on how to consume our documentation as Markdown.
          Hidden from the accessibility tree and kept free of focusable links,
          as it targets crawlers and agents reading the HTML, not users. */}
      <div aria-hidden="true" class="sr-only">
        Every documentation page is available as Markdown by replacing the
        trailing slash of its URL with ".md" (e.g. "/guides/introduction/"
        becomes "/guides/introduction.md") or by requesting it with the "Accept:
        text/markdown" header. An MCP server with tools to search and read this
        documentation is available at "/mcp". We also provide a machine-readable
        index of all Markdown resources at "/llms.txt".
      </div>
      <Outlet />
    </>
  );
});
