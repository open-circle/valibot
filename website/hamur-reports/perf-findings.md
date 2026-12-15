# valibot.dev on Hamur: why it loads and navigates slowly

Original: https://valibot.dev (Qwik City 1, static assets plus a small negotiation Worker).
Port: https://valibot-hamur.srvrun.workers.dev (hamur 0.0.5, @hamur/adapter-qwik 0.0.4, `cloudflare` preset, build in
`website/.output`). Code references are to `productdevbook/hamur` `origin/main` (`517bf14d`) unless they
name the port. Measured 2026-12-10 (sections 1 to 4, the first run); re-measured the same day after the port was redeployed
on Hamur main with the fixes below (section 5). Where a number appears twice, the first is the first run.

Status after the third run: causes 1 to 5 are fixed and measured in the deployed port. The second run's full document load on
every click (section 5.5) was a build error, not a Hamur fault, and is gone.

**Correction (2026-12-13, section 9).** The port's `/playground/` LCP of about 2.0 s in every run before the sixth measured the footer's "unofficial copy" note, not the editor, so no statement here that the playground's LCP went from 10.4 s to 2.0 s, or beats the original's, holds. The other four pages are not affected.

## Summary

| #   | Status | Cause                                                                                                       | Where                                                                    | Cost measured                                                                                   | Fix (recommended)                                                                                                    |
| --- | --- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 1   | **Fixed** (productdevbook/hamur#208); confirmed, see 5.5 | A client render of a Qwik page loads its segment chunks one after another                                   | adapter-qwik (`src/optimize.ts:38`), core preload (`runtime/preload.ts`) | first click 0.86 s desktop, **5.5 s** Fast 4G + 4x CPU (original 0.27 s / 0.85 s); 61 requests | the adapter lists each route's render segments; the navigator preloads them in one round at navigation (and on hover) |
| 2   | **Fixed** (productdevbook/hamur#207) | Every link to `/api/*` is a full document load                                                              | core, `build/client-paths.ts:22,41-60,182`                               | 818 API pages never navigate in the app: 155–211 KB of HTML per click, page flashes white       | never collapse a `public/` directory into `/<dir>/**` when a page route lies under it                                 |
| 3   | **Fixed** (productdevbook/hamur#211) | The import map names all 3,704 chunk and CSS keys, in every document                                        | core, `build/chunks.ts:686-693`, `build/client.ts:267`, `build/manifest.ts:289-303` | 41 KB gzip per page: 64 % of `/`, 45 % of `/guides/introduction/`                              | the map keeps only statically imported chunks; `import()` and CSS keys resolve through the lazily loaded chunk graph |
| 4   | **Fixed** (productdevbook/hamur#210, #213) | The Worker is 16 MB, nearly all of it page code that never runs at request time                              | core, `build/modules.ts:613-614,1505` (every page in the server route table) | TTFB 0.5–1.06 s in Lighthouse (original 0.04–0.16 s); cold import 243 ms                         | the deployed server bundle leaves out the modules of pages that are only ever served as prerendered files            |
| 5   | **Fixed** (productdevbook/hamur#215); confirmed, see 5.5 | The first click first downloads the whole client runtime                                                    | core, start trigger (`runtime/start-trigger.ts:19`, `runtime/handler.ts:1468,2477`) | ~160 KB gzip in 3 serial round trips before the payload fetch (~1 s on Fast 4G)                 | fetch (not run) the entry's static closure once the page is idle                                                     |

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

## 5. Re-measured on Hamur main

Same method as section 2.1 and 1.1, on a fresh Namespace instance (8 vCPU, 16 GB, Wolfi, Chromium 149, Node 24.22, Lighthouse
12.8.2), 3 runs, medians, both sites measured again in the same batch. Fixes in the deployed port, all in `productdevbook/hamur`:
a route's render imports preloaded in one round (#208), the import map holding only what must resolve at once (#211),
prerendered pages left out of the deployed server bundle (#210, #213), the client runtime preloaded once the page is idle
(#215), a public folder with a page under it no longer collapsed (#207), no second trailing-slash redirect for a path the
redirects file already redirects (#205). The `_redirects` workaround (`scripts/compat-redirects.ts`) is removed.

### 5.1 Status of each finding

| # | Cause | Status | Evidence |
| - | ----- | ------ | -------- |
| 1 | Segment waterfall on a client render | **Fixed** (productdevbook/hamur#208); **confirmed** | the first click is an in-app navigation of 136 requests and 158 KB, 280 ms on desktop (5.4, 5.5) |
| 2 | `/api/**` treated as a public file tree | **Fixed** (productdevbook/hamur#207) | the entry's path list names 761 `/api/<Name>.md` files and no `/api/**` |
| 3 | Import map of 3,704 keys | **Fixed** (productdevbook/hamur#211) | 19 keys in the map; HTML of `/` 64.0 -> 22.7 KB gzip, `/guides/introduction/` 91.6 -> 49.7 KB gzip |
| 4 | 16 MB Worker | **Fixed** (productdevbook/hamur#210, #213) | 15,766 -> 3,819 KiB, gzip 2,805 -> 871 KiB; startup 40 -> 24 ms; 835 of 844 pages file-only |
| 5 | First click downloads the runtime first | **Fixed** (productdevbook/hamur#215); **confirmed** | 263 KB of JS fetched within 5 s of load, and the click then navigates in the app without a document request (5.3, 5.5) |
| redirects | second `_redirects` rule for `/guides` | **Fixed** (productdevbook/hamur#205) | `compat-redirects.ts` removed, the build output is accepted as written |

### 5.2 Lighthouse, mobile and desktop

The full tables are in `lighthouse.md`. Medians of 3, port before -> now, original now:

| Page | Profile | Perf | FCP ms | LCP ms | TBT ms | TTFB ms |
| ---- | ------- | ---- | ------ | ------ | ------ | ------- |
| `/` | mobile | 97 -> 98 (orig. 97) | 1791 -> 1647 (1465) | 2391 -> 2173 (2414) | 0 -> 0 (6) | 721 -> 212 (45) |
| `/guides/introduction/` | mobile | 96 -> 98 (97) | 1955 -> 1719 (1375) | 2405 -> 2169 (2417) | 50 -> 24 (0) | 1064 -> 294 (37) |
| `/api/object/` | mobile | 93 -> 94 (95) | 2181 -> 2008 (1983) | 2631 -> 2458 (2586) | 125 -> 71 (100) | 761 -> 191 (122) |
| `/blog/` | mobile | 96 -> 98 (98) | 1978 -> 1591 (1080) | 2391 -> 2045 (2274) | 0 -> 0 (0) | 652 -> 330 (49) |
| `/playground/` | mobile | 79 -> 81 (59) | 1736 -> 1569 (1487) | 2186 -> 1987 (10411), footer note, see section 9 | 552 -> 559 (483) | 126 -> 56 (35) |
| `/` | desktop | 100 -> 100 (100) | 531 -> 468 (308) | 616 -> 556 (615) | 0 -> 0 (0) | 682 -> 235 (48) |
| `/guides/introduction/` | desktop | 100 -> 100 (100) | 515 -> 503 (362) | 555 -> 543 (658) | 0 -> 0 (0) | 497 -> 229 (49) |
| `/api/object/` | desktop | 100 -> 100 (100) | 617 -> 531 (571) | 657 -> 571 (699) | 0 -> 0 (0) | 499 -> 199 (145) |

- Scores are equal or better than the original on every page but `/api/object/` (94 against 95) and the desktop playground
  is still ahead (98 -> 98 against 92).
- FCP is still behind the original by 150 to 500 ms on mobile: the TTFB is 190 to 330 ms against 37 to 122 ms. It is
  half of what it was; the rest is the cold isolate (a curl of the same URL from the instance: 0.03, 0.05, 0.19, 0.20, 0.20, 0.21 s).
- The port's byte weight went up on Lighthouse (`/` 217 -> 334 KB, `/guides/introduction/` 237 -> 398 KB) because the runtime is
  now fetched when the page is idle. The original is 1,565 to 1,665 KB.

### 5.3 First click, and what the idle page downloads (Fast 4G, 4x CPU)

Script `nav-idle.mjs`: load `/guides/introduction/`, wait 5 s without touching it, hover `/guides/installation/`, wait 150 ms, click.
Third run (port built from the published packages), medians of 3.

| Site | Load | Fetched during the 5 s idle | Page weight after 5 s | First click painted | Click requests / KB |
| ---- | ---- | --------------------------- | --------------------- | ------------------- | ------------------- |
| original | 210 KB (26 KB JS, 4 files) | 1,354 KB (1,350 KB JS) | 1,564 KB | 2,080 ms (runs 1,764 / 2,201 / 2,080), in-app | 8 / 4 KB |
| port | 130 KB (no JS) | 268 KB (263 KB JS, 20 files) | 397 KB | 1,974 ms (runs 2,075 / 1,974 / 1,604), **in-app** | 136 / 158 KB |

Second run (full document load on every click): port 971 ms, 146 requests, 168 KB; original 846 ms. The original's number moved
from 846 to 2,080 ms with the same script, so the two are within the noise of the instance; the port's first click is no longer
behind it. The first run's first click on the port (no idle wait) was 5,549 ms in-app.

### 5.4 Navigation path (section 1.1 path, port before -> second run -> now, original now)

| Step | Profile | original | port, before | port, second run | port, now | port now: full loads / requests at paint / JS files |
| ---- | ------- | -------- | ------------ | ---------------- | --------- | ----------------------------------------------- |
| introduction -> installation | desktop | 234 ms | 860 ms in-app | 305 ms (FCP), full | 279 ms in-app | 0 of 3 / 136 / 134 |
| installation -> /api/ | desktop | 140 ms | 189 ms (FCP), full | 256 ms (FCP), full | 109 ms in-app | 0 of 3 / 5 / 11 |
| /api/ -> /api/object/ | desktop | 180 ms | 174 ms (FCP), full | 272 ms (FCP), full | 181 ms in-app | 0 of 3 / 4 / 3 |
| introduction -> installation | mobile | 951 ms | 5,549 ms in-app | 1,101 ms (FCP), full | 1,530 ms in-app | 0 of 3 / 130 / 134 |
| installation -> /api/ | mobile | 270 ms | 487 ms (FCP), full | 946 ms (FCP), full | 492 ms in-app | 0 of 3 / 5 / 11 |
| /api/ -> /api/object/ | mobile | 579 ms | 491 ms (FCP), full | 965 ms (FCP), full | 1,610 ms in-app | 0 of 3 / 4 / 3 |

Individual mobile runs: first click 1,261 / 1,530 / 1,837 ms; `/api/` 448 / 492 / 545 ms; `/api/object/` 933 / 1,772 / 1,610 ms.
Original, mobile: 1,015 / 951 / 929, 272 / 252 / 270, 529 / 579 / 586 ms. No click made a document request or a failed request,
on either site. On desktop the port is within 50 ms of the original on every click and ahead on `/api/`. On Fast 4G + 4x CPU
the first click is about 0.6 s behind (it still fetches 134 chunks of the page's render imports, 158 KB, in one round) and
`/api/object/` is 0.4 to 1.2 s behind with 3 JS files and 6 KB: the spread of its runs is wider than the gap to the original's
runs, so no cause is read from it. First load on the same runs (`nav.mjs`): original FCP 224 ms desktop / 672 ms mobile, port
396 ms / 692 ms, port 29 requests and 397 KB.

### 5.5 The full document load of the second run, and the third run

The second run turned every click into a full document load. The hover started the client entry, which dispatched
`hamur--start`; the document's `q-d:hamur--start="_#s12898"` made the Qwik loader import the file named `_`, and `GET /_hamur/_`
answered 404:

```
TypeError: Failed to fetch dynamically imported module: https://valibot-hamur.srvrun.workers.dev/_hamur/_
```

Cause: that deploy was built from raw tarballs of the packages (the adapter with its `.tsx` sources) instead of the published
layout (`dist/*.qwik.mjs`). Under `node_modules` the optimizer took only `*.qwik.mjs`, so the adapter's own `$()` handlers were never
optimized and ran as runtime QRLs with the chunk `_`. It was a build-method error; productdevbook/hamur#217 makes the optimizer
take the adapter's sources wherever it is installed, so a raw-tarball build works too. The port was redeployed from the
published-layout preview packages.

Third run: opening `/guides/introduction/` in Chromium, waiting 4 s, hovering and clicking "Next page" navigates to
`/guides/installation/` without a document request, a 404 or a console message (a marker set on `window` survives the click).
The three runs of `nav.mjs` and `nav-idle.mjs` on both profiles have no full document load and no failed request. Causes 1 and 5
are confirmed by section 5.3 and 5.4: the idle page fetches the client runtime (263 KB of JS in 5 s), and the first click is an
in-app navigation that loads the route's render imports in one round (130 to 136 requests, 158 KB) instead of the 61 to 76 serial
requests of the first run.

Lighthouse was not run again: the page weight at load is unchanged (397 KB against 399 KB) and so is the idle fetch.

## 6. Fourth run: Hamur main, 2026-12-12

Hamur `e8f04db83`, packages `0.0.0-preview-e8f04db` built in the published layout, port redeployed unchanged (Worker version `ffa2079e-08b5-42c0-971f-ae79e8acd682`), fresh Namespace instance (8 vCPU, 16 GB), 3 rounds, original and port in each round. Lighthouse tables: `lighthouse.md`.

Clicks (`nav.mjs`, path installation -> `/api/` -> `/api/object/`, painted ms, median of 3; none was a full document load):

| Step | desktop original | desktop port | mobile original | mobile port |
| ---- | ---------------- | ------------ | --------------- | ----------- |
| `/guides/installation/` (first click) | 285 | 294 | 1,141 | 1,390 |
| `/api/` | 155 | 132 | 304 | 474 |
| `/api/object/` | 198 | 213 | 656 | 1,005 |

The port's first click makes 129 to 136 requests (157 KB) and the original 7 to 8 (4 KB); later clicks are 4 to 5 requests on both.

Idle then click (`nav-idle.mjs`, Fast 4G, 4x CPU, medians of 3):

| Site | Load | Fetched in 5 s idle | After 5 s | First click painted | Click requests / KB |
| ---- | ---- | ------------------- | --------- | ------------------- | ------------------- |
| original | 152 KB | 1,416 KB (1,354 KB JS) | 1,568 KB | 1,020 ms (1,020 / 1,225 / 969) | 8 / 4 |
| port | 130 KB | 269 KB (264 KB JS) | 399 KB | 1,257 ms (1,323 / 1,257 / 1,166) | 136 / 157 |

Against the third run (port first click 1,974 ms, original 2,080 ms): the port's click is faster in absolute terms (1,257 ms), the original's moved to 1,020 ms, so the instances differ by up to a factor of 2 and only the same-run ratio counts: the port is 1.2x the original on the first click and 1.1 to 1.5x on later mobile clicks. No document request, failed request or console error in any of the 12 runs of each script.

Site check on the deployed port (Chromium, desktop): `/`, `/guides/introduction/`, `/api/object/`, `/blog/` and `/playground/` answer 200 and render; a click on a link of `/`, `/guides/introduction/`, `/api/object/` and `/blog/` and of the playground's page navigates in the app (a `window` marker survives); the console has no error or warning on any of them.

## 7. Fifth run: Hamur main, 2026-12-12

Hamur `0f062c4eb`, packages `0.0.0-preview-0f062c4` built in the published layout (`bun scripts/release.ts --preview=<sha>`, then `bun pm pack` of `hamur`, `@hamur/adapter-qwik` and `@hamur/tailwind` from `dist-publish`), port built unchanged and redeployed to the same Worker (version `c17585e7-9148-4ca3-afb4-9a5c573a1a9d`), fresh Namespace instance (8 vCPU, 16 GB), 3 rounds, original and port in each round. This main preloads a resumed page's render closure once the page is idle (productdevbook/hamur#320) and the chunks of a prerendered page's eager islands (#335). Lighthouse tables: `lighthouse.md`.

Clicks (`nav.mjs`, path installation -> `/api/` -> `/api/object/`, painted ms, median of 3; none was a full document load):

| Step | desktop original | desktop port | mobile original | mobile port |
| ---- | ---------------- | ------------ | --------------- | ----------- |
| `/guides/installation/` (first click) | 250 | 180 | 814 | 918 |
| `/api/` | 127 | 151 | 251 | 431 |
| `/api/object/` | 133 | 181 | 511 | 898 |

The port's first click makes 18 requests and 19 to 21 KB (fourth run: 129 to 136 requests, 157 KB); the original makes 8 and 4 KB. Later clicks are 6 to 13 requests (the `/api/` click on the port makes 13) and 6 to 9 KB on the port, 5 to 6 requests and 2 to 5 KB on the original.

Idle then click (`nav-idle.mjs`, Fast 4G, 4x CPU, medians of 3):

| Site | Load | Fetched in 5 s idle | After 5 s | First click painted | Click requests / KB |
| ---- | ---- | ------------------- | --------- | ------------------- | ------------------- |
| original | 152 KB | 1,416 KB (1,354 KB JS) | 1,568 KB | 847 ms (803 / 847 / 964) | 8 / 4 |
| port | 130 KB | 388 KB (383 KB JS) | 518 KB | 995 ms (881 / 995 / 1,025) | 18 / 18 to 21 |

The idle page now fetches 119 KB more than in the fourth run (269 -> 388 KB): that is the render closure moved from the click to the idle time. The first click on the port is 1.17x the original (fourth run 1.2x), and in absolute terms 995 ms against 1,257 ms. Lighthouse mobile is unchanged (perf 98, 98, 95, 98, 85; LCP 2.0 to 2.5 s); its byte weight and request count rise by the same idle fetch (`/` 333 -> 456 KB, 17 -> 85 requests). No document request, failed request or console error in any of the 12 runs of each script.

Site check on the deployed port (Chromium, desktop): `/`, `/guides/introduction/`, `/api/object/`, `/blog/` and `/playground/` answer 200 and render (the playground has no `<h1>`); a click on a link of each navigates in the app (a `window` marker survives); the console has no error or warning on any of them.

## 8. Sixth run: Hamur main, 2026-12-13

Hamur `d87b363a9`, packages `0.0.0-preview-d87b363` built in the published layout (`bun scripts/release.ts --preview=<sha>`, then `bun pm pack` of `hamur`, `@hamur/adapter-qwik` and `@hamur/tailwind` from `dist-publish`), port built with `build.cloudflare:demo` unchanged and redeployed to the same Worker (version `7d57adb7-9f3c-435a-a73f-9001f973b329`), fresh Namespace instance (8 vCPU, 16 GB), original and port interleaved in 7 rounds. This main preloads the app modules chunk once the page is idle and keeps the Qwik update listener (productdevbook/hamur#350), writes no canonical or `og:url` on error pages (#349) and writes Qwik's loader in the head (#354). Lighthouse (12.8.2, 3 rounds, mobile): `lighthouse.md`.

Clicks (`nav.mjs`, path installation -> `/api/` -> `/api/object/`, painted ms, median of 7; none was a full document load):

| Step | desktop original | desktop port | mobile original | mobile port |
| ---- | ---------------- | ------------ | --------------- | ----------- |
| `/guides/installation/` (first click) | 218 (fifth run 250) | 162 (180) | 917 (814) | 727 (918) |
| `/api/` | 108 | 105 | 267 (251) | 431 (431) |
| `/api/object/` | 131 | 181 | 593 (511) | 850 (898) |

The first click on the port makes 17 requests and 20 KB (fifth run: 18 and 19 to 21 KB); the original makes 8 and 4 KB. Later clicks on the port are 6 requests (13 on `/api/`, as before) and 7 to 9 KB, on the original 5 to 6 requests and 2 to 5 KB. The first click on mobile is now faster on the port than on the original (0.79x; fifth run 1.13x); the later mobile clicks are 1.6x and 1.4x the original's (fifth run 1.7x and 1.8x).

Idle then click (`nav-idle.mjs`, Fast 4G, 4x CPU, median of 7):

| Site | Load | Fetched in 5 s idle | First click painted | Click requests / KB |
| ---- | ---- | ------------------- | ------------------- | ------------------- |
| original | 152 KB | 1,568 KB (1,380 KB JS) | 966 ms (918 / 946 / 966 / 1,177 / 981 / 1,033 / 961) (fifth run 847) | 8 / 4 |
| port | 129 KB | 518 KB (383 KB JS) | 813 ms (777 / 851 / 885 / 848 / 813 / 782 / 766) (fifth run 995) | 17 / 20 |

The port's first click after idle is 0.84x the original's (fifth run 1.17x), and the idle fetch is the same as in the fifth run (518 KB). The instance moves the original by 0.1 s between runs, so only the same-run ratio counts. No click was a full document load in any of the 28 runs of `nav.mjs` and 14 of `nav-idle.mjs`.

Lighthouse mobile (`lighthouse.md`): perf 97, 98, 95, 98, 61 (fifth run 98, 98, 95, 98, 85), LCP 2.30, 2.16, 2.45, 2.05 and 12.9 s (2.17, 2.17, 2.47, 2.07, 2.00 s), FCP 1.64, 1.79, 2.02, 1.59 and 1.61 s (1.57, 1.72, 2.09, 1.67, 1.63 s). The first four pages are unchanged within noise. The playground's LCP of the earlier runs (2.0 s) measured the footer's "unofficial copy" note, which the port's commit `e9a21fb9` removed; the 9.5 to 13 s are the editor's, as on the original (10.4 s). This was not a Hamur regression (section 9).

TTFB: Lighthouse 210 to 370 ms on the port's Worker-first pages (fifth run 200 to 390 ms), 40 to 130 ms on the original. `curl` from the instance, 8 requests of `/guides/introduction/` each: port 64 to 385 ms (a warm isolate answers in about 65 ms, a cold one in 190 to 385 ms), original 31 to 74 ms.

Checks on the deployed port: `/blog/valibot-v1.6-release-notes/` has one `<script id="qwikloader">`, in `<head>` (offset 3,352, before `</head>` at 10,525), none in the content (fixed by #354); a 404 (`/nope/`, `/guides/nope/`, `/api/nope/`) has one `canonical` and one `og:url`, both `https://valibot.dev/404.html`, which are the port's own from `_not-found.tsx`, and Hamur adds none of the requested path (fixed by #349); `/guides/` answers 302. The port keeps its `_not-found.tsx` tags, because they match valibot.dev's `404.html`.

## 9. Seventh run: Hamur main, 2026-12-13

Hamur `d3e1524ef`, packages `0.0.0-preview-d3e1524`, port built with `build.cloudflare:demo` unchanged and redeployed to the same Worker (version `b664a1aa-59a8-4678-ae85-8f64b75cd1f8`), fresh Namespace instance (8 vCPU, 16 GB), original and port interleaved in 7 rounds. This main starts the idle preload only after the page's own files have finished loading (productdevbook/hamur#356). Lighthouse (12.8.2, 3 rounds, mobile): `lighthouse.md`.

**The playground's earlier LCP was the footer.** The port's LCP on `/playground/` of about 2.0 s (first to fifth run; 0.5 s on desktop) measured the footer's "unofficial copy" note, a `<p>`. The port's commit `e9a21fb9` removed that note, which is why the sixth run showed 12.9 s: the port's source changed, Hamur did not regress. The LCP element is now Monaco's `div.view-line > span`, as on valibot.dev, and the two sites are equal (10.1 s against 10.4 s, perf 63 against 64). Sections 5 and 6, and the playground's perf scores of 79 to 85, must be read with this: the port never was faster than the original on the playground.

Clicks (`nav.mjs`, path installation -> `/api/` -> `/api/object/`, painted ms, median of 7; none was a full document load). The instance was noisier than in the sixth run (the first mobile click of the port ranges 641 to 1,715 ms, the original's 764 to 1,506 ms), so read the medians as equal where they are close:

| Step | desktop original | desktop port | mobile original | mobile port |
| ---- | ---------------- | ------------ | --------------- | ----------- |
| `/guides/installation/` (first click) | 219 (sixth run 218) | 144 (162) | 897 (917) | 915 (727) |
| `/api/` | 120 | 105 | 253 (267) | 447 (431) |
| `/api/object/` | 128 | 213 | 517 (593) | 962 (850) |

The first click on the port makes 17 requests and 20 KB, the original 8 and 4 KB; later clicks are 6 requests (13 on `/api/`) and 7 to 9 KB on the port.

Idle then click (`nav-idle.mjs`, Fast 4G, 4x CPU, median of 7):

| Site | Load | Fetched in 5 s idle | First click painted | Click requests / KB |
| ---- | ---- | ------------------- | ------------------- | ------------------- |
| original | 152 KB | 1,568 KB (1,380 KB JS) | 786 ms (1,167 / 786 / 752 / 798 / 830 / 765 / 763) | 8 / 4 |
| port | 130 KB | 518 KB (383 KB JS) | 666 ms (800 / 647 / 665 / 683 / 727 / 663 / 666) | 17 / 20 |

After idle the port's first click is 0.85x the original's (sixth run 0.84x). Without the idle wait, the first mobile click is a tie (915 against 897 ms); in the sixth run it was 0.79x. The later mobile clicks are 1.8x and 1.9x the original's (sixth run 1.6x and 1.4x), and the idle fetch is unchanged, so #356 changed neither the bytes nor, outside noise, the click times.

Lighthouse mobile: perf 98, 98, 96, 99, 63 (original 97, 97, 92, 98, 64); LCP 2.16, 2.16, 2.45, 2.04 and 10.1 s (original 2.43, 2.44, 3.05, 2.30 and 10.4 s); FCP 1.57, 1.77, 2.07, 1.58 and 1.56 s (original 1.39, 1.38, 2.00, 1.11 and 1.07 s). TTFB: 190 to 280 ms on the port's Worker-first pages, 30 to 109 ms on the original; `curl` of `/guides/introduction/`, 8 requests: port 40 to 390 ms, original 36 to 97 ms.

## 10. Eighth run: the published Hamur 0.0.8, 2026-12-14

`hamur` 0.0.8, `@hamur/adapter-qwik` 0.0.7, `@hamur/tailwind` 0.0.6 from npm (the earlier runs used preview builds of main); port built with `build.cloudflare:demo` and redeployed to the same Worker (version `a90e10a2-a0b1-42f8-9c72-ecffd9dec389`), fresh Namespace instance (8 vCPU, 16 GB). Lighthouse (12.8.2, mobile, median of 5, original and port interleaved): `lighthouse.md`.

- The config needed no change: the port sets none of the renamed `experimental` keys. The server bundle is 7.49 MB (835 of 843 prerendered pages served as files only).
- URL check of 869 paths (`check-urls.ts`, `paths.txt`, from the instance): the deploy before, the local build of 0.0.8 under `wrangler dev` and the deploy after answer the same status, location and title on every path (0 differences); against valibot.dev the one difference is `/api/null/`, as before. The text and the head tags of 8 pages (`/`, a guide, an API page, the blog index and a post, the playground, a nested guide, a 404) are equal between the deploy before and the build of 0.0.8.
- Workarounds checked against 0.0.8: the Catch host selector (`q:cc`), `mdxOnly` (the stand-in processor in `runMarkdownPlugins`) and `slashRedirects` (`/guides/index.html` is still a meta-refresh page and `_redirects` has no `/guides/` rule) are still needed, so none was removed; their notes now say 0.0.8.
- Lighthouse mobile: perf 98, 98, 95, 98, 50 (original 98, 97, 90, 98, 56); LCP 2.18, 2.18, 2.46, 2.08 and 10.5 s (original 2.42, 2.44, 3.04, 2.28 and 10.4 s). The first four pages are as in the seventh run; the playground is lower on the median of 5 (TBT 768 against 625 ms for the original), with the original's own score also lower than in the seventh run (56 against 64).

## 11. Ninth run: the published Hamur 0.1.0, 2026-12-15

`hamur`, `@hamur/adapter-qwik` and `@hamur/tailwind` 0.1.0 from npm, with valibot's `main` of 2026-12-15 merged; port built with `build.cloudflare:demo` and deployed to the same Worker (version `fd1971cf`), fresh Namespace instance (8 vCPU, 16 GB) with nothing else running, each URL of both sites requested once first. `nav.mjs` and `nav-idle.mjs` unchanged, original and port interleaved in 7 rounds. Lighthouse (12.8.2, 3 rounds, mobile and desktop): `lighthouse.md`. Each cell is the median with the lowest and highest run in brackets; overlapping ranges are a tie.

Clicks (`nav.mjs`, path installation -> `/api/` -> `/api/object/`, painted ms, 7 runs; none was a full document load):

| Step | desktop original | desktop port | mobile original | mobile port |
| ---- | ---------------- | ------------ | --------------- | ----------- |
| `/guides/installation/` (first click) | 248 (213-322) | 197 (178-479) | 1,321 (1,198-1,563) | 1,179 (936-1,536) |
| `/api/` | 120 (78-136) | 93 (86-215) | 327 (252-409) | 312 (247-390) |
| `/api/object/` | 164 (148-244) | 179 (162-214) | 892 (740-1,099) | 835 (666-1,242) |

Every row is a tie. The first click on the port makes 17 requests and 34 KB (seventh run 17 and 20 KB), the original 8 and 4 KB. Later clicks on the port are 5 to 12 requests and 4 to 11 KB, on the original 5 to 6 requests and 2 to 5 KB.

Idle then click (`nav-idle.mjs`, Fast 4G, 4x CPU, 7 runs):

| Site | Load | Page weight after 5 s idle | First click painted | Click requests / KB |
| ---- | ---- | -------------------------- | ------------------- | ------------------- |
| original | 152 KB | 1,568 KB (1,380 KB JS) | 1,132 ms (1,352 / 1,132 / 1,544 / 1,120 / 1,097 / 1,066 / 1,296) | 8 / 4 |
| port | 131 KB | 514 KB (320 KB JS) | 1,157 ms (1,352 / 1,025 / 1,120 / 1,157 / 1,298 / 916 / 1,441) | 17 / 34 |

- The first click after idle is a tie (916-1,441 against 1,066-1,544 ms). The port's lead of the sixth and seventh runs (0.84x and 0.85x) did not show again.
- The later mobile clicks are ties too, where the seventh run had the port at 1.8x and 1.9x the original's time. The instance was slower for both sites (the original's first mobile click 1,321 against 897 ms), so only the comparison within this run counts. The run does not show which Hamur change, if any, closed the gap.
