# Lighthouse: valibot.dev against the Hamur copy

Lighthouse 12.8.2, Chromium 149, headless, on one Namespace instance (8 vCPU, 16 GB, US East) for both sites, run by `lighthouse.sh`:
3 rounds, each round runs every page and profile on the original and then on the copy, so both meet the same network and load.
Mobile is Lighthouse's default (simulated slow 4G, 4x CPU); desktop is `--preset=desktop`. Each cell is the median of 3 runs.
Measured 2026-12-10 against https://valibot.dev and https://valibot-hamur.srvrun.workers.dev, twice: "port, before" is the first run (Hamur 0.0.5 as released), "port, now" is the second, on a fresh instance after the port was redeployed on Hamur main (productdevbook/hamur#207, #208, #210, #211, #213, #215). Both sites were measured again in the second run, so the original rows are the second run's.

A third run measured clicks only (`nav.mjs`, `nav-idle.mjs`; `perf-findings.md` 5.3 to 5.5); the Lighthouse tables below are the second run's, because the page weight at load did not change (397 KB against 399 KB) and neither did the idle fetch.

The copy is `noindex` on purpose, which is why its SEO score is lower.
KB is Lighthouse's total byte weight: the original prefetches its client code on load; the copy now fetches its client runtime once the page is idle (productdevbook/hamur#215), which is why its KB went up from 217 to 334 on `/`. The columns TTFB, requests and HTML KB were not recorded for "port, before" in this table (see `perf-findings.md` 2.1).

### mobile (median of 3)

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTFB ms | KB | requests | HTML KB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original | 97 | 96 | 100 | 92 | 1465 | 2414 | 6 | 0.000 | 1465 | 45 | 1571 | 113 | 13 |
| `/` | port, before | 97 | 96 | 100 | 61 | 1791 | 2391 | 0 | 0.000 | 2174 | n/a | 217 | n/a | n/a |
| `/` | **port, now** | 98 | 96 | 100 | 61 | 1647 | 2173 | 0 | 0.000 | 1647 | 212 | 334 | 18 | 23 |
| `/guides/introduction/` | original | 97 | 96 | 100 | 85 | 1375 | 2417 | 0 | 0.000 | 1375 | 37 | 1565 | 110 | 36 |
| `/guides/introduction/` | port, before | 96 | 96 | 100 | 54 | 1955 | 2405 | 50 | 0.000 | 2594 | n/a | 237 | n/a | n/a |
| `/guides/introduction/` | **port, now** | 98 | 96 | 100 | 54 | 1719 | 2169 | 24 | 0.000 | 1719 | 294 | 398 | 28 | 48 |
| `/api/object/` | original | 95 | 96 | 100 | 92 | 1983 | 2586 | 100 | 0.000 | 1983 | 122 | 1665 | 112 | 134 |
| `/api/object/` | port, before | 93 | 96 | 100 | 61 | 2181 | 2631 | 125 | 0.000 | 2375 | n/a | 308 | n/a | n/a |
| `/api/object/` | **port, now** | 94 | 96 | 100 | 61 | 2008 | 2458 | 71 | 0.000 | 2008 | 191 | 470 | 32 | 118 |
| `/blog/` | original | 98 | 100 | 100 | 92 | 1080 | 2274 | 0 | 0.000 | 1080 | 49 | 1555 | 115 | 13 |
| `/blog/` | port, before | 96 | 96 | 100 | 61 | 1978 | 2391 | 0 | 0.000 | 2101 | n/a | 205 | n/a | n/a |
| `/blog/` | **port, now** | 98 | 96 | 100 | 61 | 1591 | 2045 | 0 | 0.000 | 1591 | 330 | 324 | 20 | 29 |
| `/playground/` | original | 59 | 96 | 100 | 92 | 1487 | 10411 | 483 | 0.000 | 4490 | 35 | 1742 | 119 | 13 |
| `/playground/` | port, before | 79 | 96 | 100 | 58 | 1736 | 2186 | 552 | 0.000 | 5444 | n/a | 1482 | n/a | n/a |
| `/playground/` | **port, now** | 81 | 96 | 100 | 58 | 1569 | 1987 | 559 | 0.000 | 5132 | 56 | 1642 | 41 | 24 |

### desktop (median of 3)

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | TTFB ms | KB | requests | HTML KB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original | 100 | 96 | 100 | 92 | 308 | 615 | 0 | 0.000 | 308 | 48 | 1571 | 113 | 13 |
| `/` | port, before | 100 | 96 | 100 | 61 | 531 | 616 | 0 | 0.000 | 761 | n/a | 173 | n/a | n/a |
| `/` | **port, now** | 100 | 96 | 100 | 61 | 468 | 556 | 0 | 0.000 | 468 | 235 | 334 | 18 | 23 |
| `/guides/introduction/` | original | 100 | 96 | 100 | 85 | 362 | 658 | 0 | 0.000 | 362 | 49 | 1565 | 110 | 36 |
| `/guides/introduction/` | port, before | 100 | 96 | 100 | 54 | 515 | 555 | 0 | 0.000 | 697 | n/a | 238 | n/a | n/a |
| `/guides/introduction/` | **port, now** | 100 | 96 | 100 | 54 | 503 | 543 | 0 | 0.000 | 560 | 229 | 399 | 30 | 48 |
| `/api/object/` | original | 100 | 96 | 100 | 92 | 571 | 699 | 0 | 0.000 | 573 | 145 | 1665 | 112 | 134 |
| `/api/object/` | port, before | 100 | 96 | 100 | 61 | 617 | 657 | 0 | 0.000 | 794 | n/a | 311 | n/a | n/a |
| `/api/object/` | **port, now** | 100 | 96 | 100 | 61 | 531 | 571 | 0 | 0.000 | 540 | 199 | 471 | 33 | 118 |
| `/blog/` | original | 100 | 100 | 100 | 92 | 300 | 553 | 0 | 0.000 | 300 | 52 | 1562 | 117 | 13 |
| `/blog/` | port, before | 99 | 96 | 100 | 61 | 651 | 698 | 0 | 0.000 | 870 | n/a | 170 | n/a | n/a |
| `/blog/` | **port, now** | 100 | 96 | 100 | 61 | 493 | 537 | 0 | 0.000 | 505 | 241 | 331 | 22 | 29 |
| `/playground/` | original | 92 | 96 | 100 | 92 | 300 | 1851 | 37 | 0.000 | 1148 | 28 | 1742 | 119 | 13 |
| `/playground/` | port, before | 98 | 96 | 100 | 58 | 506 | 546 | 62 | 0.000 | 1381 | n/a | 1482 | n/a | n/a |
| `/playground/` | **port, now** | 98 | 96 | 100 | 58 | 473 | 609 | 65 | 0.000 | 1453 | 34 | 1639 | 37 | 24 |
