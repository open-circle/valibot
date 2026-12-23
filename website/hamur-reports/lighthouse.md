# Lighthouse: valibot.dev against the Hamur copy

Lighthouse 12.8.2, Chromium 149, headless, on one Namespace instance (8 vCPU, 16 GB, US East) for both sites, run by `lighthouse.sh`:
3 rounds, each round runs every page and profile on the original and then on the copy, so both meet the same network and load.
Mobile is Lighthouse's default (simulated slow 4G, 4x CPU); desktop is `--preset=desktop`. Each cell is the median of 3 runs.
Measured 2026-12-10 against https://valibot.dev and https://valibot-hamur.srvrun.workers.dev, twice: "port, before" is the first run (Hamur 0.0.5 as released), "port, now" is the second, on a fresh instance after the port was redeployed on Hamur main (productdevbook/hamur#207, #208, #210, #211, #213, #215). Both sites were measured again in the second run, so the original rows are the second run's.

A third run measured clicks only (`nav.mjs`, `nav-idle.mjs`; `perf-findings.md` 5.3 to 5.5); the Lighthouse tables below are the second run's, because the page weight at load did not change (397 KB against 399 KB) and neither did the idle fetch.

**Correction (2026-12-13, seventh run).** Every port row of `/playground/` marked "LCP: footer note", in the mobile and desktop tables of the first to the fifth run, has an LCP that measured the footer's "unofficial copy" note, not the editor: the `<p>` was the largest contentful paint, at about 2.0 s on mobile and 0.5 s on desktop. The original's LCP there is the editor (Monaco's `div.view-line > span`, 10.3 to 10.4 s on mobile). The port's commit `e9a21fb9` removed that note, so from the sixth run on the port's LCP is the editor's too (sixth run 12.9 s, seventh run 10.1 s, the original 10.4 s), and the statements "the playground went from 10.4 to 2.0 s" and "the playground's LCP is better than the original's" in the earlier sections do not hold. The perf scores of those rows (79 to 85 against 59 to 62) came from that LCP and are not a Hamur result either. The other four pages are not affected.

The demo is `noindex` on purpose (`build.cloudflare:demo`), which is why its SEO score is lower.
KB is Lighthouse's total byte weight: the original prefetches its client code on load; the copy now fetches its client runtime once the page is idle (productdevbook/hamur#215), which is why its KB went up from 217 to 334 on `/`. The columns TTFB, requests and HTML KB were not recorded for "port, before" in this table (see `perf-findings.md` 2.1).

### mobile (median of 3)

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTFB ms | KB | requests | HTML KB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original | 97 | 96 | 100 | 92 | 1465 | 2414 | 6 | 0.000 | 1465 | 45 | 1571 | 113 | 13 |
| `/` | port, before | 97 | 96 | 100 | 61 | 1791 | 2391 | 0 | 0.000 | 2174 | n/a | 217 | n/a | n/a |
| `/` | **port, now** | 98 | 96 | 100 | 61 | 1647 | 2173 | 0 | 0.000 | 1647 | 212 | 334 | 18 | 23 |
| `/` | original, 2026-12-12 | 97 | 96 | 100 | 92 | 1378 | 2428 | 3 | 0.000 | 1378 | 48 | 1575 | 113 | 13 |
| `/` | **port, main 2026-12-12** | 98 | 96 | 100 | 61 | 1576 | 2176 | 0 | 0.000 | 1576 | 192 | 333 | 17 | 24 |
| `/` | original, fifth run | 98 | 96 | 100 | 92 | 1087 | 2443 | 9 | 0.000 | 1087 | 66 | 1575 | 113 | 13 |
| `/` | **port, fifth run** | 98 | 96 | 100 | 61 | 1569 | 2169 | 0 | 0.000 | 1569 | 288 | 456 | 85 | 24 |
| `/guides/introduction/` | original | 97 | 96 | 100 | 85 | 1375 | 2417 | 0 | 0.000 | 1375 | 37 | 1565 | 110 | 36 |
| `/guides/introduction/` | port, before | 96 | 96 | 100 | 54 | 1955 | 2405 | 50 | 0.000 | 2594 | n/a | 237 | n/a | n/a |
| `/guides/introduction/` | **port, now** | 98 | 96 | 100 | 54 | 1719 | 2169 | 24 | 0.000 | 1719 | 294 | 398 | 28 | 48 |
| `/guides/introduction/` | original, 2026-12-12 | 97 | 96 | 100 | 85 | 1385 | 2439 | 4 | 0.000 | 1385 | 65 | 1568 | 110 | 36 |
| `/guides/introduction/` | **port, main 2026-12-12** | 98 | 96 | 100 | 54 | 1693 | 2143 | 15 | 0.000 | 1693 | 196 | 397 | 27 | 49 |
| `/guides/introduction/` | original, fifth run | 97 | 96 | 100 | 85 | 1376 | 2420 | 11 | 0.000 | 1376 | 54 | 1568 | 110 | 36 |
| `/guides/introduction/` | **port, fifth run** | 98 | 96 | 100 | 54 | 1722 | 2172 | 31 | 0.000 | 1786 | 204 | 517 | 124 | 50 |
| `/api/object/` | original | 95 | 96 | 100 | 92 | 1983 | 2586 | 100 | 0.000 | 1983 | 122 | 1665 | 112 | 134 |
| `/api/object/` | port, before | 93 | 96 | 100 | 61 | 2181 | 2631 | 125 | 0.000 | 2375 | n/a | 308 | n/a | n/a |
| `/api/object/` | **port, now** | 94 | 96 | 100 | 61 | 2008 | 2458 | 71 | 0.000 | 2008 | 191 | 470 | 32 | 118 |
| `/api/object/` | original, 2026-12-12 | 93 | 96 | 100 | 92 | 1998 | 3048 | 48 | 0.000 | 1998 | 114 | 1668 | 112 | 133 |
| `/api/object/` | **port, main 2026-12-12** | 95 | 96 | 100 | 61 | 2016 | 2454 | 105 | 0.000 | 2016 | 301 | 469 | 28 | 120 |
| `/api/object/` | original, fifth run | 91 | 96 | 100 | 92 | 2110 | 3043 | 110 | 0.000 | 2110 | 132 | 1667 | 112 | 133 |
| `/api/object/` | **port, fifth run** | 95 | 96 | 100 | 61 | 2087 | 2471 | 102 | 0.000 | 2087 | 276 | 594 | 128 | 121 |
| `/blog/` | original | 98 | 100 | 100 | 92 | 1080 | 2274 | 0 | 0.000 | 1080 | 49 | 1555 | 115 | 13 |
| `/blog/` | port, before | 96 | 96 | 100 | 61 | 1978 | 2391 | 0 | 0.000 | 2101 | n/a | 205 | n/a | n/a |
| `/blog/` | **port, now** | 98 | 96 | 100 | 61 | 1591 | 2045 | 0 | 0.000 | 1591 | 330 | 324 | 20 | 29 |
| `/blog/` | original, 2026-12-12 | 98 | 100 | 100 | 92 | 1081 | 2282 | 5 | 0.000 | 1081 | 67 | 1558 | 115 | 13 |
| `/blog/` | **port, main 2026-12-12** | 98 | 96 | 100 | 61 | 1601 | 2062 | 0 | 0.000 | 1601 | 265 | 365 | 21 | 29 |
| `/blog/` | original, fifth run | 98 | 100 | 100 | 92 | 1107 | 2308 | 6 | 0.000 | 1107 | 83 | 1558 | 115 | 13 |
| `/blog/` | **port, fifth run** | 98 | 96 | 100 | 61 | 1665 | 2067 | 0 | 0.000 | 1665 | 390 | 443 | 87 | 30 |
| `/playground/` | original | 59 | 96 | 100 | 92 | 1487 | 10411 | 483 | 0.000 | 4490 | 35 | 1742 | 119 | 13 |
| `/playground/` | port, before (LCP: footer note) | 79 | 96 | 100 | 58 | 1736 | 2186 | 552 | 0.000 | 5444 | n/a | 1482 | n/a | n/a |
| `/playground/` | **port, now (LCP: footer note)** | 81 | 96 | 100 | 58 | 1569 | 1987 | 559 | 0.000 | 5132 | 56 | 1642 | 41 | 24 |
| `/playground/` | original, 2026-12-12 | 62 | 96 | 100 | 92 | 1073 | 10387 | 421 | 0.000 | 4566 | 34 | 1753 | 119 | 13 |
| `/playground/` | **port, main 2026-12-12 (LCP: footer note)** | 84 | 96 | 100 | 58 | 1544 | 1994 | 433 | 0.000 | 4995 | 47 | 1639 | 36 | 25 |
| `/playground/` | original, fifth run | 60 | 96 | 100 | 92 | 1074 | 10281 | 433 | 0.000 | 4762 | 60 | 1753 | 119 | 13 |
| `/playground/` | **port, fifth run (LCP: footer note)** | 85 | 96 | 100 | 58 | 1625 | 2000 | 344 | 0.000 | 5958 | 65 | 1729 | 113 | 25 |

### desktop (median of 3)

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTFB ms | KB | requests | HTML KB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original | 100 | 96 | 100 | 92 | 308 | 615 | 0 | 0.000 | 308 | 48 | 1571 | 113 | 13 |
| `/` | port, before | 100 | 96 | 100 | 61 | 531 | 616 | 0 | 0.000 | 761 | n/a | 173 | n/a | n/a |
| `/` | **port, now** | 100 | 96 | 100 | 61 | 468 | 556 | 0 | 0.000 | 468 | 235 | 334 | 18 | 23 |
| `/` | original, 2026-12-12 | 100 | 96 | 100 | 92 | 303 | 552 | 0 | 0.000 | 330 | 49 | 1575 | 113 | 13 |
| `/` | **port, main 2026-12-12** | 100 | 96 | 100 | 61 | 461 | 541 | 0 | 0.000 | 468 | 217 | 333 | 17 | 24 |
| `/` | original, fifth run | 100 | 96 | 100 | 92 | 463 | 802 | 0 | 0.000 | 463 | 57 | 1575 | 113 | 13 |
| `/` | **port, fifth run** | 100 | 96 | 100 | 61 | 446 | 526 | 0 | 0.000 | 456 | 225 | 456 | 85 | 24 |
| `/guides/introduction/` | original | 100 | 96 | 100 | 85 | 362 | 658 | 0 | 0.000 | 362 | 49 | 1565 | 110 | 36 |
| `/guides/introduction/` | port, before | 100 | 96 | 100 | 54 | 515 | 555 | 0 | 0.000 | 697 | n/a | 238 | n/a | n/a |
| `/guides/introduction/` | **port, now** | 100 | 96 | 100 | 54 | 503 | 543 | 0 | 0.000 | 560 | 229 | 399 | 30 | 48 |
| `/guides/introduction/` | original, 2026-12-12 | 100 | 96 | 100 | 85 | 343 | 588 | 0 | 0.000 | 350 | 50 | 1568 | 110 | 36 |
| `/guides/introduction/` | **port, main 2026-12-12** | 100 | 96 | 100 | 54 | 502 | 582 | 0 | 0.000 | 507 | 202 | 399 | 29 | 49 |
| `/guides/introduction/` | original, fifth run | 100 | 96 | 100 | 85 | 352 | 606 | 0 | 0.000 | 352 | 66 | 1568 | 110 | 36 |
| `/guides/introduction/` | **port, fifth run** | 100 | 96 | 100 | 54 | 491 | 531 | 0 | 0.000 | 558 | 222 | 518 | 123 | 50 |
| `/api/object/` | original | 100 | 96 | 100 | 92 | 571 | 699 | 0 | 0.000 | 573 | 145 | 1665 | 112 | 134 |
| `/api/object/` | port, before | 100 | 96 | 100 | 61 | 617 | 657 | 0 | 0.000 | 794 | n/a | 311 | n/a | n/a |
| `/api/object/` | **port, now** | 100 | 96 | 100 | 61 | 531 | 571 | 0 | 0.000 | 540 | 199 | 471 | 33 | 118 |
| `/api/object/` | original, 2026-12-12 | 99 | 96 | 100 | 92 | 702 | 731 | 0 | 0.000 | 702 | 109 | 1668 | 112 | 133 |
| `/api/object/` | **port, main 2026-12-12** | 100 | 96 | 100 | 61 | 538 | 655 | 0 | 0.000 | 610 | 301 | 472 | 32 | 120 |
| `/api/object/` | original, fifth run | 100 | 96 | 100 | 92 | 449 | 735 | 0 | 0.000 | 449 | 115 | 1667 | 112 | 133 |
| `/api/object/` | **port, fifth run** | 100 | 96 | 100 | 61 | 535 | 615 | 0 | 0.000 | 562 | 226 | 595 | 129 | 121 |
| `/blog/` | original | 100 | 100 | 100 | 92 | 300 | 553 | 0 | 0.000 | 300 | 52 | 1562 | 117 | 13 |
| `/blog/` | port, before | 99 | 96 | 100 | 61 | 651 | 698 | 0 | 0.000 | 870 | n/a | 170 | n/a | n/a |
| `/blog/` | **port, now** | 100 | 96 | 100 | 61 | 493 | 537 | 0 | 0.000 | 505 | 241 | 331 | 22 | 29 |
| `/blog/` | original, 2026-12-12 | 100 | 100 | 100 | 92 | 313 | 584 | 0 | 0.000 | 323 | 94 | 1566 | 117 | 13 |
| `/blog/` | **port, main 2026-12-12** | 100 | 96 | 100 | 61 | 503 | 548 | 0 | 0.000 | 508 | 225 | 330 | 21 | 29 |
| `/blog/` | original, fifth run | 100 | 100 | 100 | 92 | 304 | 553 | 0 | 0.000 | 304 | 45 | 1565 | 117 | 13 |
| `/blog/` | **port, fifth run** | 100 | 96 | 100 | 61 | 325 | 366 | 0 | 0.000 | 569 | 226 | 450 | 88 | 30 |
| `/playground/` | original | 92 | 96 | 100 | 92 | 300 | 1851 | 37 | 0.000 | 1148 | 28 | 1742 | 119 | 13 |
| `/playground/` | port, before (LCP: footer note) | 98 | 96 | 100 | 58 | 506 | 546 | 62 | 0.000 | 1381 | n/a | 1482 | n/a | n/a |
| `/playground/` | **port, now (LCP: footer note)** | 98 | 96 | 100 | 58 | 473 | 609 | 65 | 0.000 | 1453 | 34 | 1639 | 37 | 24 |
| `/playground/` | original, 2026-12-12 | 92 | 96 | 100 | 92 | 308 | 1853 | 46 | 0.000 | 1050 | 30 | 1753 | 119 | 13 |
| `/playground/` | **port, main 2026-12-12 (LCP: footer note)** | 99 | 96 | 100 | 58 | 450 | 490 | 33 | 0.000 | 1351 | 43 | 1638 | 36 | 25 |
| `/playground/` | original, fifth run | 91 | 96 | 100 | 92 | 440 | 1849 | 48 | 0.000 | 1191 | 35 | 1753 | 119 | 13 |
| `/playground/` | **port, fifth run (LCP: footer note)** | 97 | 96 | 100 | 58 | 474 | 528 | 52 | 0.000 | 1750 | 81 | 1726 | 109 | 25 |


## Fourth run: Hamur main, 2026-12-12

Hamur `e8f04db83` (`origin/main`), packages built in the published layout (`bun scripts/release.ts --preview=<sha> --only=hamur,adapter-qwik,tailwind`, then `bun pm pack` of each `dist-publish` folder): `hamur`, `@hamur/adapter-qwik` and `@hamur/tailwind` `0.0.0-preview-e8f04db`. Nothing was published. The port built without changes and was deployed to the same Worker (version `ffa2079e-08b5-42c0-971f-ae79e8acd682`). Measured on a fresh Namespace instance of the same type (8 vCPU, 16 GB, Chromium 149, Node 24.22), 3 rounds with both sites in each round; the rows "original, 2026-12-12" and "port, main 2026-12-12" are this run's medians.

What changed against "port, now" (Hamur main of 2026-12-10, `nav.mjs`/`nav-idle.mjs` third run):

- Page weight and requests are the same within a few KB (`/` 333 KB and 17 requests, `/guides/introduction/` 397 KB and 27, `/api/object/` 469 KB and 28); the idle runtime fetch is unchanged (269 KB in 5 s).
- Mobile perf is 98, 98, 95, 98, 84 against 98, 98, 94, 98, 81; the playground gained 3 points because the original's own TBT and the port's moved a little, not because of a code change. LCP is 2.0 to 2.5 s on every page, against 2.4 to 3.0 s for the original (the original's `/api/object/` LCP was 2586 ms in the earlier run and 3048 ms now, so the instance moves by about 0.4 s).
- FCP and TTFB did not change: the port is still 150 to 500 ms behind the original on mobile FCP, with a TTFB of 190 to 300 ms against 48 to 114 ms (cold isolate, Worker first for these paths).
- Nothing broke: the port built and deployed unchanged on the newer main. `/guides/` answers 302 like the original, with the `slashRedirects` workaround still in place.

## Fifth run: Hamur main, 2026-12-12

Hamur `0f062c4eb` (`origin/main`, with the render closure of a resumed page preloaded once the page is idle, productdevbook/hamur#320, and the island chunk preload, #335): `hamur`, `@hamur/adapter-qwik` and `@hamur/tailwind` `0.0.0-preview-0f062c4`, from `bun scripts/release.ts --preview=<sha>` and `bun pm pack` of each `dist-publish` folder. Nothing was published. The port built and deployed unchanged to the same Worker (version `c17585e7-9148-4ca3-afb4-9a5c573a1a9d`). Fresh Namespace instance (8 vCPU, 16 GB, Chromium 149, Node 24.22, Lighthouse 12.8.2), 3 rounds with both sites in each round; the rows "original, fifth run" and "port, fifth run" are this run's medians.

What changed against "port, main 2026-12-12":

- Page weight and requests went up, because the page now fetches its render closure while idle: `/` 333 -> 456 KB and 17 -> 85 requests, `/guides/introduction/` 397 -> 517 KB and 27 -> 124, `/api/object/` 469 -> 594 KB and 28 -> 128, `/blog/` 365 -> 443 KB and 21 -> 87. The original is 1,558 to 1,667 KB.
- Mobile perf is 98, 98, 95, 98, 85 against 98, 98, 95, 98, 84; mobile LCP is 2.17, 2.17, 2.47, 2.07 and 2.00 s against 2.18, 2.14, 2.45, 2.06 and 1.99 s. The idle fetch costs no paint time. The original's `/api/object/` is 91 with an LCP of 3.04 s on this instance, as in the fourth run.
- FCP and TTFB did not change: the port is still 0.1 to 0.6 s behind the original on mobile FCP, with a TTFB of 200 to 390 ms against 54 to 132 ms.
- Nothing broke.

## Sixth run: Hamur main, 2026-12-13

Hamur `d87b363a9` (`origin/main`, with the idle preload of the app modules chunk and the Qwik update listener, productdevbook/hamur#350; no canonical or `og:url` on error pages, #349; Qwik's loader written in the head, #354): `hamur`, `@hamur/adapter-qwik` and `@hamur/tailwind` `0.0.0-preview-d87b363`, from `bun scripts/release.ts --preview=<sha>` and `bun pm pack` of each `dist-publish` folder. Nothing was published. The port built (`build.cloudflare:demo`) and deployed unchanged to the same Worker (version `7d57adb7-9f3c-435a-a73f-9001f973b329`). Fresh Namespace instance (8 vCPU, 16 GB, Chromium 149, Node 24.22), Lighthouse 12.8.2 as before (a first batch with Lighthouse 13.8.0, which `npm i lighthouse` installs today, was discarded: its simulated throttling gives lower FCP and LCP on both sites and is not comparable with the earlier runs). Mobile only, 3 rounds with both sites in each round; the rows below are this run's medians.

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTFB ms | KB | requests | HTML KB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original, sixth run | 97 | 96 | 100 | 92 | 1121 | 2451 | 0 | 0.000 | 1121 | 40 | 1575 | 113 | 13 |
| `/` | **port, sixth run** | 97 | 96 | 100 | 61 | 1638 | 2301 | 0 | 0.000 | 1638 | 260 | 458 | 89 | 24 |
| `/guides/introduction/` | original, sixth run | 97 | 96 | 100 | 85 | 1562 | 2428 | 12 | 0.000 | 1562 | 49 | 1568 | 110 | 36 |
| `/guides/introduction/` | **port, sixth run** | 98 | 96 | 100 | 54 | 1785 | 2160 | 24 | 0.000 | 1785 | 226 | 518 | 125 | 49 |
| `/api/object/` | original, sixth run | 89 | 96 | 100 | 92 | 2200 | 3177 | 123 | 0.000 | 2200 | 130 | 1667 | 112 | 133 |
| `/api/object/` | **port, sixth run** | 95 | 96 | 100 | 61 | 2021 | 2449 | 105 | 0.000 | 2021 | 210 | 592 | 127 | 121 |
| `/blog/` | original, sixth run | 98 | 100 | 100 | 92 | 1077 | 2282 | 0 | 0.000 | 1082 | 58 | 1558 | 115 | 13 |
| `/blog/` | **port, sixth run** | 98 | 100 | 100 | 61 | 1593 | 2045 | 0 | 0.000 | 1683 | 368 | 444 | 88 | 29 |
| `/playground/` | original, sixth run | 63 | 96 | 100 | 92 | 1072 | 10367 | 381 | 0.000 | 4442 | 42 | 1753 | 119 | 13 |
| `/playground/` | **port, sixth run** | 61 | 96 | 100 | 58 | 1611 | 12942 | 413 | 0.000 | 5784 | 42 | 1729 | 114 | 25 |

What changed against "port, fifth run":

- Perf, FCP, TBT, page weight and requests are the same within noise on `/`, `/guides/introduction/`, `/api/object/` and `/blog/` (perf 97, 98, 95, 98 against 98, 98, 95, 98; mobile LCP 2.30, 2.16, 2.45 and 2.05 s against 2.17, 2.17, 2.47 and 2.07 s). The idle fetch is the same (`/` 456 -> 458 KB).
- `/playground/` is worse: perf 61 against 85, and LCP 12.9 s against 2.0 s. This is not a Hamur change: the port's commit `e9a21fb9` removed the footer's "unofficial copy" note, which had been the LCP element, so the 2.0 s of the earlier runs measured the footer (see the correction at the top). The LCP is now the editor's, as on the original (10.4 s, perf 63). Individual runs: 12.9, 9.5 and 13.1 s.
- TTFB is as before: 210 to 370 ms for the Worker-first pages (42 ms for the playground, which is a file), against 40 to 130 ms. `curl` from the instance, 8 requests of `/guides/introduction/` each: port 64 to 385 ms (median about 240), original 31 to 74 ms.
- The port's SEO is 61, 54, 61, 61, 58 on Lighthouse's own checks, as before; the demo is `noindex`.

## Seventh run: Hamur main, 2026-12-13

Hamur `d3e1524ef` (`origin/main`, with the idle preload started only after the page's own files have finished loading, productdevbook/hamur#356): packages `0.0.0-preview-d3e1524`, built as in the sixth run; the port built (`build.cloudflare:demo`) and deployed unchanged to the same Worker (version `b664a1aa-59a8-4678-ae85-8f64b75cd1f8`). Fresh Namespace instance (8 vCPU, 16 GB, Chromium 149, Node 24.22), Lighthouse 12.8.2, mobile, 3 rounds with both sites in each round, medians.

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTFB ms | KB | requests | HTML KB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original, seventh run | 97 | 96 | 100 | 92 | 1385 | 2432 | 0 | 0.000 | 1385 | 74 | 1575 | 113 | 13 |
| `/` | **port, seventh run** | 98 | 96 | 100 | 61 | 1567 | 2157 | 0 | 0.000 | 1613 | 217 | 458 | 89 | 24 |
| `/guides/introduction/` | original, seventh run | 97 | 96 | 100 | 85 | 1384 | 2437 | 0 | 0.000 | 1384 | 59 | 1568 | 110 | 36 |
| `/guides/introduction/` | **port, seventh run** | 98 | 96 | 100 | 54 | 1773 | 2156 | 3 | 0.000 | 1773 | 261 | 518 | 125 | 49 |
| `/api/object/` | original, seventh run | 92 | 96 | 100 | 92 | 2002 | 3052 | 30 | 0.000 | 2002 | 109 | 1667 | 112 | 133 |
| `/api/object/` | **port, seventh run** | 96 | 96 | 100 | 61 | 2074 | 2449 | 89 | 0.000 | 2074 | 283 | 592 | 127 | 121 |
| `/blog/` | original, seventh run | 98 | 100 | 100 | 92 | 1107 | 2297 | 3 | 0.000 | 1107 | 52 | 1558 | 115 | 13 |
| `/blog/` | **port, seventh run** | 99 | 100 | 100 | 61 | 1576 | 2038 | 0 | 0.000 | 1576 | 192 | 444 | 88 | 29 |
| `/playground/` | original, seventh run | 64 | 96 | 100 | 92 | 1069 | 10369 | 344 | 0.000 | 4433 | 30 | 1753 | 119 | 13 |
| `/playground/` | **port, seventh run** | 63 | 96 | 100 | 58 | 1555 | 10094 | 292 | 0.000 | 5956 | 57 | 1729 | 114 | 25 |

What changed against "port, sixth run":

- The four pages other than the playground are the same within noise (perf 98, 98, 96, 99; LCP 2.16, 2.16, 2.45 and 2.04 s against 2.30, 2.16, 2.45 and 2.05 s; page weight and requests unchanged).
- `/playground/`: perf 63 against the original's 64, LCP 10.1 s (runs 10.1, 10.0, 10.2 s) against 10.4 s. Both are the editor's first text (Monaco's `div.view-line > span`) and the two sites are equal. The fifth run's 2.0 s was the footer note (correction at the top).
- TTFB: 190 to 280 ms on the port's Worker-first pages, 30 to 109 ms on the original; `curl` of `/guides/introduction/`, 8 requests: port 40 to 390 ms, original 36 to 97 ms.

## Eighth run: the published Hamur 0.0.8, 2026-12-14

`hamur` 0.0.8, `@hamur/adapter-qwik` 0.0.7, `@hamur/tailwind` 0.0.6, from npm; the port built (`build.cloudflare:demo`) and deployed unchanged to the same Worker (version `a90e10a2-a0b1-42f8-9c72-ecffd9dec389`). Fresh Namespace instance (8 vCPU, 16 GB, Chromium 149, Node 24.22, Lighthouse 12.8.2), mobile, 5 rounds with both sites in each round, medians of 5 (n=5 in each cell).

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTFB ms | KB | requests | HTML KB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original, eighth run | 98 | 96 | 100 | 92 | 1189 | 2424 | 25 | 0.000 | 1299 | 75 | 1575 | 113 | 13 |
| `/` | **port, eighth run** | 98 | 96 | 100 | 61 | 1577 | 2179 | 0 | 0.000 | 1579 | 239 | 459 | 93 | 25 |
| `/guides/introduction/` | original, eighth run | 97 | 96 | 100 | 85 | 1390 | 2440 | 18 | 0.000 | 1390 | 63 | 1568 | 110 | 36 |
| `/guides/introduction/` | **port, eighth run** | 98 | 96 | 100 | 54 | 1725 | 2175 | 45 | 0.000 | 1725 | 364 | 519 | 130 | 50 |
| `/api/object/` | original, eighth run | 90 | 96 | 100 | 92 | 1987 | 3037 | 105 | 0.000 | 1987 | 131 | 1667 | 112 | 133 |
| `/api/object/` | **port, eighth run** | 95 | 96 | 100 | 61 | 2030 | 2458 | 125 | 0.000 | 2030 | 278 | 604 | 134 | 130 |
| `/blog/` | original, eighth run | 98 | 100 | 100 | 92 | 1100 | 2283 | 13 | 0.000 | 1100 | 65 | 1558 | 115 | 13 |
| `/blog/` | **port, eighth run** | 98 | 100 | 100 | 61 | 1788 | 2082 | 0 | 0.000 | 1788 | 439 | 445 | 92 | 30 |
| `/playground/` | original, eighth run | 56 | 96 | 100 | 92 | 1080 | 10380 | 625 | 0.000 | 4673 | 40 | 1753 | 119 | 13 |
| `/playground/` | **port, eighth run** | 50 | 96 | 100 | 58 | 1570 | 10502 | 768 | 0.000 | 6817 | 91 | 1730 | 119 | 25 |

What changed against "port, seventh run" (Hamur main of 2026-12-13, `d3e1524ef`):

- `/`, `/guides/introduction/`, `/api/object/` and `/blog/` are the same within noise: perf 98, 98, 95, 98 against 98, 98, 96, 99; LCP 2.18, 2.18, 2.46 and 2.08 s against 2.16, 2.16, 2.45 and 2.04 s; page weight and requests as before (`/` 459 KB and 93 requests against 458 and 89).
- `/playground/`: perf 50 against the original's 56 (seventh run 63 against 64), LCP 10.5 s against 10.4 s, TBT 768 against 625 ms. The LCP is the same as the original's (the editor); the lower score is the editor's script time on a 5-run median, and the original's own score moved from 64 to 56 between the runs.
- TTFB: 239 to 439 ms on the port's Worker-first pages against 63 to 131 ms (seventh run 190 to 280 against 30 to 109 ms).

## Ninth run: the published Hamur 0.1.0, 2026-12-15

`hamur`, `@hamur/adapter-qwik` and `@hamur/tailwind` 0.1.0, from npm, with valibot's `main` of 2026-12-15 merged; the port built (`build.cloudflare:demo`) and deployed to the same Worker (version `fd1971cf`). Fresh Namespace instance (8 vCPU, 16 GB, Chromium 149, Node 24.22, Lighthouse 12.8.2) with nothing else running, each URL of both sites requested once first. `lighthouse.sh` unchanged: mobile and desktop, 3 rounds with both sites in each round. Each cell is the median of 3 with the lowest and highest run in brackets. A difference counts only where the two ranges do not overlap; otherwise it is a tie.
### mobile

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTFB ms | KB | requests | HTML KB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original, ninth run | 96 (87-99) | 96 | 100 | 92 | 1418 (1068-1784) | 2433 (1821-3785) | 74 (0-152) | 0.000 | 1418 (1068-1784) | 47 (33-55) | 1575 (1575-1575) | 113 (113-113) | 13 |
| `/` | **port, ninth run** | 97 (97-98) | 96 | 100 | 61 | 1740 (1624-1940) | 2380 (2149-2459) | 0 (0-0) | 0.000 | 1740 (1624-1940) | 215 (46-230) | 453 (452-454) | 94 (94-96) | 25 |
| `/guides/introduction/` | original, ninth run | 97 (97-97) | 96 | 100 | 85 | 1626 (1378-1743) | 2443 (2429-2456) | 9 (0-13) | 0.000 | 1626 (1378-1743) | 49 (33-72) | 1568 (1568-1569) | 110 (110-110) | 36 |
| `/guides/introduction/` | **port, ninth run** | 98 (98-100) | 96 | 100 | 54 | 1711 (1382-1793) | 2161 (1532-2168) | 25 (16-31) | 0.000 | 1711 (1521-1793) | 201 (27-268) | 513 (512-515) | 130 (130-132) | 50 |
| `/api/object/` | original, ninth run | 92 (92-92) | 96 | 100 | 92 | 2013 (1978-2015) | 3028 (3026-3028) | 94 (71-123) | 0.000 | 2013 (1978-2015) | 116 (106-137) | 1667 (1667-1667) | 112 (112-112) | 133 |
| `/api/object/` | **port, ninth run** | 93 (92-95) | 96 | 100 | 61 | 2020 (1697-2265) | 2470 (1847-2797) | 101 (92-300) | 0.000 | 2020 (1901-2265) | 322 (222-336) | 598 (597-599) | 136 (136-136) | 129 |
| `/blog/` | original, ninth run | 98 (94-98) | 100 | 100 | 92 | 1079 (1077-1607) | 2283 (2281-3039) | 27 (3-42) | 0.000 | 1079 (1077-1607) | 39 (36-50) | 1558 (1558-1558) | 115 (115-115) | 13 |
| `/blog/` | **port, ninth run** | 99 (98-99) | 100 | 100 | 61 | 1580 (1577-1586) | 2030 (1881-2053) | 0 (0-0) | 0.000 | 1580 (1577-1586) | 223 (221-273) | 439 (439-439) | 94 (94-94) | 30 |
| `/playground/` | original, ninth run | 57 (54-58) | 96 | 100 | 92 | 1072 (1071-1396) | 10398 (10308-10443) | 595 (541-729) | 0.000 | 4791 (4653-4821) | 30 (18-35) | 1753 (1753-1753) | 119 (119-119) | 13 |
| `/playground/` | **port, ninth run** | 48 (40-60) | 96 | 100 | 58 | 1638 (1242-1854) | 10801 (8564-10809) | 1012 (436-2181) | 0.000 | 5395 (5379-6886) | 70 (48-71) | 1724 (1701-1724) | 121 (121-121) | 26 |

### desktop

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTFB ms | KB | requests | HTML KB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original, ninth run | 100 (100-100) | 96 | 100 | 92 | 452 (381-577) | 594 (581-627) | 0 (0-0) | 0.000 | 475 (381-577) | 68 (41-68) | 1575 (1575-1575) | 113 (113-113) | 13 |
| `/` | **port, ninth run** | 100 (100-100) | 96 | 100 | 61 | 456 (447-465) | 545 (527-551) | 0 (0-0) | 0.000 | 456 (447-510) | 228 (212-274) | 452 (452-452) | 93 (93-93) | 25 |
| `/guides/introduction/` | original, ninth run | 100 (100-100) | 96 | 100 | 85 | 463 (345-606) | 608 (606-654) | 0 (0-0) | 0.000 | 463 (345-606) | 44 (41-59) | 1568 (1568-1568) | 110 (110-110) | 36 |
| `/guides/introduction/` | **port, ninth run** | 100 (100-100) | 96 | 100 | 54 | 507 (505-512) | 585 (547-592) | 0 (0-0) | 0.000 | 507 (505-574) | 269 (220-419) | 514 (514-514) | 131 (131-131) | 50 |
| `/api/object/` | original, ninth run | 100 (100-100) | 96 | 100 | 92 | 419 (418-580) | 694 (678-725) | 0 (0-0) | 0.000 | 419 (418-580) | 107 (99-123) | 1667 (1667-1668) | 112 (112-112) | 133 |
| `/api/object/` | **port, ninth run** | 100 (100-100) | 96 | 100 | 61 | 543 (542-560) | 622 (583-640) | 0 (0-0) | 0.000 | 543 (542-560) | 221 (170-231) | 599 (598-599) | 137 (137-137) | 129 |
| `/blog/` | original, ninth run | 100 (100-100) | 100 | 100 | 92 | 302 (301-305) | 553 (547-613) | 0 (0-0) | 0.000 | 311 (302-336) | 59 (56-132) | 1565 (1565-1566) | 117 (117-117) | 13 |
| `/blog/` | **port, ninth run** | 100 (100-100) | 100 | 100 | 61 | 538 (518-551) | 589 (563-594) | 0 (0-0) | 0.000 | 538 (518-659) | 223 (53-286) | 446 (445-446) | 95 (95-95) | 30 |
| `/playground/` | original, ninth run | 91 (89-92) | 96 | 100 | 92 | 340 (301-455) | 1874 (1848-1937) | 53 (37-110) | 0.000 | 1188 (1019-1295) | 28 (22-61) | 1753 (1753-1753) | 119 (119-119) | 13 |
| `/playground/` | **port, ninth run** | 87 (79-88) | 96 | 100 | 58 | 454 (449-480) | 2071 (2060-2330) | 83 (32-166) | 0.000 | 1817 (1514-2235) | 54 (44-68) | 1721 (1721-1721) | 117 (117-117) | 26 |

What the ranges allow to say:

- **Mobile, faster on the port:** LCP of `/guides/introduction/` (2.16 against 2.44 s), `/api/object/` (2.47 against 3.03 s) and `/blog/` (2.03 against 2.28 s). The perf score of `/guides/introduction/` is 98 against 97. Every other mobile perf score is a tie, and so is the LCP of `/`.
- **Mobile FCP is a tie by range on every page**, but the port's median is the later one on all five, by 7 to 566 ms.
- **`/playground/` mobile** is a tie by range with the worse median on the port: perf 48 (40-60) against 57 (54-58), TBT 1,012 (436-2,181) against 595 (541-729) ms, LCP 10.8 against 10.4 s.
- **`/playground/` desktop is slower on the port**: perf 87 (79-88) against 91 (89-92), LCP 2.07 (2.06-2.33) against 1.87 (1.85-1.94) s. This is the first desktop run since the footer note was removed, so it is the first valid desktop comparison of this page.
- **Desktop, the other pages:** perf 100 on both. The port's LCP is lower on `/`, `/guides/introduction/` and `/api/object/` and a tie on `/blog/`; its FCP is later on `/blog/` (538 against 302 ms) and a tie elsewhere.
- **TTFB, mobile:** medians of 201 to 322 ms on the port's Worker-first pages against 39 to 116 ms. `curl` of `/guides/introduction/`, 8 requests: port 39 to 223 ms, original 49 to 108 ms.
- In three of the port's six `/playground/` runs (mobile 1, desktop 1 and 3) Lighthouse gave an LCP time but named no LCP element; in every other playground run of both sites it is the editor's `div.view-line > span`.
- Against the seventh run (Hamur main of 2026-12-13, mobile, 3 rounds): page weight is within 6 KB (`/` 453 against 458 KB), requests are 94 to 136 against 88 to 127, and `/playground/` went from 63 against the original's 64 to 48 against 57.

## Hamur 0.6.0 (2026-12-23)

Lighthouse 12.8.2, 3 rounds on one Namespace instance, both sites in each round, the copy deployed from the published `hamur` 0.6.0. Median of 3, with the lowest and highest run in brackets. The Hamur 0.1.0 rows are the run of 2026-12-15.

| Mobile                  | Site        | Perf        | FCP (ms)            | LCP (ms)               | Page weight |
| ----------------------- | ----------- | ----------- | ------------------- | ---------------------- | ----------- |
| `/`                     | Qwik City   | 96 (85–96)  | 1,234 (1,232–1,243) | 2,432 (1,993–4,084)    | 1,701 KB    |
|                         | Hamur 0.1.0 | 97 (97–98)  | 1,740 (1,624–1,940) | 2,380 (2,149–2,459)    | 453 KB      |
|                         | Hamur 0.6.0 | 98 (97–98)  | 1,602 (1,540–1,736) | 2,277 (2,140–2,486)    | 452 KB      |
| `/guides/introduction/` | Qwik City   | 93 (92–93)  | 1,407 (1,372–1,483) | 2,607 (2,422–2,695)    | 1,702 KB    |
|                         | Hamur 0.1.0 | 98 (98–100) | 1,711 (1,382–1,793) | 2,161 (1,532–2,168)    | 513 KB      |
|                         | Hamur 0.6.0 | 97 (97–98)  | 1,764 (1,693–1,844) | 2,289 (2,143–2,294)    | 514 KB      |
| `/api/object/`          | Qwik City   | 87 (87–90)  | 2,157 (1,990–2,232) | 3,181 (3,040–3,183)    | 1,799 KB    |
|                         | Hamur 0.1.0 | 93 (92–95)  | 2,020 (1,697–2,265) | 2,470 (1,847–2,797)    | 598 KB      |
|                         | Hamur 0.6.0 | 95 (95–96)  | 2,052 (2,013–2,071) | 2,577 (2,463–2,596)    | 597 KB      |
| `/blog/`                | Qwik City   | 97 (96–98)  | 1,249 (1,235–1,474) | 2,443 (2,287–2,449)    | 1,696 KB    |
|                         | Hamur 0.1.0 | 99 (98–99)  | 1,580 (1,577–1,586) | 2,030 (1,881–2,053)    | 439 KB      |
|                         | Hamur 0.6.0 | 99 (98–99)  | 1,562 (1,557–1,584) | 2,022 (2,008–2,046)    | 451 KB      |
| `/playground/`          | Qwik City   | 68 (64–69)  | 1,239 (1,225–1,243) | 10,993 (10,914–11,014) | 1,885 KB    |
|                         | Hamur 0.1.0 | 48 (40–60)  | 1,638 (1,242–1,854) | 10,801 (8,564–10,809)  | 1,724 KB    |
|                         | Hamur 0.6.0 | 66 (61–66)  | 1,535 (1,533–1,544) | 10,576 (10,465–13,394) | 1,849 KB    |

| Desktop                 | Site        | Perf          | FCP (ms)      | LCP (ms)            | Page weight |
| ----------------------- | ----------- | ------------- | ------------- | ------------------- | ----------- |
| `/`                     | Qwik City   | 100 (99–100)  | 331 (307–484) | 650 (430–841)       | 1,701 KB    |
|                         | Hamur 0.1.0 | 100 (100–100) | 456 (447–465) | 545 (527–551)       | 452 KB      |
|                         | Hamur 0.6.0 | 100 (100–100) | 449 (433–458) | 529 (513–538)       | 451 KB      |
| `/guides/introduction/` | Qwik City   | 100 (100–100) | 408 (365–489) | 676 (484–704)       | 1,702 KB    |
|                         | Hamur 0.1.0 | 100 (100–100) | 507 (505–512) | 585 (547–592)       | 514 KB      |
|                         | Hamur 0.6.0 | 100 (100–100) | 478 (477–483) | 523 (517–558)       | 514 KB      |
| `/api/object/`          | Qwik City   | 100 (99–100)  | 435 (434–702) | 755 (554–771)       | 1,799 KB    |
|                         | Hamur 0.1.0 | 100 (100–100) | 543 (542–560) | 622 (583–640)       | 599 KB      |
|                         | Hamur 0.6.0 | 100 (100–100) | 517 (509–535) | 589 (575–597)       | 598 KB      |
| `/blog/`                | Qwik City   | 100 (100–100) | 332 (320–442) | 611 (580–628)       | 1,701 KB    |
|                         | Hamur 0.1.0 | 100 (100–100) | 538 (518–551) | 589 (563–594)       | 446 KB      |
|                         | Hamur 0.6.0 | 100 (100–100) | 484 (471–485) | 532 (531–558)       | 457 KB      |
| `/playground/`          | Qwik City   | 90 (90–90)    | 354 (304–571) | 2,005 (1,983–2,032) | 1,885 KB    |
|                         | Hamur 0.1.0 | 87 (79–88)    | 454 (449–480) | 2,071 (2,060–2,330) | 1,721 KB    |
|                         | Hamur 0.6.0 | 88 (88–89)    | 435 (420–436) | 2,035 (2,019–2,038) | 1,847 KB    |

- **Better on Hamur 0.6.0 than on Qwik City:** the largest paint (LCP) on mobile for `/guides/introduction/`, `/api/object/` and `/blog/`, and on desktop for `/blog/`; the mobile score of `/`, `/guides/introduction/` and `/api/object/`. The pages other than the playground weigh about a third of the current ones or less.
- **Worse on Hamur 0.6.0:** the first paint (FCP) on mobile on every page but `/api/object/`, by 0.3 to 0.4 s, and on desktop for `/blog/`. The playground's desktop score is 2 points lower.
- **Ties:** every other score, FCP and LCP in the tables, the playground's LCP included. A tie means that the ranges of the three runs overlap.
