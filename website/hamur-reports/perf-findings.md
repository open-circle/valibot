# valibot.dev on Hamur: why it loads and navigates slowly

Original: https://valibot.dev (Qwik City 1, static assets plus a small negotiation Worker).
Port: https://valibot-hamur.srvrun.workers.dev (hamur 0.0.5, @hamur/adapter-qwik 0.0.4, `cloudflare` preset, build in
`website/.output`). Code references are to `productdevbook/hamur` `origin/main` (`517bf14d`) unless they
name the port. Measured 2026-12-10.

## Summary

| #   | Cause                                                                                                       | Where                                                                    | Cost measured                                                                                   | Fix (recommended)                                                                                                    |
| --- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 1   | A client render of a Qwik page loads its segment chunks one after another                                   | adapter-qwik (`src/optimize.ts:38`), core preload (`runtime/preload.ts`) | first click 0.86 s desktop, **5.5 s** Fast 4G + 4x CPU (original 0.27 s / 0.85 s); 61 requests | the adapter lists each route's render segments; the navigator preloads them in one round at navigation (and on hover) |
| 2   | Every link to `/api/*` is a full document load                                                              | core, `build/client-paths.ts:22,41-60,182`                               | 818 API pages never navigate in the app: 155–211 KB of HTML per click, page flashes white       | never collapse a `public/` directory into `/<dir>/**` when a page route lies under it                                 |
| 3   | The import map names all 3,704 chunk and CSS keys, in every document                                        | core, `build/chunks.ts:686-693`, `build/client.ts:267`, `build/manifest.ts:289-303` | 41 KB gzip per page: 64 % of `/`, 45 % of `/guides/introduction/`                              | the map keeps only statically imported chunks; `import()` and CSS keys resolve through the lazily loaded chunk graph |
| 4   | The Worker is 16 MB, nearly all of it page code that never runs at request time                              | core, `build/modules.ts:613-614,1505` (every page in the server route table) | TTFB 0.5–1.06 s in Lighthouse (original 0.04–0.16 s); cold import 243 ms                         | the deployed server bundle leaves out the modules of pages that are only ever served as prerendered files            |
| 5   | The first click first downloads the whole client runtime                                                    | core, start trigger (`runtime/start-trigger.ts:19`, `runtime/handler.ts:1468,2477`) | ~160 KB gzip in 3 serial round trips before the payload fetch (~1 s on Fast 4G)                 | fetch (not run) the entry's static closure once the page is idle                                                     |

The port's own code adds nothing measurable: the Qwik City app was moved as it was. Its `cloudflare.runWorkerFirst` (every
`/guides/*`, `/api/*`, `/blog/*` and `/` through the Worker, for Markdown negotiation) is what exposes cause 4 on every page view,
but the original does the same with a small Worker.

## Method

