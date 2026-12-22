import { chromium } from 'playwright'
import fs from 'node:fs'
export const W = 390, H = 844
export const open = async ({ auth = true, video = null } = {}) => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({
    viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: false, locale: 'ko-KR',
    ...(video ? { recordVideo: { dir: video, size: { width: W * 2, height: H * 2 } } } : {}),
  })
  const token = fs.readFileSync(new URL('./token.txt', import.meta.url), 'utf8').trim()
  await context.route('**/api/auth/reissue', (route) =>
    auth ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ accessToken: token }) })
         : route.fulfill({ status: 401, contentType: 'application/json', body: '{"code":"AUTH401"}' }))
  const page = await context.newPage()
  return { browser, context, page, token }
}
export const dump = async (page) => page.evaluate(() => [...document.querySelectorAll('button, a, [role=button], input, [role=tab], [role=switch]')]
  .filter((e) => e.offsetParent !== null)
  .map((e) => { const r = e.getBoundingClientRect(); return `${e.tagName.toLowerCase()} [${(e.getAttribute('aria-label') || '').slice(0, 30)}] "${(e.innerText || e.value || '').replace(/\s+/g, ' ').slice(0, 40)}" @${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}` }).join('\n'))
