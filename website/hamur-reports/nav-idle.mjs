import puppeteer from "puppeteer-core";
const sites = { original: "https://valibot.dev", port: "https://valibot-hamur.srvrun.workers.dev" };
const net = { offline: false, latency: 165, downloadThroughput: 9e6 / 8 * 0.9, uploadThroughput: 1.5e6 / 8 * 0.9 };
const runs = Number(process.argv[2] ?? 3);
const kind = (url, type) => type === "Script" || /\.m?js(\?|$)/.test(url) ? "js" : type === "Document" ? "doc" : "other";
const out = [];
for (const [site, origin] of Object.entries(sites)) for (let r = 0; r < runs; r++) {
  const browser = await puppeteer.launch({ executablePath: "/sbin/chromium", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1350, height: 940 });
  const cdp = await page.createCDPSession();
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", net);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const reqs = new Map();
  cdp.on("Network.requestWillBeSent", (e) => { if (!reqs.has(e.requestId)) reqs.set(e.requestId, { url: e.request.url, type: e.type, bytes: 0 }); });
  cdp.on("Network.responseReceived", (e) => { const q = reqs.get(e.requestId); if (q) q.type = e.type; });
  cdp.on("Network.loadingFinished", (e) => { const q = reqs.get(e.requestId); if (q) q.bytes = e.encodedDataLength; });
  const sum = (list) => { const s = { requests: list.length, bytes: 0, jsRequests: 0, jsBytes: 0 }; for (const q of list) { s.bytes += q.bytes; if (kind(q.url, q.type) === "js") { s.jsRequests++; s.jsBytes += q.bytes; } } return s; };
  await page.goto(origin + "/guides/introduction/", { waitUntil: "load", timeout: 90000 });
  const loadReqs = reqs.size;
  const atLoad = sum([...reqs.values()]);
  await new Promise((r) => setTimeout(r, 5000));
  const afterIdle = sum([...reqs.values()]);
  const mark = reqs.size;
  const sel = 'a[href="/guides/installation/"]';
  await page.evaluate((sel) => { const a = [...document.querySelectorAll(sel)].find((a) => a.offsetParent !== null) ?? document.querySelector(sel); a.scrollIntoView({ block: "center" }); a.setAttribute("data-nav-target", "1"); window.__navMarker = 1; }, sel);
  const el = await page.$('[data-nav-target="1"]');
  await el.hover();
  await new Promise((r) => setTimeout(r, 150));
  await page.evaluate(() => { window.__t0 = performance.now(); });
  const t0 = Date.now();
  await el.click();
  let painted = null, fullReload = false;
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    try {
      const st = await page.evaluate(() => ({ path: location.pathname, h1: document.querySelector("h1")?.id, marker: window.__navMarker === 1, t0: window.__t0 }));
      if (st.path === "/guides/installation/" && st.h1 === "installation") {
        if (!st.marker) {
          fullReload = true;
          await page.waitForFunction(() => performance.getEntriesByName("first-contentful-paint").length > 0, { timeout: 30000 }).catch(() => {});
          const abs = await page.evaluate(() => performance.timeOrigin + (performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? NaN));
          painted = abs - t0;
          break;
        }
        const t = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(performance.now())))));
        painted = t - st.t0;
        break;
      }
    } catch { fullReload = true; }
    await new Promise((r) => setTimeout(r, 20));
  }
  await new Promise((r) => setTimeout(r, 2000));
  const click = sum([...reqs.values()].slice(mark));
  out.push({ site, run: r, atLoad, afterIdle, idleExtra: { bytes: afterIdle.bytes - atLoad.bytes, jsBytes: afterIdle.jsBytes - atLoad.jsBytes }, paintedMs: painted, fullReload, click });
  console.error(site, r, JSON.stringify(out.at(-1)));
  await browser.close();
}
console.log(JSON.stringify(out));