- **Browser:** Chromium (`/sbin/chromium`) through puppeteer-core on a Namespace instance (8 vCPU, 16 GB) (Cloudflare colo
  IAD), after the Lighthouse batch had finished. Viewport 1350×940. Fresh profile for each run.
  - "desktop": no throttling. "mobile": DevTools Fast 4G (165 ms latency, 9 Mbit/s × 0.9 down, 1.5 Mbit/s × 0.9 up) and 4x CPU
    slowdown (`Emulation.setCPUThrottlingRate`).
  - Path: load `/guides/introduction/`, wait for 2 s network quiet, then click `/guides/installation/` → `/api/` → `/api/object/`
    (no page links straight from installation to object). Each click: hover the link, wait 150 ms (the user's pointer), click.
  - "painted": from the click to two `requestAnimationFrame`s after the new page's `<h1>` is in the DOM (in-app navigation), or
    to the new document's `first-contentful-paint` (full load, from `performance.timeOrigin`).
  - Requests and bytes: CDP `Network.loadingFinished.encodedDataLength` from the click until 2 s of network quiet.
  - 3 runs per site and profile; tables show the median. Script: `website/hamur-reports/nav.mjs`;
    waterfall script `wf.mjs` in the same folder; raw data `nav.json`, `wf.json` there.
- **Lighthouse:** the batch already running on the instance (`~/lh/run.sh`): 3 runs × 5 pages × mobile/desktop × both
  sites, Lighthouse defaults (mobile = simulated Slow 4G + 4x CPU). Medians by `~/navm/lhsum.mjs`.
- **HTML:** `curl` of both sites from a server in Helsinki, then a split of each document by element (import map, Qwik state, vnode
  data, rest), gzip level 6 by `Bun.gzipSync`.
- **Worker:** Cloudflare's own numbers from the deploy log (`~/.config/.wrangler/logs/wrangler-2026-12-09_23-59-47_800.log`); the
  bytes of `.output/server/index.mjs` attributed to sources through `index.mjs.map` (VLQ walk, script `smap.ts` in the scratchpad);
  cold `import()` of the bundle in Node 24 on the instance.

## 1. Navigation

### 1.1 Measured (median of 3)

| Step                                    | Site     | Profile | Painted      | Requests | Bytes  | JS chunks | How                                    |
| --------------------------------------- | -------- | ------- | ------------ | -------- | ------ | --------- | -------------------------------------- |
| introduction → installation (1st click) | original | desktop | 267 ms       | 8        | 4 KB   | 6         | in-app, `q-data.json`                  |
|                                         | port     | desktop | **860 ms**   | 76       | 237 KB | 74        | in-app, `_payloads.json`, `_payload.json` |
|                                         | original | mobile  | 850 ms       | 8        | 4 KB   | 6         | in-app                                 |
|                                         | port     | mobile  | **5,549 ms** | 76       | 237 KB | 74        | in-app                                 |
| installation → /api/                    | original | desktop | 134 ms       | 6        | 2 KB   | 4         | in-app                                 |
|                                         | port     | desktop | 189 ms (FCP) | 20       | 212 KB | 12        | **full document load**                 |
|                                         | original | mobile  | 251 ms       | 6        | 2 KB   | 4         | in-app                                 |
|                                         | port     | mobile  | 487 ms (FCP) | 20       | 211 KB | 12        | **full document load**                 |
| /api/ → /api/object/                    | original | desktop | 181 ms       | 5        | 5 KB   | 3         | in-app                                 |
|                                         | port     | desktop | 174 ms (FCP) | 48       | 158 KB | 39        | **full document load**                 |
|                                         | original | mobile  | 522 ms       | 5        | 5 KB   | 3         | in-app                                 |
|                                         | port     | mobile  | 491 ms (FCP) | 48       | 157 KB | 39        | **full document load**                 |

A one-off smoke run before the batch had the port's first click at 3,278 ms on desktop (cold Worker and cold edge cache).

For a full document load "painted" is only the first paint of the new document: the page goes white, then repaints, and the
browser parses the whole HTML again, import map included; the original never leaves the page.

### 1.2 The first click, request by request (port, mobile profile, ms from the hover)

| ms        | What                                                                                                                    |
| --------- | ----------------------------------------------------------------------------------------------------------------------- |
| 0–247     | entry `bd0c573420c12f7c.js`, 76.6 KB (the start trigger fires on `pointerover`)                                         |
| 261–501   | its static imports: `1e87d1da…` 40.8 KB, `4150ad87…` 24.7 KB, two small ones                                            |
| 516–726   | `#hamur-chunk/graph` `740bc45a…` 17.9 KB, `03243c15…`                                                                    |
| 826–1258  | Qwik's `hamur--update` handler segment and its imports, `/_payloads.json` 4.4 KB, `/guides/installation/_payload.json`  |
| 1200–7169 | **~45 segment chunks of 0.7–4.5 KB, one at a time, ~175 ms apart** (one round trip each), until the page is rendered    |

Desktop shows the same chain at ~20 ms per step (painted 1,081 ms in that run). The original's whole first click on mobile is
`q-data.json` plus 6 chunks requested in parallel within 6 ms of each other (painted 1,333 ms in the waterfall run, of which
693 ms is one long task of its client render).

Why the original is fast here: Qwik City preloads the app's bundles on page load. Its first load fetches 98 scripts,
1,377 KB (table 2.1), so a click finds the code in the cache. The port fetches 14 scripts, 68 KB, and pays at the click.

### 1.3 Cause 1: the segment waterfall (adapter-qwik, with the core's preload)

- `packages/adapter-qwik/src/optimize.ts:38` builds the client with `entryStrategy: { type: "segment" }`: every `component$`,
  `$()` and event handler is its own chunk. The 2,002 client chunks of this app are almost all segments.
- A client render (`update` in `src/client.ts`, the root's `hamur--update` listener in `src/app.tsx`) renders the new tree.
  Qwik resolves each component's render QRL the moment it reaches that component, so a chunk is only requested after its parent
  rendered: the render tree's depth becomes a chain of round trips.
- The core's preload does not cover it. `__hamur_import` (`packages/hamur/src/runtime/preload.ts:170-174`) preloads a chunk's
  **static** closure only. `__hamur_prefetch` (`preload.ts:132-146`) goes one level into `graph.dynamic` and runs on link
  prefetch only. Segments are reached through `import()`, many levels deep.
- **Fix (recommended):** at build, the adapter knows each segment's kind from the optimizer output (`module.segment` in
  `optimize.ts:374-380`). For each route and layout it lists the chunks of the render segments (`component$` render functions,
  `useTask$`/computed closures run during render, not event handlers) reachable from that file's components. The navigator
  then `modulepreload`s that whole list at navigation start, and on link prefetch (hover or visible, which already exists), in
  one parallel round.
  - Expected: the ~45 serial round trips become one; on the mobile profile ~5.5 s → about 1.3–1.5 s (runtime ~1 s, which
    cause 5 then removes, plus one round plus render). On desktop ~0.86 s → ~0.25 s.
  - Trade-off: an over-listed segment costs bytes (a 0.7–4 KB chunk). Event handlers stay lazy, so a heavy one (Monaco,
    jscodeshift in `_CodemodEditor.tsx`) is never preloaded.
  - **Contract:** the adapter has no field today to hand the core a per-route preload list beyond the chunk graph (`build:manifest`
    is where it records its symbol mapping, `src/segments.ts:185-192`). This needs a field in the adapter contract or the
    manifest; that is the orchestrator's decision. Without one, the only adapter-local fix is
    `entryStrategy: "component"` or `"smart"`, which merges a component's segments and makes the chain shorter but not flat.
- Rejected: preloading the full transitive `graph.dynamic` closure of the route chunk in the core alone. It cannot tell render
  from event segments and would pull Monaco on the migration guide.

### 1.4 Cause 2: `/api/**` is treated as a public file tree (core)

- The client path list in the entry holds `public: [..., "/api/**", ...]` (`bd0c573420c12f7c.js`, `var e_={server:[],public:[…]}`).
- `scanPublicFiles` lists every public file, and `collapse` (`packages/hamur/src/build/client-paths.ts:41-60`) writes a directory
  holding more than `MAX_DIR_FILES = 50` (`:22`) files as `/<dir>/**`. The port's build writes 779 `api/<Name>.md` files (the
  Markdown copies for agents), so the whole `/api/` tree becomes "public".
  - `/guides/` (36 `.md`) and `/blog/` stay under the limit and are listed file by file, so they navigate in the app.
