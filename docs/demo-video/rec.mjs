import { open, dump, W, H } from './lib.mjs'
import fs from 'node:fs'
const STOP = process.env.STOP || ''
const B = 'http://localhost:8080', F = 'http://localhost:5173'
const DRAFT = 6
const { browser, context, page, token } = await open({ video: 'raw' })
const t0 = Date.now()
const log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6), ...a)

await context.addInitScript(() => {
  const mk = () => {
    if (document.getElementById('__dot')) return
    const d = document.createElement('div'); d.id = '__dot'
    d.style.cssText = 'position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(40,40,40,.28);border:2px solid rgba(255,255,255,.85);box-shadow:0 1px 6px rgba(0,0,0,.25);z-index:2147483647;pointer-events:none;transition:transform .12s,background .12s;transform:translate(195px,600px)'
    document.documentElement.appendChild(d)
    let x = 195, y = 600, s = 1
    const set = () => (d.style.transform = `translate(${x}px,${y}px) scale(${s})`)
    addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; set() }, true)
    addEventListener('mousedown', () => { s = 0.7; d.style.background = 'rgba(40,40,40,.5)'; set() }, true)
    addEventListener('mouseup', () => { s = 1; d.style.background = 'rgba(40,40,40,.28)'; set() }, true)
  }
  if (document.documentElement) mk(); document.addEventListener('DOMContentLoaded', mk)
})

let mx = 195, my = 600
const hold = (ms) => page.waitForTimeout(ms)
const moveTo = async (x, y) => {
  const steps = Math.max(8, Math.round(Math.hypot(x - mx, y - my) / 14))
  await page.mouse.move(x, y, { steps }); mx = x; my = y
}
const loc = (t) => (typeof t === 'string' ? page.getByText(t, { exact: false }).first() : t)
/** 요소가 화면 안(위 90~아래 700)에 오도록 부드럽게 스크롤 */
const reveal = async (l) => {
  for (let i = 0; i < 40; i++) {
    const b = await l.boundingBox()
    if (!b) { await hold(100); continue }
    const c = b.y + b.height / 2
    if (c > 150 && c < 690) return b
    await wheel(c > 690 ? Math.min(c - 420, 400) : Math.max(c - 420, -400), 350)
  }
  return l.boundingBox()
}
const wheel = async (dy, ms = 600, at) => {
  if (at) await moveTo(at[0], at[1])
  const n = Math.max(6, Math.round(ms / 16))
  for (let i = 0; i < n; i++) { await page.mouse.wheel(0, dy / n); await hold(16) }
  await hold(120)
}
const tap = async (t, { after = 900, point = false } = {}) => {
  const l = loc(t)
  await l.waitFor({ state: 'visible', timeout: 8000 })
  const b = await reveal(l)
  await moveTo(b.x + b.width / 2, b.y + b.height / 2)
  await hold(280)
  if (!point) { await page.mouse.down(); await hold(90); await page.mouse.up() }
  await hold(after)
}
const api = (path, method = 'GET', body) => page.evaluate(async ([u, m, b, tk]) => {
  const r = await fetch(u, { method: m, headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined })
  const j = await r.json().catch(() => ({})); return { status: r.status, body: j.result || j.data || j }
}, [B + path, method, body, token])
const patchDraft = async (changes) => {
  const d = (await api(`/api/ai-cart/drafts/${DRAFT}`)).body
  return api(`/api/ai-cart/drafts/${DRAFT}`, 'PATCH', { version: d.version, changes })
}
const role = (r, name) => page.getByRole(r, { name }).first()
const btn = (text) => page.locator('button', { hasText: text }).first()

const steps = [
  ['home', async () => {
    await page.goto(F + '/', { waitUntil: 'load' }); await hold(1800)
    await wheel(520, 1400, [195, 500]); await hold(1200)
    await wheel(480, 1300); await hold(1500)
    await wheel(-1000, 1100); await hold(500)
  }],
  ['category', async () => {
    await tap(page.getByRole('button', { name: '정육·가공육' }), { after: 1800 })
  }],
  ['list', async () => {
    await wheel(500, 1300, [195, 500]); await hold(700)
    await tap(page.locator('a[href^="/products/"]').nth(2), { after: 1800 })
  }],
  ['detail', async () => {
    await wheel(700, 1600, [195, 500]); await hold(900)
    await wheel(700, 1600); await hold(1500)
  }],
  ['my', async () => {
    await page.goBack(); await hold(600)
    await page.goto(F + '/my', { waitUntil: 'load' }); await hold(1200)
    await tap(btn('다이어트 중'), { after: 1500 })
  }],
  ['ai-empty', async () => {
    await patchDraft([{ type: 'SET_LOW_CALORIE', lowCalorie: true }])
    await tap(page.getByRole('link', { name: '채소니 AI' }), { after: 2500 })
  }],
  ['ai-draft', async () => {
    await page.goto(F + `/ai-cart?draftId=${DRAFT}`, { waitUntil: 'load' }); await hold(2200)
    await tap(btn('AI 장바구니 보기'), { after: 2000 })
  }],
  ['sheet', async () => {
    await wheel(330, 1200, [195, 520]); await hold(1800)
    await tap(role('button', '상품을 고른 기준'), { after: 2500 })
  }],
]

for (const [name, fn] of steps) {
  log('>', name)
  try { await fn() } catch (e) { log('FAIL', name, String(e).slice(0, 300)); break }
  if (name === STOP) break
}
await page.screenshot({ path: 'shots/end.jpg', type: 'jpeg', quality: 60, scale: 'css' })
console.log(page.url() + '\n' + (await dump(page)))
const v = page.video()
await context.close(); await browser.close()
const p = await v.path(); fs.copyFileSync(p, 'raw/last.webm'); log('video', p, fs.statSync(p).size)
