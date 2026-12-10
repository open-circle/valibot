import puppeteer from "puppeteer-core";
const sites = { original: "https://valibot.dev", port: "https://valibot-hamur.srvrun.workers.dev" };
const steps = [
  { href: "/guides/installation/", h1: "installation" },
  { href: "/api/", h1: null },
  { href: "/api/object/", h1: "object" },
];
const profiles = {
  desktop: null,
  mobile: { net: { offline: false, latency: 165, downloadThroughput: 9e6 / 8 * 0.9, uploadThroughput: 1.5e6 / 8 * 0.9 }, cpu: 4 },
};
const runs = Number(process.argv[2] ?? 3);
const only = process.argv[3];
const out = [];
const kind = (url, type) => type === "Script" || /\.m?js(\?|$)/.test(url) ? "js" : type === "Stylesheet" ? "css" : type === "Document" ? "doc" : type === "Fetch" || type === "XHR" ? "fetch" : type === "Font" ? "font" : type === "Image" ? "img" : "other";
for (const [site, origin] of Object.entries(sites)) for (const [pname, prof] of Object.entries(profiles)) for (let r = 0; r < runs; r++) {
  if (only && only !== `${site}/${pname}`) continue;
  const browser = await puppeteer.launch({ executablePath: "/sbin/chromium", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1350, height: 940 });
  const cdp = await page.createCDPSession();
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: false });
  if (prof) { await cdp.send("Network.emulateNetworkConditions", prof.net); await cdp.send("Emulation.setCPUThrottlingRate", { rate: prof.cpu }); }
  const reqs = new Map();
  cdp.on("Network.requestWillBeSent", (e) => { if (!reqs.has(e.requestId)) reqs.set(e.requestId, { url: e.request.url, type: e.type, start: e.timestamp, bytes: 0, done: false }); });
  cdp.on("Network.responseReceived", (e) => { const q = reqs.get(e.requestId); if (q) { q.type = e.type; q.status = e.response.status; q.fromCache = e.response.fromDiskCache || e.response.fromServiceWorker || e.response.fromPrefetchCache; } });
  cdp.on("Network.loadingFinished", (e) => { const q = reqs.get(e.requestId); if (q) { q.bytes = e.encodedDataLength; q.done = true; q.end = e.timestamp; } });
  cdp.on("Network.loadingFailed", (e) => { const q = reqs.get(e.requestId); if (q) { q.failed = e.errorText; q.done = true; } });
  let mark = 0; const window = () => { const list = [...reqs.values()].slice(mark); return list; };
  const summarize = (list) => { const s = { requests: list.length, bytes: 0, byKind: {} }; for (const q of list) { s.bytes += q.bytes; const k = kind(q.url, q.type); s.byKind[k] ??= { n: 0, bytes: 0 }; s.byKind[k].n++; s.byKind[k].bytes += q.bytes; } return s; };
  const idle = async (ms = 1500, max = 30000) => { const t = Date.now(); let last = reqs.size, since = Date.now(); while (Date.now() - t < max) { await new Promise((r) => setTimeout(r, 100)); const pending = [...reqs.values()].some((q) => !q.done); if (reqs.size !== last || pending) { last = reqs.size; since = Date.now(); } else if (Date.now() - since > ms) break; } };
  const run = { site, profile: pname, run: r, steps: [] };
  // first load
  mark = reqs.size;
  await page.goto(origin + "/guides/introduction/", { waitUntil: "load", timeout: 90000 });
  const fl = await page.evaluate(() => new Promise((res) => {
    let lcp = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
    let lt = 0, ltn = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) { lt += Math.max(0, e.duration - 50); ltn++; } }).observe({ type: "longtask", buffered: true });
    setTimeout(() => { const n = performance.getEntriesByType("navigation")[0]; const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime; res({ ttfb: n.responseStart, htmlDone: n.responseEnd, dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd, fcp, lcp, tbtApprox: lt, longTasks: ltn, htmlTransfer: n.transferSize }); }, 300);
  }));
  await idle(2000);
  run.firstLoad = { ...fl, ...summarize(window()) };
  // navigations
  for (const step of steps) {
    mark = reqs.size;
    const sel = `a[href="${step.href}"]`;
    const ok = await page.$(sel);
    if (!ok) { run.steps.push({ href: step.href, error: "no link" }); break; }
    await page.evaluate((sel) => { const a = [...document.querySelectorAll(sel)].find((a) => a.offsetParent !== null) ?? document.querySelector(sel); for (const o of document.querySelectorAll("[data-nav-target]")) o.removeAttribute("data-nav-target"); a.scrollIntoView({ block: "center" }); a.setAttribute("data-nav-target", "1"); }, sel);
    let fullReload = false;
    const onNav = (f) => { if (f === page.mainFrame()) fullReload = true; };
    await page.evaluate(() => { window.__navMarker = 1; });
    const el = await page.$('[data-nav-target="1"]');
    await el.hover();
    await new Promise((r) => setTimeout(r, 150));
    const t0 = Date.now();
    await page.evaluate(() => { window.__t0 = performance.now(); });
    await el.click();
    // wait for new page painted
    let painted = null;
    const deadline = Date.now() + 60000;
    while (Date.now() < deadline) {
      try {
        const st = await page.evaluate((h1) => {
          return { path: location.pathname, h1: document.querySelector("h1")?.id ?? document.querySelector("h1")?.textContent, marker: window.__navMarker === 1, t0: window.__t0 };
        }, step.h1);
        if (st.path === step.href && (step.h1 === null ? true : st.h1 === step.h1)) {
          if (!st.marker) { fullReload = true; }
          const t = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(performance.now())))));
          if (st.marker) painted = t - st.t0;
          else {
            await page.waitForFunction(() => performance.getEntriesByName("first-contentful-paint").length > 0, { timeout: 30000 }).catch(() => {});
            const abs = await page.evaluate(() => performance.timeOrigin + (performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? NaN));
            painted = abs - t0;
          }
          break;
        }
      } catch { fullReload = true; }
      await new Promise((r) => setTimeout(r, 20));
    }
    const wall = Date.now() - t0;
    const atPaint = summarize(window());
    await idle(2000);
    const after = summarize(window());
    const js = window().filter((q) => kind(q.url, q.type) === "js").map((q) => q.url.replace(origin, ""));
    run.steps.push({ href: step.href, fullReload, paintedMs: painted, wallMs: wall, atPaint, after, jsUrls: js.slice(0, 400), fetches: window().filter((q) => ["fetch", "doc"].includes(kind(q.url, q.type))).map((q) => q.url.replace(origin, "")) });
  }
  out.push(run);
  console.error(site, pname, r, JSON.stringify({ fl: { fcp: run.firstLoad.fcp, lcp: run.firstLoad.lcp, req: run.firstLoad.requests, kb: Math.round(run.firstLoad.bytes / 1024) }, steps: run.steps.map((s) => [s.href, s.fullReload, Math.round(s.paintedMs ?? -1), s.wallMs, s.atPaint?.requests, Math.round((s.after?.bytes ?? 0) / 1024)]) }));
  await browser.close();
}
console.log(JSON.stringify(out));