- The navigator does not intercept a link to a public path. In the run, the document request for `/api/` has initiator
  `{"type":"other"}`: a plain browser navigation, no script, no console message. Every link to one of the 818 API pages is a
  full load: the HTML again (155–211 KB gzip, 41 KB of it import map), the Worker (cause 4) and a blank frame.
- **Fix:** `collapse` must not write `/<dir>/**` for a directory that a page route lies under (any `hamur.routes` path with that
  prefix). Below such a directory it keeps listing files, or collapses only subdirectories that hold no page.
  - Cost here: 779 paths in the entry's list instead of one pattern, about 25 KB raw / ~5 KB gzip in the entry.
  - The same bug hits any app that puts many files beside its pages (Markdown copies, `llms` files, images per page).
  - A test: a fixture with 51 files in `public/docs/` and a page `/docs/a`: a click on `/docs/a` navigates in the app.

### 1.5 Cause 5: the first click downloads the runtime first (core)

- A resumed Qwik document carries the start trigger in place of the entry (`runtime/handler.ts:697-698,1468,2477`). The entry
  is imported on the first `pointerover`, `focusin` or `click` of a link (`runtime/start-trigger.ts:19`).
- That costs 3 serial round trips (entry 76.6 KB → its imports 66 KB → chunk graph 17.9 KB) before the navigator can even fetch
  the payload: ~730 ms on the mobile profile, before cause 1 starts.
