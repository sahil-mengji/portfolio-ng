import fs from "node:fs"
import { chromium } from "playwright-core"
;(async () => {
  const url = process.argv[2] || "http://localhost:3100"
  const output = process.argv[3] || "/tmp/portfolio-performance.json"
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/opt/google/chrome/chrome",
    headless: true,
    args: ["--no-sandbox"],
  })
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "no-preference",
  })
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.addInitScript(() => {
    localStorage.setItem("site-sound", "0")
    window.__perf = { rafs: 0, long: [], frames: [], lcp: 0, cls: 0 }
    const original = requestAnimationFrame
    window.requestAnimationFrame = (cb) =>
      original.call(window, (t) => {
        window.__perf.rafs++
        cb(t)
      })
    new PerformanceObserver((list) =>
      list
        .getEntries()
        .forEach((e) =>
          window.__perf.long.push({ start: e.startTime, duration: e.duration })
        )
    ).observe({ type: "longtask", buffered: true })
    new PerformanceObserver((list) =>
      list.getEntries().forEach((e) => (window.__perf.lcp = e.startTime))
    ).observe({ type: "largest-contentful-paint", buffered: true })
    new PerformanceObserver((list) =>
      list.getEntries().forEach((e) => {
        if (!e.hadRecentInput) window.__perf.cls += e.value
      })
    ).observe({ type: "layout-shift", buffered: true })
  })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Performance.enable")
  const started = Date.now()
  await page.goto(url, { waitUntil: "load", timeout: 60000 })
  await page.waitForTimeout(Number(process.argv[4] || 8000))
  const get = async () =>
    Object.fromEntries(
      (await cdp.send("Performance.getMetrics")).metrics.map((x) => [
        x.name,
        x.value,
      ])
    )
  const a = await get()
  const rafA = await page.evaluate(() => window.__perf.rafs)
  await page.waitForTimeout(3000)
  const b = await get()
  const idle = await page.evaluate(
    (r) => ({ rafs: window.__perf.rafs - r }),
    rafA
  )
  idle.taskMs = (b.TaskDuration - a.TaskDuration) * 1000
  idle.scriptMs = (b.ScriptDuration - a.ScriptDuration) * 1000
  // Use identical native scroll steps for both builds. Measure frame gaps separately
  // from the initial page load, with hardware and viewport held constant.
  const initial = await page.evaluate(() => ({
    lcp: window.__perf.lcp,
    scriptBytes: performance
      .getEntriesByType("resource")
      .filter(
        (e) => e.initiatorType === "script" || /\.js(?:\?|$)/.test(e.name)
      )
      .reduce((n, r) => n + r.encodedBodySize, 0),
  }))
  const scrollStart = await page.evaluate(() => performance.now())
  await page.evaluate(() => {
    window.__perf.frames = []
    let last = performance.now()
    const sample = (now) => {
      window.__perf.frames.push(now - last)
      last = now
      if (window.__sampling) requestAnimationFrame(sample)
    }
    window.__sampling = true
    requestAnimationFrame(sample)
  })
  const beforeScroll = await get()
  for (let i = 1; i <= 24; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), i * 230)
    await page.waitForTimeout(70)
  }
  await page.waitForTimeout(300)
  await page.evaluate(() => (window.__sampling = false))
  const afterScroll = await get()
  const report = await page.evaluate(
    ({ scrollStart, idle, started, initial }) => {
      const p = window.__perf
      const resources = performance.getEntriesByType("resource")
      const js = resources.filter(
        (e) => e.initiatorType === "script" || /\.js(?:\?|$)/.test(e.name)
      )
      const f = p.frames.slice(1).sort((a, b) => a - b)
      return {
        url: location.origin,
        loadMs: performance.getEntriesByType("navigation")[0].loadEventEnd,
        lcpMs: initial.lcp,
        initialScriptBytes: initial.scriptBytes,
        cls: p.cls,
        domNodes: document.querySelectorAll("*").length,
        htmlBytes: new TextEncoder().encode(document.documentElement.outerHTML)
          .length,
        scriptCount: js.length,
        scriptBytes: js.reduce((n, r) => n + r.encodedBodySize, 0),
        jsUncompressedBytes: js.reduce((n, r) => n + r.decodedBodySize, 0),
        mapScriptsTotal: js.filter((e) => /maplibre/.test(e.name)).length,
        idle,
        scroll: {
          frames: f.length,
          p95FrameMs: f[Math.floor(f.length * 0.95)] || 0,
          longFrames: f.filter((x) => x > 50).length,
          longTasks: p.long.filter((e) => e.start >= scrollStart).length,
          longTaskMs: p.long
            .filter((e) => e.start >= scrollStart)
            .reduce((n, e) => n + e.duration, 0),
        },
        initialLongTasks: p.long.filter((e) => e.start < scrollStart).length,
        resources: resources.map((e) => ({
          name: e.name.split("/").slice(-1)[0],
          type: e.initiatorType,
          encoded: e.encodedBodySize,
          decoded: e.decodedBodySize,
        })),
      }
    },
    { scrollStart, idle, started, initial }
  )
  report.scroll.taskMs =
    (afterScroll.TaskDuration - beforeScroll.TaskDuration) * 1000
  report.errors = errors
  fs.writeFileSync(output, JSON.stringify(report, null, 2))
  console.log(JSON.stringify({ ...report, resources: undefined }, null, 2))
  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
