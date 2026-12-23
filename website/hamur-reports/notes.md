# Hamur gaps found moving valibot.dev from Qwik City

Versions: `hamur` 0.0.5, `@hamur/adapter-qwik` 0.0.4, `@hamur/tailwind` 0.0.5, `@qwik.dev/core` 2.0.0-rc.6, Bun 1.4.5, preset `cloudflare`.
Port: `website`, branch `hamur`. Workarounds: `website/app/compat.ts` and one marked rule set in `website/app/styles/root.css`.
Source references are to the installed `node_modules/hamur` (with `src/`) and `node_modules/@hamur/adapter-qwik`.

## 1. A route level's Qwik `Catch` host breaks a layout's child selectors

What: each route level is rendered inside a Qwik `Catch`, which writes `<div q:cc="N" style="display:contents">` between the layout's element around `<Outlet />` and the page's own elements. `display:contents` fixes the box, not the selectors: every `.mdx > h1`, `.mdx > * + *` of the layout's CSS stops matching, and the docs lost all their vertical and horizontal spacing (first build, screenshot `shots/port` before the fix).

Reproduction:

```tsx
// app/pages/docs.tsx
export default component$(() => <article class="prose"><Outlet /></article>)
// app/pages/docs/a.mdx: # Title\n\nText
// CSS: .prose > * + * { margin-top: 2rem }
```

The served HTML is `<article class="prose"><div q:cc="3" style="display:contents"><h1>…`, so the rule never applies. Qwik City rendered `<article class="mdx"><!--qv …--><h1>`: comments, no element.

Read: `@hamur/adapter-qwik/dist/app.qwik.mjs:59-61` (`rootCatch(ctx, level)`, "An idle Catch still writes its q:cc and q:cf hosts"), `@qwik.dev/core/dist/core.qwik.mjs:308` (`QErrorContentHost = "q:cc"`). The docs of `Outlet` do not say an element is added.

Workaround: `:is(.mdx, .mdx > [q\:cc]) > …` in `app/styles/root.css`.

## 2. On Cloudflare a redirect's trailing-slash form answers 200 with a meta-refresh page

What: `docs/route-rules.md:152` says a redirects-file `from` is compared with one trailing `/` dropped, so `/guides` also redirects `/guides/`. The build writes the redirect page to `.output/public/guides/index.html` and `_redirects` lists only `/guides`; Workers assets with `html_handling: force-trailing-slash` then answer `/guides/` with that file, 200 and `<title>Redirecting</title>`. The documented check (`docs/route-rules.md:156`, a `from` that is also a file fails the build) does not fire, because the file is the build's own. `wrangler dev` also warns: `Ignoring duplicate rule for path /guides` (the build adds `/guides /guides/ 308` for `app.trailingSlash: 'always'` after the user's `/guides` line).

Reproduction: `redirects.json` `[{ "from": "/guides", "to": "/guides/introduction/", "status": 302 }]`, `app.trailingSlash: 'always'`, `preset: 'cloudflare'`; `hamur build`; `wrangler dev --config .output/wrangler.json`; `curl -i /guides/` answers 200 instead of 302 (the original answers 302).

Read: `src/build/prerender.ts:1513-1521` (`writeRedirects` writes `redirectPage(location)` for every redirect), `src/build/prerender.ts:252-256`.

Workaround: `slashRedirects` in `app/compat.ts`, first stage of `server/agents/index.ts`; it needs `cloudflare.runWorkerFirst` to cover the path.