- The entry is large because it holds the route table: 1,712 `__hamur_import(import("#hamur-chunk/…"))` calls (123 KB raw) for
  865 routes, each with a `notFound` loader too.
- **Fix:** once the page is idle (`requestIdleCallback` after `load`), add `<link rel="modulepreload">` for the entry's static
  closure and the chunk graph, without running them; the trigger then finds them in the module cache.
  - Trade-off: ~160 KB gzip on every page view, even when nobody clicks. That is still far below the original's 1,377 KB.
  - An option could keep today's behaviour for apps that want none (Lighthouse keeps the port's lower JS either way, because
    the fetch starts after `load`).

## 2. First load

### 2.1 Lighthouse (median of 3; mobile = Lighthouse default simulated Slow 4G + 4x CPU)

| Page                   | Profile | Site     | Score | FCP ms | LCP ms | TBT ms | SI ms | TTFB ms  | Bytes KB | Requests | JS files | JS KB | HTML KB |
| ---------------------- | ------- | -------- | ----- | ------ | ------ | ------ | ----- | -------- | -------- | -------- | -------- | ----- | ------- |
| `/`                    | mobile  | original | 97    | 1448   | 2417   | 23     | 1448  | 66       | 1571     | 113      | 99       | 1380  | 13      |
|                        |         | port     | 97    | 1791   | 2391   | 0      | 2174  | **721**  | 217      | 15       | 4        | 44    | 61      |
|                        | desktop | original | 100   | 310    | 590    | 0      | 392   | 64       | 1572     | 113      | 99       | 1380  | 13      |
|                        |         | port     | 100   | 531    | 616    | 0      | 761   | **682**  | 173      | 11       | 0        | 0     | 61      |
| `/guides/introduction/`| mobile  | original | 97    | 1372   | 2427   | 5      | 1372  | 77       | 1565     | 110      | 98       | 1377  | 36      |
|                        |         | port     | 96    | 1955   | 2405   | 50     | 2594  | **1064** | 237      | 21       | 12       | 66    | 85      |
|                        | desktop | original | 100   | 476    | 612    | 0      | 479   | 65       | 1565     | 110      | 98       | 1377  | 36      |
|                        |         | port     | 100   | 515    | 555    | 0      | 697   | **497**  | 238      | 23       | 14       | 68    | 85      |
| `/api/object/`         | mobile  | original | 90    | 2048   | 3043   | 133    | 2048  | 157      | 1665     | 112      | 100      | 1379  | 134     |
|                        |         | port     | 93    | 2181   | 2631   | 125    | 2375  | **761**  | 308      | 22       | 13       | 67    | 156     |
|                        | desktop | original | 100   | 569    | 731    | 0      | 589   | 152      | 1665     | 112      | 100      | 1379  | 134     |
|                        |         | port     | 100   | 617    | 657    | 0      | 794   | **499**  | 311      | 26       | 17       | 70    | 155     |
| `/blog/`               | mobile  | original | 99    | 1080   | 2134   | 7      | 1080  | 53       | 1554     | 115      | 99       | 1377  | 13      |
|                        |         | port     | 96    | 1978   | 2391   | 0      | 2101  | **652**  | 205      | 15       | 2        | 43    | 65      |
| `/playground/`         | mobile  | original | 56    | 1074   | 10299  | 609    | 4852  | 54       | 1742     | 119      | 106      | 1436  | 13      |
|                        |         | port     | 79    | 1736   | 2186   | 552    | 5444  | 126      | 1482     | 31       | 20       | 1139  | 61      |

