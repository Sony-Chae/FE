// 영상에서 일정 간격 장면을 뽑아 한 장으로 (확인용)
import { chromium } from 'playwright'
import path from 'node:path'
const [file, from = '0', to = '0', n = '12', out = 'shots/sheet.jpg'] = process.argv.slice(2)
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1300, height: 760 } })
await page.goto('file:///' + path.resolve(file).replace(/\\/g, '/'))
const dur = await page.evaluate(() => new Promise((r) => { const v = document.querySelector('video'); v.pause(); const f = () => r(v.duration); v.readyState >= 1 && isFinite(v.duration) ? f() : v.addEventListener('durationchange', () => isFinite(v.duration) && f()) ; setTimeout(() => r(v.duration), 4000) }))
console.log('duration', dur)
const a = Number(from), b = Number(to) || dur, N = Number(n)
const urls = []
await page.setViewportSize({ width: 195, height: 422 })
await page.addStyleTag({ content: 'body{margin:0;background:#000}video{width:195px;height:422px;object-fit:fill;position:fixed;left:0;top:0}video::-webkit-media-controls{display:none!important}' })
for (let i = 0; i < N; i++) {
  const t = a + ((b - a) * i) / Math.max(1, N - 1)
  await page.evaluate((t) => new Promise((r) => { const v = document.querySelector('video'); v.controls = false; v.onseeked = r; v.currentTime = Math.min(t, v.duration - 0.05) }), t)
  await page.waitForTimeout(120)
  const buf = await page.screenshot({ type: 'jpeg', quality: 70 })
  urls.push([t.toFixed(1), 'data:image/jpeg;base64,' + buf.toString('base64')])
}
await page.setViewportSize({ width: 1300, height: 760 })
await page.setContent(`<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;gap:6px;padding:6px;font:12px sans-serif;color:#fff">${urls.map(([t, u]) => `<div><div>${t}s</div><img src="${u}"></div>`).join('')}</body>`)
await page.screenshot({ path: out, type: 'jpeg', quality: 70, fullPage: true })
await browser.close()