Status on Hamur main: the duplicate `/guides /guides/ 308` line is no longer written (productdevbook/hamur#205), so the second workaround, a script that dropped the second `_redirects` rule for each path, is removed. On Hamur main of 2026-12-12 (`e8f04db83`) `curl -i /guides/` on the deployed port answers 302 to `/guides/introduction/`, like the original, with `slashRedirects` still in place; whether main answers it without the workaround was not re-run.

## 3. A component's call to a hook is left unrenamed in the server bundle

What: `app/hooks/useFrontmatter.ts` exports `function useFrontmatter()`. `Credits.tsx`, `blog/(posts).tsx` and `DocsLayout.tsx` call it. In `.output/server/index.mjs` the function is renamed `useFrontmatter2`, and the calls of Credits and the post layout are renamed with it, but the component segment of `DocsLayout` (`s_kU82RtKr4wA`) still calls `useFrontmatter()`. Prerender of all 818 docs pages failed with `ReferenceError: useFrontmatter is not defined`. Importing the hook by its own file (`#app/hooks/useFrontmatter.ts`) instead of the `index.ts` re-export gave the same error.

Reproduction: not reduced further. In the port, set `DocsLayout.tsx` back to `const frontmatter = useFrontmatter()` (import from `#app/hooks/index.ts`) and build.

Read: `.output/server/index.mjs` line 108 (`function useFrontmatter2(){…}` and `s_kU82RtKr4wA=()=>{let route=useRoute(),frontmatter=useFrontmatter(),…`).

Workaround: `DocsLayout.tsx` reads `useMarkdownPage()` itself.

## 4. Markdown plugins run on `.md` imports, where a unified plugin fails the build

What: `markdown.remarkPlugins` run in MDX (through MDX's own unified processor) and on every `.md` import (through Hamur's stand-in processor). `remark-gfm`, the most used remark plugin, reads `this.data()`, so a single `.md` import fails the build: `app/content/menus/api.md: remark plugin "remark-gfm" needs a unified processor, which Hamur does not provide` (`HAMUR_E1178`). There is no key to give plugins to MDX only.

Reproduction: `markdown: { remarkPlugins: [remarkGfm] }`, any `.mdx` page and `import menu from './menu.md'`; `hamur build`.

Read: `src/markdown/plugins.ts:95` (`noProcessor`), `docs/markdown.md` "Plugins".

Workaround: `mdxOnly()` in `app/compat.ts` runs a plugin only when `this` is a real processor.

## 5. Every page carries an import map of every client chunk

What: each HTML document has a `<script type="importmap">` that lists every chunk of the app (`#hamur-chunk/<id>` to `/_hamur/<hash>.js`), here 2002 entries and 227 KB of the page. `/guides/introduction/` is 414 KB against 157 KB on valibot.dev; the 404 page is 283 KB.

Reproduction: any app with many routes; `curl -s /guides/introduction/ | wc -c`, and count the `#hamur-chunk/` entries.

Read: `src/runtime/document.ts:128` (writes the map), `src/runtime/preload.ts`.

Status on Hamur main: fixed (productdevbook/hamur#211). The map has 19 entries; `/guides/introduction/` is 49.7 KB gzip against 91.6 KB, `/` 22.7 KB against 64.0 KB. Measurements in `perf-findings.md` section 5.

## 6. No header can reach a hashed asset file on Cloudflare without covering all of `/_hamur/`

What: the playground's sandboxed iframe (`sandbox="allow-scripts"`, origin `null`) imports `valibot` from a `?url` script, so the file needs `Access-Control-Allow-Origin`. The file is `/_hamur/index.min-<hash>.js`. A route rule can name it only by `/_hamur/**` (every chunk and the `/_hamur/` endpoints) or by a regex segment, and a regex rule is applied by the Worker only, not to the files Cloudflare serves (`Route rule … matched by the function only (regex constraint)`).

Reproduction: `import url from './lib.mjs?url'`, then a rule `'/_hamur/:f(index\\.min-.+\\.js)': { headers: { 'access-control-allow-origin': '*' } }`; `.output/public/_headers` does not have it.

Read: `src/presets/output.ts:1101-1112`, `src/presets/static.ts:39-47`.

Workaround: `scripts/bundles.ts` copies the two bundles to `public/bundles/`, with a plain `/bundles/**` rule.

## 7. `hamur typecheck` fails in a migrated app without `@types/bun`

What: the generated `.hamur/tsconfig.json` sets `"types": ["bun"]`, but neither `hamur migrate` nor the docs add `@types/bun`; `hamur typecheck` stops at `error TS2688: Cannot find type definition file for 'bun'`.

Reproduction: `hamur migrate qwik-city --write` on an app without `@types/bun`, then `hamur typecheck`.

Read: `src/build/typegen.ts:1221-1240`; `docs/directory-structure.md:363` names `@types/bun` only for import declarations.

## 8. Raw-tarball build of the Qwik adapter: every click is a full document load

What: a port built with the adapter installed from `bun pm pack` tarballs (`.tsx` sources, no `dist/*.qwik.mjs`) serves pages whose first click always falls back to a full document load. The hover dispatches `hamur--start`, the document's `q-d:hamur--start="_#s12898"` makes the Qwik loader import the chunk `_`, and `GET /_hamur/_` answers 404. Cause: the optimizer took the adapter's files only from a checkout, and under `node_modules` only `*.qwik.mjs`, so the adapter's own `$()` handlers ran as unoptimized runtime QRLs.

Status on Hamur main: fixed (productdevbook/hamur#217). The port was also redeployed from the published-layout preview packages. In the third run no click makes a document request or a failed request, on desktop and on Fast 4G with 4x CPU; the page-by-page numbers are in `perf-findings.md` sections 5.3 to 5.5.

## Gaps found comparing the SEO of the port with valibot.dev (2026-12-12)

### A. The inline qwikloader is written inside the page's content

What: the adapter renders with `qwikLoader: "inline"` and `streaming.outOfOrder: true`, and Qwik writes `<script id="qwikloader">…</script>` at a flush point of the stream, not at a fixed place. On `/blog/valibot-v1.6-release-notes/` it lands inside the anchor of an `<h2>`, so the heading's `textContent` starts with the loader's source (`var e,t,n,r=document,o=window,…Faster runtime validation`); on the other pages it lands between two block elements. valibot.dev loads the loader as a module from `<head>` and has none in the body. Crawlers that read `textContent` of headings get the script text; browsers and Google's renderer ignore it.

Reproduction: `curl -s <demo>/blog/valibot-v1.6-release-notes/ | grep -o '<h2[^>]*id="faster-runtime-validation".\{0,160\}'`. The position changes with the page's size.

Read: `@hamur/adapter-qwik` `src/server.ts` (`options()`: `qwikLoader: "inline"`, `streaming: { outOfOrder: true }`). There is no config key for the loader's position; `@qwik.dev/core` `QwikLoaderOptions` offers `'module'` and `'inline'`, and the `position` field is deprecated.

Not worked around in the port.

Status on Hamur main: fixed (productdevbook/hamur#354). On the deployed port built from `d87b363a9`, `/blog/valibot-v1.6-release-notes/` has one `<script id="qwikloader">`, in `<head>`, and none in the content; the `<h2>` of "Faster runtime validation" starts with its anchor.

### B. A relative `alternate` link is written absolute

What: `<link rel="alternate" type="application/atom+xml" href="/feed.xml">` is written as `href="https://valibot.dev/feed.xml"` (the docs of SEO say a relative alternate URL is made absolute against `site.url`, with or without `headDefaults`). On the production site the two are the same URL; on the demo deploy the feed link leaves the demo for valibot.dev. No key keeps the relative form.

Reproduction: `useHead({ link: [{ rel: 'alternate', type: 'application/atom+xml', href: '/feed.xml' }] })` with `site.url` set; read the served `<head>`.

Status on Hamur main: unchanged, documented behaviour (the SEO docs say a relative alternate URL is made absolute against `site.url`).

### C. The error page gets a canonical link of the requested path

What: the docs of SEO say the canonical link is not written on the error page. A 404 of the port carries `<link rel="canonical" href="https://valibot.dev/nope/">` and `og:url` of the requested path. valibot.dev's 404 page points both at `https://valibot.dev/404.html`; the port's `_not-found.tsx` now sets the same two tags and `og:image` itself.

Status on Hamur main: fixed (productdevbook/hamur#349). A 404 of the deployed port built from `d87b363a9` (`/nope/`, `/guides/nope/`, `/api/nope/`) has exactly one `canonical` and one `og:url`, the two the port's `_not-found.tsx` sets (`https://valibot.dev/404.html`), and Hamur adds none of the requested path. The port keeps its own tags, because they match valibot.dev's `404.html`.

## Status on Hamur 0.0.8 (2026-12-14)

Checked with `hamur` 0.0.8, `@hamur/adapter-qwik` 0.0.7, `@hamur/tailwind` 0.0.6: gap 1 (the Catch host, `q:cc`), gap 2 (the meta-refresh page at `/guides/index.html`, answered by `slashRedirects`) and gap 4 (the stand-in processor of the `.md` imports, `mdxOnly`) are unchanged, so their workarounds stay. Gaps 5 and the loader and 404 notes are fixed, as above. The build and the deploy needed no config change.

## Status on Hamur 0.1.0 (2026-12-15)

Checked with `hamur`, `@hamur/adapter-qwik` and `@hamur/tailwind` 0.1.0 on Bun 1.4.5; gaps 2, 3 and 4 by a build without the workaround:

- Gap 1: unchanged, the served pages still have the `<div q:cc>` hosts. The selector in `root.css` stays.
- Gap 2: without `slashRedirects`, `/guides/` answers 200 with the redirect page; the other redirects answer their slash form. It stays.
- Gap 3: `DocsLayout.tsx` calls `useFrontmatter()` again and every page prerenders, so this workaround is removed.
- Gap 4: without `mdxOnly` on `remark-gfm` the build fails with `HAMUR_E1178` on the two menus. It stays.

The move needed no config change.

## Status on Hamur 0.6.0 (2026-12-23)

Checked with `hamur`, `@hamur/adapter-qwik` and `@hamur/tailwind` 0.6.0 on Bun 1.5.0; gaps 2 and 4 by a build without the workaround:

- Gap 1: unchanged, the served pages still have the `<div q:cc>` hosts. The selector in `root.css` stays.
- Gap 2: without `slashRedirects`, `/guides/` answers 200 with the redirect page. It stays.
- Gap 4: without `mdxOnly` on `remark-gfm` the build fails with `HAMUR_E1178`. It stays.

The config is a function with a `use` list, the demo's `site.env` follows `mode`, and the blog page names its data in `reads` instead of a load file.

Of 883 URLs, status, redirect, title, description, canonical link and main text match the 0.1.0 deployment on all but the pages, menus and Markdown files that the merge of `main` changed.

### Modules tried on 0.6.0

- `@hamur/fonts` is used: it writes fallback faces with the metrics of Lexend and Lexend Exa. `priority: ['local']` keeps the build from asking font hosts for the families in Monaco's CSS.
- `@hamur/seo` is not used. Its sitemap writes the eight pages with a dot in their last segment, such as `/blog/valibot-v1.6-release-notes/`, without the trailing slash of `app.trailingSlash: 'always'`, and lists `/guides/`, which redirects. With its link checker on, the build was not done after 9 minutes; without it, it takes 1 minute.
- `experimental.mcp` is not used: it refuses browser clients from other origins and the protocol revisions `2025-06-18` and `2025-03-26`, which `/mcp` serves today.
- `feed()` is not used: an item takes one author, and seven posts have two or three.