Raw reports: `~/lh/out/*.json` on the instance.

Reading:
- The port loads 5–7x fewer bytes and LCP is equal or better; scores are equal. It loses on **FCP and Speed Index, by roughly
  its TTFB**: 0.5–1.06 s against 0.05–0.16 s. `/playground/` is not in `runWorkerFirst`, and there the TTFB is 75–126 ms.
- The second cost is the document: 61–156 KB gzip HTML against 13–134 KB.

### 2.2 TTFB from the same colo (curl from the instance, IAD, 6 requests each)

| URL                                              | TTFB (s)                                  |
| ------------------------------------------------ | ----------------------------------------- |
| port `/guides/introduction/` (Worker first)      | 0.86, 0.09, 0.09, 0.71, 0.09, 0.51        |
| port `/fonts/lexend-400.woff2` (assets only)      | 0.05, 0.06, 0.07, 0.07, 0.06, 0.06        |
| port `/guides/introduction/_payload.json` (assets)| 0.21, 0.08, 0.07, 0.07, 0.08, 0.09        |
| original `/guides/introduction/`                  | 0.07, 0.09, 0.09, 0.28 (TLS), 0.07, 0.08  |

From a server in Helsinki (colo HEL, low traffic, warm isolate) the port's pages answer in 0.045–0.07 s, the same as the original. The slow
answers are the requests that land on an isolate that has to load the script first: half of them in IAD.

### 2.3 What the HTML holds (gzip bytes, documents as served)

| Page                    | Site     | Total  | Import map | Qwik state           | Qwik vnode | Markup and the rest |
| ----------------------- | -------- | ------ | ---------- | -------------------- | ---------- | ------------------- |
| `/`                     | original | 13,085 | –          | 3,769 (`qwik/json`)  | –          | 9,824               |
|                         | port     | 64,008 | **40,917** | 8,199                | 2,013      | 12,331              |
| `/guides/introduction/` | original | 37,230 | –          | 10,167               | –          | 27,438              |
|                         | port     | 91,605 | **40,917** | 16,225               | 4,460      | 29,638              |
| `/api/object/`          | original | 139,570| –          | 84,165               | –          | 54,949              |
|                         | port     | 203,830| **40,917** | 84,557               | 34,516     | 42,123              |

Raw: `/guides/introduction/` is 414 KB on the port (import map 227 KB), 157 KB on the original. Without the import map the
port's documents would be 22.6 / 50.4 / 161 KB gzip. Qwik 2's `qwik/vnode` data (new in Qwik 2, not Hamur) adds 2–35 KB.
CSS (34.5 vs 33.5 KB gzip) and fonts (the same three preloads) are equal.

### 2.4 Cause 3: the import map (core)

What it holds (`/guides/introduction/`): 3,704 keys.

