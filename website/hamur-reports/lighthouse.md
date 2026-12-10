# Lighthouse: valibot.dev against the Hamur copy

Lighthouse 12.8.2, Chromium 149, headless, on one Namespace instance (8 vCPU, 16 GB, US East) for both sites, run by `lighthouse.sh`:
3 rounds, each round runs every page and profile on the original and then on the copy, so both meet the same network and load.
Mobile is Lighthouse's default (simulated slow 4G, 4x CPU); desktop is `--preset=desktop`. Each cell is the median of 3 runs.
Measured 2026-12-10 against https://valibot.dev and https://valibot-hamur.srvrun.workers.dev.

The copy is `noindex` on purpose, which is why its SEO score is lower.
KB is Lighthouse's total byte weight: the original prefetches its client code on load, the copy fetches it on the first hover.

### mobile (median of 3)

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | KB |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original | 97 | 96 | 100 | 92 | 1448 | 2417 | 23 | 0.000 | 1448 | 1571 |
| `/` | port | 97 | 96 | 100 | 61 | 1791 | 2391 | 0 | 0.000 | 2174 | 217 |
| `/guides/introduction/` | original | 97 | 96 | 100 | 85 | 1372 | 2427 | 5 | 0.000 | 1372 | 1565 |
| `/guides/introduction/` | port | 96 | 96 | 100 | 54 | 1955 | 2405 | 50 | 0.000 | 2594 | 237 |
| `/api/object/` | original | 90 | 96 | 100 | 92 | 2048 | 3043 | 133 | 0.000 | 2048 | 1665 |
| `/api/object/` | port | 93 | 96 | 100 | 61 | 2181 | 2631 | 125 | 0.000 | 2375 | 308 |
| `/blog/` | original | 99 | 100 | 100 | 92 | 1080 | 2134 | 7 | 0.000 | 1080 | 1554 |
| `/blog/` | port | 96 | 96 | 100 | 61 | 1978 | 2391 | 0 | 0.000 | 2101 | 205 |
| `/playground/` | original | 56 | 96 | 100 | 92 | 1074 | 10299 | 609 | 0.000 | 4852 | 1742 |
| `/playground/` | port | 79 | 96 | 100 | 58 | 1736 | 2186 | 552 | 0.000 | 5444 | 1482 |

### desktop (median of 3)

| page | site | perf | a11y | best pr. | seo | FCP ms | LCP ms | TBT ms | CLS | SI ms | KB |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | original | 100 | 96 | 100 | 92 | 310 | 590 | 0 | 0.000 | 392 | 1572 |
| `/` | port | 100 | 96 | 100 | 61 | 531 | 616 | 0 | 0.000 | 761 | 173 |
| `/guides/introduction/` | original | 100 | 96 | 100 | 85 | 476 | 612 | 0 | 0.000 | 479 | 1565 |
| `/guides/introduction/` | port | 100 | 96 | 100 | 54 | 515 | 555 | 0 | 0.000 | 697 | 238 |
| `/api/object/` | original | 100 | 96 | 100 | 92 | 569 | 731 | 0 | 0.000 | 589 | 1665 |
| `/api/object/` | port | 100 | 96 | 100 | 61 | 617 | 657 | 0 | 0.000 | 794 | 311 |
| `/blog/` | original | 100 | 100 | 100 | 92 | 307 | 593 | 0 | 0.000 | 365 | 1562 |
| `/blog/` | port | 99 | 96 | 100 | 61 | 651 | 698 | 0 | 0.000 | 870 | 170 |
| `/playground/` | original | 91 | 96 | 100 | 92 | 549 | 1855 | 62 | 0.000 | 1146 | 1742 |
| `/playground/` | port | 98 | 96 | 100 | 58 | 506 | 546 | 62 | 0.000 | 1381 | 1482 |
