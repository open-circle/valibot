# Website

Our [website](https://valibot.dev/) contains guides, an API reference and a playground to quickly learn and understand Valibot.

This branch is an unofficial copy of the website, moved from Qwik City to [Hamur](https://github.com/productdevbook/hamur) to test Hamur on a real site. It is not run by the Valibot team: every page says it is a copy and links the same page on [valibot.dev](https://valibot.dev/), keeps valibot.dev as its canonical URL and is `noindex`. Vercel Speed Insights, Umami, the Algolia search and the Open Graph images generated on Vercel need the owner's accounts and are off.

## Getting started

The packages are Bun workspaces (`workspaces` in the root `package.json`, `bun.lock`), so the website builds with Bun alone. The pnpm files are kept for the library.

```bash
git clone git@github.com:productdevbook/valibot.git
cd valibot && bun install
cd website
bun run build.libs   # library, to-json-schema and zod-to-valibot, which the playground and the editor load
bun run generate     # playground bundles, sitemap, llms.txt and Markdown pages, agent files, Open Graph images, feed
bun run dev
```

`bun run generate` runs the Open Graph script with Node 24, since `satori-html` fails under Bun.

## Build and deploy

```bash
bun run build.cloudflare   # build.libs, generate, then hamur build
bunx wrangler dev --config .output/wrangler.json    # preview the Worker locally
bunx wrangler deploy --config .output/wrangler.json # deploy to workers.dev
```

The build writes `.output/`: `server/index.mjs` (the Worker), `public/` (the prerendered pages and assets) and `wrangler.json`, which merges `wrangler.jsonc` with the Worker and the assets binding. All pages but the 404 page are prerendered; the Worker answers the agent endpoints, Markdown negotiation and the pages that are not files.

## From Qwik City to Hamur

| Qwik City                                     | Hamur                                                                                    |
| --------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `src/routes/`                                 | `app/pages/`, the rest of `src/` in `app/`, `~/` imports are `#app/`                     |
| `layout.tsx` with `<Slot />`                  | `app/layouts/default.tsx`, parent pages (`guides.tsx`, `api.tsx`, ...) with `<Outlet />` |
| `src/root.tsx`, `components/Head.tsx`         | `app/app.tsx` with `useHead`                                                             |
| `404.tsx`                                     | `app/pages/_not-found.tsx`                                                               |
| `menu.md`                                     | `app/content/menus/*.md`, read by `menuOf()` in `app/utils/menu.ts`                      |
| `useLocation`, `useNavigate`                  | `useRoute`, `useRouter`, `useNavigation`                                                 |
| `useDocumentHead`, `useContent`               | `useMarkdownPage` (`app/hooks/useFrontmatter.ts`)                                        |
| `routeLoader$`                                | `app/pages/blog/index.load.ts` calling the `listPosts` handler of `server/blog.ts`       |
| `vite.config.ts`, MDX plugins                 | `hamur.config.ts` (`markdown.remarkPlugins`, `markdown.rehypePlugins`)                   |
| `@tailwindcss/vite`                           | `@hamur/tailwind`                                                                        |
| `?jsx` images (vite-imagetools)               | `?meta` imports and `app/components/Image.tsx`                                           |
| `public/_redirects`                           | `redirects.json`                                                                         |
| `public/_headers`                             | `routeRules` headers; the agent `Link` headers are set by the Worker                     |
| `worker/` (Cloudflare Worker in front of SSG) | `server/agents/`, a pipeline stage in front of Hamur's stages (`server/index.ts`)        |
| static adapter, `wrangler.jsonc` `main`       | `preset: 'cloudflare'`, `prerender.staticPages`, `cloudflare.runWorkerFirst`             |
| `tsm ./scripts/*.ts`                          | `bun ./scripts/*.ts`                                                                     |
| workarounds                                   | `app/compat.ts` and one marked rule set in `app/styles/root.css`, each for Hamur 0.0.5   |

## Differences

- Search is off: the Algolia keys belong to the owner's account.
- Umami analytics and Vercel Speed Insights are removed.
- Open Graph images are generated at build time only; there is no `/og-image` service on Vercel.
- Blog and guide images are the original JPEG or WebP with their size, not the resized WebP `srcset` of vite-imagetools.
- A request that does not accept HTML gets the 404 as JSON; a browser gets the 404 page.
- The playground loads `valibot` and `@valibot/to-json-schema` from `/bundles/`, a fixed path with CORS, instead of a hashed asset.
- `/api/null/` has the title `null | Valibot`; the original shows `| Valibot`.
- Pages are larger: each carries an import map of every client chunk.
- The footer says the site is a copy and links the same page on valibot.dev.