| Keys                                                     | Count | Raw bytes | Gzip   | Distinct URLs |
| -------------------------------------------------------- | ----- | --------- | ------ | ------------- |
| `#hamur-chunk/*` (entry, graph, 2,002 chunks)            | 2,004 | 108,211   | 32,375 | 2,004         |
| `#hamur-css/*` (846 `route/`, 848 `not-found/`, 4 `outlet-not-found/`, root, layout) | 1,700 | 118,722 | 8,214 | **2** |

Who needs a key in the map:
- Only **17** chunks are imported statically by another chunk (`from"#hamur-chunk/…"` / `import"#hamur-chunk/…"` across
  `.output/public/_hamur/*.js`). Those must resolve synchronously, so they need the map.
- The other 1,985 are reached only through `import()`. `stableChunks` rewrites that to
  `__hamur_import(import("#hamur-chunk/<key>"),"#hamur-chunk/<key>")` (`build/chunks.ts:169-171`), so the bare specifier
  needs the map too. Qwik's loader loads segments by URL from the `q-d:*`/`on:*` attributes and needs no key at all.
- The CSS keys are read by `cssURL` (`runtime/preload.ts:36-39`) during a navigation only; `installPreload` reads chunk URLs from
  the map (`preload.ts:103`). The map is built at `build/chunks.ts:686-693` and `build/client.ts:267` (with `cssImportMap`,
  `build/manifest.ts:289-303`), and written into every document by `runtime/handler.ts:1446-1447,3264`.

**Fix (recommended):** keep the map for what must resolve synchronously; move the rest into the chunk graph module, which is
already fetched lazily on the first `__hamur_import` / `__hamur_preload` call (`preload.ts:147-165`).
1. The map holds the entry, `#hamur-chunk/graph` and the chunks some chunk imports statically. Here: 19 keys, ~1.5 KB raw,
   instead of 41 KB gzip.
2. The graph module gains each chunk's file name (16 hex) and the CSS keys (deduplicated: 2 URLs plus an index per key). The
   runtime builds a URL from the public path the entry was loaded from, so `app.cdnURL`, `HAMUR_APP_CDN_URL` and `?dpl=` still
   apply.
3. `stableChunks` rewrites `import("<url>")` to `__hamur_import("#hamur-chunk/<key>")`, which waits for the graph and calls
   `import(url)`. The module identity is unchanged, since the browser keys modules by URL and the SSR `modulepreload` links use
   the same URLs.

Effect and trade-offs:
- Every HTML document is ~40 KB gzip / 225 KB raw smaller: `/` 64 → ~23 KB gzip. Nothing large is parsed in `<head>` before the
  stylesheets.
- The graph file grows from 17.9 KB to about 50 KB gzip and is fetched once per deploy (immutable), on the first navigation.
- It is renamed whenever any chunk is, which it nearly is today already. The entry still keeps its name, because it reaches the
  graph through its map key, so stable chunk names (the reason for the map) are kept.
- The first `import()` waits for the graph. On the navigation path it is already awaited by the preload, so there is no extra
  round trip.
- With `build.sri` the map's `integrity` section must still name every URL a dynamic import can load: under `build.sri` the
  integrity part stays complete (or SRI keeps today's full map).

Rejected:
- A per-route import map: a map cannot change once a module has loaded, and a later in-app navigation needs keys of other
  routes.
- Hashed URLs inside the chunks: that brings back the rename cascade the map was made to stop.

## 3. The Worker

### 3.1 Size and what it holds

Cloudflare deploy log: `Total Upload: 15766.36 KiB / gzip: 2804.80 KiB`, `Worker Startup Time: 40 ms`. `import()` of
`.output/server/index.mjs` in Node 24 on the instance: 243 ms.

Bytes of `index.mjs` (16,141,407) by source, through its source map:

| Source                                                                                        | KB    |
| --------------------------------------------------------------------------------------------- | ----- |
| `app/pages/api` (compiled MDX of 779 API pages)                                               | 6,332 |
| `app/pages/guides`                                                                            | 1,462 |
| `app/pages/blog`                                                                              | 748   |
| codemod stack of `_CodemodEditor.tsx`: flow-parser 1,715, prettier 1,193, @babel/parser 387, sucrase 282, zod-to-valibot 169, esprima 165, recast 114, ast-types 112, jscodeshift and the rest ~130 | ~4,270 |
| `hamur` 723, `.hamur/virtual/server` 717, `@qwik.dev/core` 227, adapter-qwik 46, symbol map 37 | 1,750 |
| `node:` polyfills (crypto 469, stream 135, assert 106, buffer 41, …)                          | ~770  |
| `app/content/menus`, components, `server/agents`, rest                                        | ~200  |

Every page in this app is prerendered (`prerender.staticPages: true`), and in production the Worker answers pages through
`staticFiles`/`ASSETS` (`server/agents/index.ts` calls `next()`). So ~12.7 MB of the 16 MB is page code (and the libraries
only its event handlers use) that never runs at request time.

### 3.2 Cause 4: why it is there (core)

- The server route table imports every page for the server target (`build/modules.ts:1505`, loaders at `:613-614`). The
  cloudflare preset bundles it into one file, so every page and everything it imports lands in the Worker.
- The Qwik server build inlines `$()` closures (`optimize.ts:31`, `hoist`), so the codemod's `jscodeshift`, prettier and parsers,
  used only in a click handler, are imported by the server copy of the page too.

### 3.3 Cold-start cost

- Script fetch, compile and top-level evaluation of a 2.8 MB gzip / 16 MB script on a cold isolate.
- Measured as the TTFB spread of the same URL in one colo (table 2.2): 0.09 s warm against 0.5–0.86 s cold. Lighthouse
  always gets a fresh connection and mostly a cold isolate: 0.5–1.06 s.
- The original's Worker is a few KB and its cold start does not show.

**Fix (recommended):** a page that is prerendered and is only ever served as its file (no query-dependent render, no request
`load`, not ISR) needs no module in the deployed server bundle.
- The build already runs the prerender against its own server bundle. It then builds the deployed bundle with those pages'
  modules replaced by a stub that answers the prerendered file (or 404 if it is missing).
- Here that drops ~12.7 MB. The Worker would keep `hamur` (0.7 MB), the virtual modules, Qwik's SSR and the agents pipeline.
- Trade-offs:
  - A second server build (the server phase took 1.76 s of this 70 s build).
  - A page the prerender covered can no longer be rendered on demand (a query string the page reads, an `Accept` variant);
    the build must keep any page it cannot prove file-only.
  - The `STATIC_HINT` check (`build/static-hint.ts:7`) already decides "nothing runs on the server" for the whole app; this is
    the same decision made per page.
- Port-side alternative (no Hamur change): none that is clean. Moving the agents stage to its own Worker in front of a static
  build would copy what the original does, but Hamur has no preset for "static files plus my own Worker".

## 4. Recommended order

1. **Cause 2 (`/api/**` collapse):** the smallest change with the biggest visible effect. 818 pages start navigating in the
   app at all. Core, `build/client-paths.ts`.
2. **Cause 1 (render-segment preload):** turns the 5.5 s Fast-4G click into ~1.5 s. adapter-qwik plus a contract field for
   per-route preload lists (orchestrator's decision; without it, `entryStrategy: "smart"` as a stopgap).
3. **Cause 3 (import map only for static imports):** −40 KB gzip on every document and on every full load. Core,
   `build/chunks.ts`, `runtime/preload.ts`.
4. **Cause 4 (prerendered pages out of the deployed server bundle):** −12.7 MB Worker, TTFB from 0.5–1 s to the original's
   ~0.1 s in busy colos. Core, server build and presets.
5. **Cause 5 (idle preload of the entry):** −~0.7 s from the first click on Fast 4G after 1 and 2 are done.

Nothing here was changed or committed; Namespace instance only had scripts added under `~/navm`.
