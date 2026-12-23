// 운영(chaesony.store)에서 화면을 띄워 대본대로 누르고, 장면마다 영상 파일을 따로 남긴다.
// 사람이 해야 하는 곳(카카오 로그인, 마이크, 토스 결제창)은 멈추고 터미널에 할 일을 띄운 뒤 기다린다.
//   SCENES=home,shop node live.mjs   (빼면 전부)
//   MOBILE=0 W=640 H=900: 모바일 흉내를 끄고 창을 넓힌다. 토스 결제창이 모바일에서는 앱 전용이고 390px 에서는 잘려서 checkout 장면만 이렇게 찍는다
// 로그인은 .profile/ 에 남아 다음 실행에도 이어진다. 영상은 clips/{장면}.webm, 자를 곳은 clips/marks.json
import { chromium } from 'playwright'
import fs from 'node:fs'

const F = process.env.F || 'https://www.chaesony.store'
const W = +(process.env.W || 390), H = +(process.env.H || 844)
const only = (process.env.SCENES || '').split(',').filter(Boolean)
fs.mkdirSync('clips', { recursive: true })

const context = await chromium.launchPersistentContext('.profile', {
  channel: 'chrome', headless: false, viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: process.env.MOBILE !== '0', locale: 'ko-KR',
  // 휴대폰 브라우저로 알린다. 안 그러면 토스 결제창이 PC 화면(넓은 창)으로 뜬다
  ...(process.env.MOBILE !== '0' && { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' }),
  recordVideo: { dir: 'clips/tmp', size: { width: W * 2, height: H * 2 } },
  args: ['--use-fake-ui-for-media-stream', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--window-position=40,40'],
})
await context.grantPermissions(['microphone'], { origin: F })

// 누르는 곳을 보여 주는 점 (영상에 남는다)
await context.addInitScript(() => {
  const mk = () => {
    if (window !== window.top || document.getElementById('__dot')) return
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

let page, t0, mx = 195, my = 600
const marks = fs.existsSync('clips/marks.json') ? JSON.parse(fs.readFileSync('clips/marks.json', 'utf8')) : {}
const sec = () => +((Date.now() - t0) / 1000).toFixed(1)
const log = (...a) => console.log(String(sec()).padStart(6), ...a)
const hold = (ms) => new Promise((r) => setTimeout(r, ms))
const moveTo = async (x, y) => {
  const steps = Math.max(8, Math.round(Math.hypot(x - mx, y - my) / 14))
  await page.mouse.move(x, y, { steps }); mx = x; my = y
}
const loc = (t) => (typeof t === 'string' ? page.getByText(t, { exact: false }).first() : t)
/** 손가락으로 쓸어 올리듯 스크롤. 띄운 창의 모바일 모드에서 mouse.wheel 이 멈춰서, 커서 아래의 스크롤 영역을 페이지에서 직접 움직인다 */
const wheel = async (dy, ms = 600, at) => {
  if (at) await moveTo(at[0], at[1])
  // 한 번의 호출 안에서 페이지가 직접 부드럽게 움직인다 (단계마다 왕복하면 띄운 창에서 느리다)
  await page.evaluate(([x, y, d, ms]) => new Promise((done) => {
    let e = document.elementFromPoint(x, y)
    while (e && e !== document.body) {
      const st = getComputedStyle(e)
      if (/(auto|scroll)/.test(st.overflowY) && e.scrollHeight > e.clientHeight) break
      e = e.parentElement
    }
    const el = e && e !== document.body ? e : document.scrollingElement
    const start = el.scrollTop, t0 = performance.now()
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms)
      el.scrollTop = start + d * (1 - Math.cos(k * Math.PI)) / 2
      k < 1 ? setTimeout(step, 16) : done()
    }
    step()
  }), [mx, my, dy, ms])
  await hold(100)
}
/** 보이는 요소의 위치. 띄운 창에서 locator 대기가 멈추는 일이 있어 페이지에서 직접 읽는다 */
const boxOf = async (l, timeout = 10000) => {
  for (const end = Date.now() + timeout; Date.now() < end; await hold(150)) {
    const b = await l.evaluate((e) => { const r = e.getBoundingClientRect(); return r.width && r.height ? { x: r.x, y: r.y, width: r.width, height: r.height } : null }, null, { timeout: 2000 }).catch(() => null)
    if (b) return b
  }
  throw new Error('안 보임: ' + l)
}
/** 요소가 화면 안쪽(at 높이)에 오도록 부드럽게 스크롤 */
const reveal = async (t, at = 420) => {
  const l = loc(t)
  for (let i = 0; i < 3; i++) {
    const b = await boxOf(l), c = b.y + b.height / 2
    if (Math.abs(c - at) < 120 && c > 150 && c < 690) return b
    const d = c - at
    await wheel(d, Math.min(1100, 350 + Math.abs(d) * 0.35))
  }
  return boxOf(l)
}
const tap = async (t, { after = 900, point = false } = {}) => {
  const l = loc(t)
  log(point ? '짚기' : '누르기', String(l).slice(0, 90))
  const b = await reveal(l)
  await moveTo(b.x + b.width / 2, b.y + b.height / 2)
  await hold(280)
  if (!point) { await page.mouse.down(); await hold(90); await page.mouse.up() }
  await hold(after)
}
/** 리허설에서는 짚기만 하고, FINAL=1 이거나 REAL=pay,checkout 처럼 장면을 적었을 때만 누른다 (쿠폰 받기처럼 한 번만 되는 것) */
const real = (process.env.REAL || '').split(',')
/** 받고 쓸 쿠폰. 리허설은 COUPON='선착순 10000장 쿠폰' 처럼 다른 쿠폰으로 해 본다 */
const COUPON = process.env.COUPON || '연말 특별 5천원 할인 쿠폰'
const once = () => !(process.env.FINAL || real.includes(current))
const btn = (text) => page.locator('button', { hasText: text }).first()
/** 입력창에 글자를 치고 보낸다 (한 글자씩 보이게) */
const say = async (text) => {
  const input = page.getByRole('textbox').last()
  for (let i = 1; i <= text.length; i++) {
    await input.evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) }, text.slice(0, i))
    await hold(45)
  }
  await hold(250)
  await tap(page.getByRole('button', { name: '보내기' }).last(), { after: 600 })
}
/** 마이크 화면이 떠 있는 동안 글자를 치고 바로 보낸다 (입력창에 한 번 더 보이지 않게) */
const sayVoice = async (text) => {
  const input = page.getByRole('textbox').last()
  for (let i = 1; i <= text.length; i++) {
    await input.evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) }, text.slice(0, i))
    await hold(45)
  }
  await hold(700)
  // 보내기 직전에 문장 전체를 다시 넣고 같은 호출에서 보낸다 (한 글자씩 넣다 끊겨 "부대찌"만 간 적이 있다)
  const sent = await input.evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.form.requestSubmit(); return v }, text)
  log('보냄', sent)
  await hold(600)
}
/** AI 장바구니 창: 이어서 찍을 때는 이미 열려 있으니 그대로 두고, 따로 시험할 때만 열어 준다 */
const openSheet = async () => {
  if (page.url().includes('/ai-cart') && (await page.getByText('담긴 상품').first().isVisible().catch(() => false))) return
  await page.goto(F + '/ai-cart', { waitUntil: 'load' }); await hold(800)
  await tap(btn('AI 장바구니 보기'), { after: 1200 })
}
/** 장바구니에 담긴 상품 이름 (확인용 로그) */
const cartItems = () => page.evaluate(() => [...document.querySelectorAll('button[aria-label$=" 다른 상품 보기"]')].map((b) => b.getAttribute('aria-label').replace(/ 다른 상품 보기$/, '')))
/** 후보·완제품 목록의 상품 이름 */
const titles = () => page.evaluate(() => [...document.querySelectorAll('.draft-alt__title strong')].map((e) => e.textContent.trim()))
/** 대화 맨 아래로 (새 말풍선이 보이게) */
const toBottom = async () => {
  await moveTo(195, 420)
  const d = await page.evaluate(([x, y]) => {
    let e = document.elementFromPoint(x, y)
    while (e && e !== document.body) {
      if (/(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight) break
      e = e.parentElement
    }
    const el = e && e !== document.body ? e : document.scrollingElement
    return el.scrollHeight - el.clientHeight - el.scrollTop
  }, [mx, my])
  if (d > 20) await wheel(d, Math.min(900, 300 + d * 0.4), [195, 420])
}
/** 사람 차례: 터미널에 할 일을 띄우고 until 이 끝날 때까지 기다린다. 이 구간은 편집에서 자른다 */
const human = async (what, until) => {
  const from = sec()
  console.log(`\n▶▶ 직접 해 주세요: ${what}\n`)
  await until()
  ;(marks[current] ||= []).push({ cut: [from, sec()], what })
  log('이어서 진행')
}

/** 나레이션을 붙일 시각 (SCENARIO.md 나레이션의 [이름] 과 짝) */
const beat = (n) => { (marks[current] ||= []).push({ beat: n, t: sec() }); log('beat', n) }
/** AI 답을 기다리는 구간: 화면이 멈춰 있으니 marks 에 자를 곳으로 남긴다 */
const waitCut = async (what, until) => {
  const from = sec(); await until()
  ;(marks[current] ||= []).push({ cut: [from, sec()], what })
}

let current = ''
const scenes = {
  login: async () => {
    await page.goto(F + '/login', { waitUntil: 'load' }); await hold(1500)
    log('buttons', await page.evaluate(() => [...document.querySelectorAll('button')].map((b) => b.innerText).join(' | ')))
    await tap(btn('카카오로'), { after: 800 })
    await human('카카오 로그인을 끝내 주세요 (홈이 뜨면 이어서 갑니다)',
      () => page.waitForURL((u) => u.origin === new URL(F).origin && !/login|oauth/.test(u.pathname), { timeout: 0 }))
    await hold(1500)
  },

  // 2. 홈: 많이 팔린 TOP → 지금 할인 중 → 쿠폰 배너 → 쿠폰 받기 화면의 특별 쿠폰 [받기]
  home: async () => {
    await page.goto(F + '/', { waitUntil: 'load' }); await hold(1200)
    await moveTo(195, 520)
    await reveal(page.getByText('많이 팔린 TOP').first(), 300); await hold(1300)
    await reveal(page.getByText('지금 할인 중').first(), 330); await hold(1300)
    await wheel(-3000, 600); await hold(200)
    beat('coupon')
    await tap(page.locator('a[href="/coupons/today"]').first(), { after: 1000 })
    const card = page.getByText(COUPON).first()
    await reveal(card, 420)
    await tap(card.locator('xpath=ancestor::*[.//button][1]').locator('button', { hasText: '받기' }).first(), { point: once(), after: 1300 })
  },

  // 3. 정육·가공육 → 소분류 햄·소시지·베이컨 목록 → 검색창 → "소시지" 검색 → 결과 맨 위 상품 → 상세의 알레르기·원재료·영양 (읽을 말이 길어 상세에 오래 머문다)
  shop: async () => {
    await page.goto(F + '/', { waitUntil: 'load' }); await hold(1000)
    await tap(page.getByRole('button', { name: '정육·가공육' }).first(), { after: 900 })
    await tap(page.locator('button', { hasText: '햄·소시지·베이컨' }).first(), { after: 1500 })
    beat('search')
    await tap(page.locator('a[href="/search"], input[type=search], [role=search] input').first(), { after: 900 })
    await page.waitForURL(/\/search/, { timeout: 10000 })
    const input = page.locator('form[role=search] input').first()
    for (const v of ['소', '소시', '소시지']) {
      await input.evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) }, v)
      await hold(260)
    }
    await hold(900)
    await input.evaluate((e) => e.form.requestSubmit())
    await page.waitForURL(/\/products\?/, { timeout: 10000 }); await hold(1600)
    await tap(page.locator('a[href="/products/14345"]').first(), { after: 300 })
    beat('detail'); await hold(900)
    await reveal(page.getByText('알레르기 유발 성분').first(), 250); await hold(3200)
    await reveal(page.getByText('영양 정보').first(), 300); await hold(9500)
  },

  // 4. 마이 → [다이어트] 켜기 (이미 켜져 있으면 짚기만)
  my: async () => {
    await page.goto(F + '/my', { waitUntil: 'load' }); await hold(900)
    const sw = page.locator('[role=switch]', { hasText: '다이어트' }).first()
    const on = (await sw.getAttribute('aria-checked')) === 'true'
    await tap(sw, { point: on, after: 1200 })
  },

  // (준비) 결제 안 한 주문(PENDING)을 앱의 결제 전 취소 API 로 치운다. CANCEL=1073,1074 처럼 주문 번호를 준다
  cleanup: async () => {
    await page.goto(F + '/orders', { waitUntil: 'load' }); await hold(1500)
    const r = await page.evaluate(async (ids) => {
      const API = 'https://api.chaesony.store'
      const t = await fetch(API + '/api/auth/reissue', { method: 'POST', credentials: 'include' }).then((x) => x.json())
      const token = t.accessToken || t.result?.accessToken
      const h = { Authorization: 'Bearer ' + token }
      const out = []
      for (const id of ids) {
        const res = await fetch(`${API}/api/orders/${id}/cancel`, { method: 'POST', headers: h })
        out.push(`${id}:${res.status}`)
      }
      return { canceled: out }
    }, (process.env.CANCEL || '').split(',').filter(Boolean).map(Number))
    log('정리', JSON.stringify(r))
    await page.reload({ waitUntil: 'load' }); await hold(1500)
  },

  // (준비) 조회만: 결제 안 한 주문과 장바구니. cleanup 으로 치울 주문 번호를 찾을 때 쓴다
  status: async () => {
    await page.goto(F + '/orders', { waitUntil: 'load' }); await hold(1500)
    log('상태', JSON.stringify(await page.evaluate(async () => {
      const API = 'https://api.chaesony.store'
      const t = await fetch(API + '/api/auth/reissue', { method: 'POST', credentials: 'include' }).then((x) => x.json())
      const get = (u) => fetch(API + u, { headers: { Authorization: 'Bearer ' + (t.accessToken || t.result?.accessToken) } }).then((x) => x.json())
      return { orders: await get('/api/users/me/orders'), cart: await get('/api/cart') }
    })))
  },

  // (준비) 직접 담은 상품으로 보일 상품을 상세 화면에서 담는다. ITEM=상품 번호 (기본: 장면 3의 소시지)
  putin: async () => {
    await page.goto(`${F}/products/${process.env.ITEM || 14345}`, { waitUntil: 'load' }); await hold(1500)
    await tap(page.locator('button', { hasText: '장바구니 담기' }).first(), { after: 2000 })
    await page.screenshot({ path: 'clips/putin.png' })
  },

  // (준비) 내 정보의 다이어트를 끈다
  dietoff: async () => {
    await page.goto(F + '/my', { waitUntil: 'load' }); await hold(800)
    const sw = page.locator('[role=switch]', { hasText: '다이어트' }).first()
    if ((await sw.getAttribute('aria-checked')) === 'true') await tap(sw, { after: 1000 })
    log('다이어트', await sw.getAttribute('aria-checked'))
  },

  // 5. 채소니 AI → 마이크로 "부대찌개 해 먹을래" (사람) → 꾸리는 동안은 자름 → [AI 장바구니 보기]
  ai: async () => {
    await page.goto(F + '/', { waitUntil: 'load' })
    await page.evaluate(() => localStorage.removeItem('ai-cart-chat'))
    await hold(600)
    await tap(page.getByRole('link', { name: '채소니 AI' }).first(), { after: 700 })
    // 자동화 Chrome 에서는 음성 인식이 안 돼서, 마이크를 켠 모습만 보여 주고 글자로 보낸다 (목소리는 편집에서 입힌다)
    await tap(page.getByRole('button', { name: '말로 입력하기' }).first(), { after: 900 })
    beat('mic')
    await sayVoice('부대찌개 해 먹을래')
    await human('장바구니가 꾸려지는 중이에요 (이 구간은 자릅니다)',
      () => page.locator('button', { hasText: 'AI 장바구니 보기' }).first().waitFor({ state: 'attached', timeout: 0 }))
    await hold(500)
    beat('sheet')
    await tap(btn('AI 장바구니 보기'), { after: 1200 })
  },

  // 5-1. 처음 연 장바구니를 내려 보며 구성 설명: 담긴 상품 → 빠진 재료 → 추가해도 좋을 재료 → 다시 위로
  tour: async () => {
    await openSheet()
    await moveTo(195, 560)
    for (const t of ['담긴 상품', '빠진 재료', '추가해도 좋을 재료']) {
      const l = page.getByText(t, { exact: true }).first()
      if (!(await l.count())) { log('없음', t); continue }
      await reveal(l, 260); beat(t); await hold(t === '담긴 상품' ? 1500 : 2200)
    }
    // 추가해도 좋을 재료에서 하나 담아 본다 (ADD=떡사리)
    const add = page.locator('button', { hasText: process.env.ADD || '떡사리' }).first()
    if (await add.count()) {
      await tap(add, { after: 300 }); beat('added')
      await hold(1500)
      log('담긴 상품', (await cartItems()).join(' / '))
    } else log('없음', '추가할 재료')
    await reveal(page.getByText('담긴 상품', { exact: true }).first(), 260); await hold(600)
  },

  // 6. 모듬햄 상세의 알레르기 표시 "계란" → 뒤로 → 알레르기 [등록하기] → 계란 → 적용 → 햄·소시지로 바뀐 장바구니
  allergy: async () => {
    await openSheet()
    await tap(page.locator('a[href^="/products/"]', { hasText: '모듬햄' }).first(), { after: 1200 })
    await reveal(page.getByText('알레르기 유발 성분').first(), 300); await hold(1800)
    await page.goBack(); await hold(1000)
    if (!(await page.getByText('알레르기').first().isVisible().catch(() => false))) await tap(btn('AI 장바구니 보기'), { after: 1000 })
    beat('apply')
    await tap(page.locator('button', { hasText: /^(등록하기|수정하기)$/ }).first(), { after: 500 })
    await tap(page.locator('[aria-label="알레르기"] button', { hasText: '계란' }).first(), { after: 250 })
    await tap(btn('적용하기'), { after: 300 })
    await page.locator('button', { hasText: /^(등록하기|수정하기)$/ }).first().waitFor({ state: 'attached', timeout: 60000 })
    await hold(600)
    beat('applied')
    await reveal(page.getByText('담긴 상품').first(), 250); await hold(2500)
  },

  // 7. 양념 [다른 상품 보기] → "알레르기 표시가 없는 상품 N개는 뺐어요" → 하나 골라 바꿈 → [완제품 살펴보기]
  options: async () => {
    await openSheet()
    await tap(page.locator('button[aria-label$="다른 상품 보기"][aria-label*="소스"], button[aria-label$="다른 상품 보기"][aria-label*="양념"]').first(), { after: 600 })
    await page.locator('.draft-alt__title').first().waitFor({ state: 'attached', timeout: 30000 })
    await hold(600)
    log('후보', (await titles()).join(' / '))
    const unconfirmed = page.getByText(/알레르기 표시가 없는 상품 \d+개는 뺐어요/).first()
    if (await unconfirmed.count()) { log('안내', await unconfirmed.innerText()); await reveal(unconfirmed, 450); beat('notice'); await hold(1800) } else log('안내 없음: 알레르기 표시 없는 상품을 뺀 게 없음')
    const dadam = page.locator('.draft-alt__title', { hasText: '다담' }).first()
    await tap((await dadam.count()) ? dadam : page.locator('.draft-alt__title').filter({ hasNotText: '지금 담긴 상품' }).first(), { after: 500 })
    await tap(btn('이걸로 바꾸기'), { after: 300 })
    beat('confirm')
    const confirm = page.locator('button', { hasText: /^바꾸기$/ }).first()
    await hold(1500)
    if (await confirm.isVisible().catch(() => false)) {
      log('확인 안내', (await page.locator('section, div').filter({ has: confirm }).last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300))
      await hold(1500)
      await tap(confirm, { after: 300 })
    }
    await page.locator('button', { hasText: /완제품.*살펴보기/ }).first().waitFor({ state: 'attached', timeout: 30000 })
    await hold(1000)
    log('담긴 상품', (await cartItems()).join(' / '))
  },

  // 8. 다이어트 [켜기] (이번 장보기에만) → 열량 낮은 상품으로 바뀐 장바구니
  diet: async () => {
    await openSheet()
    await tap(page.locator('[role=switch]', { hasText: '다이어트' }).first(), { after: 800 })
    await tap(btn('적용하기'), { after: 300 })
    await page.locator('[role=switch][aria-checked=true]', { hasText: '다이어트' }).first().waitFor({ state: 'attached', timeout: 60000 })
    await hold(600); beat('applied'); await hold(600)
    log('담긴 상품', (await cartItems()).join(' / '))
    await reveal(page.getByText('담긴 상품').first(), 250); await hold(2000)
  },

  // 9. [완제품 살펴보기] (알레르기에 맞는 것만)
  ready: async () => {
    await openSheet()
    await tap(page.locator('button', { hasText: /완제품.*살펴보기/ }).first(), { after: 1500 })
    log('완제품', (await titles()).join(' / '))
    await hold(1500)
  },

  // 10. 시트 닫기 → 채팅 "두부는 왜 이걸로 골랐어?" → 답
  chat: async () => {
    if (!page.url().includes('/ai-cart')) { await page.goto(F + '/ai-cart', { waitUntil: 'load' }); await hold(800) }
    if (await page.locator('.bottom-sheet__overlay').first().isVisible().catch(() => false)) {
      await moveTo(195, 70); await hold(200); await page.mouse.down(); await hold(80); await page.mouse.up(); await hold(900)
    }
    const before = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => !e.children.length && /^\s*근거는/.test(e.textContent)).length)
    await say('두부는 왜 이걸로 골랐어?')
    await toBottom() // 보낸 말풍선이 바로 보이게
    await waitCut('답 기다림', () => page.waitForFunction((n) => [...document.querySelectorAll('main *')].filter((e) => !e.children.length && /^\s*근거는/.test(e.textContent)).length > n, before, { timeout: 60000, polling: 500 }))
    await hold(300); beat('answer')
    log('답', (await page.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => !e.children.length && /^\s*근거는/.test(e.textContent)).pop().textContent)).replace(/\n/g, ' | '))
    await toBottom()
    await hold(2000)
  },

  // 11. [결제하기] → "이 상품들로 주문할까요?" → [결제 바로 진행하기] (잔액) → 결제 완료. 리허설에서는 짚기만
  pay: async () => {
    if (!page.url().includes('/ai-cart')) { await page.goto(F + '/ai-cart', { waitUntil: 'load' }); await hold(800) }
    const before = await page.locator('main button', { hasText: /^결제하기$/ }).count()
    await say('결제해 줘')
    await toBottom()
    await waitCut('답 기다림', () => page.waitForFunction((n) => [...document.querySelectorAll('main button')].filter((b) => b.textContent.trim() === '결제하기').length > n, before, { timeout: 60000, polling: 500 }))
    await toBottom(); await hold(800)
    await tap(page.locator('main button', { hasText: /^결제하기$/ }).last(), { after: 300 })
    beat('confirm'); await hold(1200)
    beat('paid')
    await tap(btn('결제 바로 진행하기'), { point: once(), after: 300 })
    if (!once()) { await page.waitForURL((u) => !u.pathname.startsWith('/ai-cart'), { timeout: 60000 }); await hold(2500) } else await hold(1500)
    log('주소', page.url())
  },

  // 12. 지갑: 잔액과 방금 결제한 줄
  wallet: async () => {
    await page.goto(F + '/wallet', { waitUntil: 'load' }); await hold(4500)
  },

  // 13. 장바구니 → 주문서 → 쿠폰 적용 → 결제 방식 두 개 → 토스로 바로 결제 → 토스 결제창이 뜨는 데까지
  checkout: async () => {
    await page.goto(F + '/cart', { waitUntil: 'load' }); await hold(1200)
    // 채소니가 담은 장바구니가 접혀 있으면 펼쳐서 보여 준다
    // 장바구니 목록이 다 불러와진 뒤에 본다 (불러오기 전에 보면 영역이 아직 없다)
    await page.locator('button', { hasText: /개 주문하기/ }).first().waitFor({ state: 'attached', timeout: 15000 })
    await hold(300)
    const ai = page.locator('.section-card__toggle', { hasText: '채소니가 담은 장바구니' }).first()
    const expanded = (await ai.count()) ? await ai.getAttribute('aria-expanded') : null
    log('채소니가 담은 장바구니', expanded === null ? '없음' : expanded === 'true' ? '펼쳐져 있음' : '접혀 있음 → 펼침')
    if (expanded === 'false') { await tap(ai, { after: 1500 }); await reveal(ai, 300); await hold(1500) }
    // 직접 담은 상품(장면 3에서 본 소시지)도 같은 장바구니에 있는 것을 보여 준다. putin 으로 미리 담아 둔다
    const own = page.getByText('직접 담은 상품').first()
    if (await own.count()) { await reveal(own, 330); beat('own'); await hold(2600) } else log('직접 담은 상품 없음')
    await tap(page.locator('button', { hasText: /개 주문하기/ }).first(), { point: once(), after: 1500 })
    if (once()) return
    await page.waitForURL(/\/orders\/\d+\/checkout/, { timeout: 30000 }); beat('order'); await hold(1200)
    // 쿠폰: 장면 2에서 받은 특별 쿠폰. 리허설처럼 안 받았으면 건너뛴다
    if (await page.locator('.coupon-field__btn').first().isVisible().catch(() => false)) {
      await tap(page.locator('.coupon-field__btn').first(), { after: 1000 })
      const special = page.getByText(COUPON).first()
      if (await special.isVisible().catch(() => false)) {
        await tap(special, { after: 600 })
        await tap(page.locator('button', { hasText: /장 적용하기/ }).first(), { after: 1500 })
      } else { log('특별 쿠폰 없음: 쿠폰 없이 진행'); await tap(page.locator('button', { hasText: /쿠폰 없이 진행하기|장 적용하기/ }).first(), { after: 1000 }) }
    } else log('쓸 수 있는 쿠폰 없음')
    beat('methods')
    await tap(page.getByText('잔액 결제').first(), { after: 2000 })
    await tap(page.getByText('토스로 바로 결제').first(), { after: 1200 })
    // 토스 결제창이 뜨는 데까지만 보여 준다 (결제는 하지 않는다. 나레이션으로 설명)
    await tap(page.locator('button', { hasText: /토스로 결제하기/ }).first(), { point: once(), after: 0 })
    beat('toss'); await hold(4500)
    await page.screenshot({ path: 'clips/toss.png' }).catch(() => {})
  },

  // 13-1. 같은 주문서를 다시 열어 토스로 실제 결제 (결제창에서는 사람이 테스트 결제) → 결제 완료. ORDER=주문번호
  tosspay: async () => {
    await page.goto(`${F}/orders/${process.env.ORDER}/checkout`, { waitUntil: 'load' }); await hold(1500)
    const applied = await page.getByText(COUPON).first().isVisible().catch(() => false)
    if (!applied && (await page.locator('.coupon-field__btn').first().isVisible().catch(() => false))) {
      await tap(page.locator('.coupon-field__btn').first(), { after: 800 })
      await tap(page.getByText(COUPON).first(), { after: 500 })
      await tap(page.locator('button', { hasText: /장 적용하기/ }).first(), { after: 1200 })
    }
    log('쿠폰', applied ? '적용돼 있음' : '다시 적용')
    await tap(page.getByText('토스로 바로 결제').first(), { after: 800 })
    await tap(page.locator('button', { hasText: /토스로 결제하기/ }).first(), { after: 300 })
    beat('toss')
    await human('토스 결제창에서 테스트 결제를 끝내 주세요 (결제 완료 화면이 뜨면 이어서 갑니다)',
      () => page.waitForURL((u) => u.pathname.startsWith('/payments/'), { timeout: 0 }))
    beat('done'); await hold(3500)
    log('주소', page.url())
  },

  // (영상에서 뺌) 주문 내역
  orders: async () => {
    await page.goto(F + '/orders', { waitUntil: 'load' }); await hold(4000)
  },

  // 13. 마이: 주문내역·쿠폰함을 보고 건강 정보를 저장하는 곳 (누르지 않는다)
  mypage: async () => {
    await page.goto(F + '/my', { waitUntil: 'load' }); await hold(1200)
    // 누르지 않고 짚기만: 주문내역·쿠폰함 → 건강 정보
    beat('shop')
    await tap(page.getByText('주문내역').first(), { point: true, after: 1100 })
    await tap(page.getByText('쿠폰함').first(), { point: true, after: 1100 })
    await reveal(page.getByText('건강 정보').first(), 380); beat('health')
    await tap(page.getByText('알레르기').first(), { point: true, after: 900 })
    await tap(page.locator('[role=switch]', { hasText: '다이어트' }).first(), { point: true, after: 1800 })
  },
}

// 장면 5~9 는 한 창(한 영상)에서 이어서 찍는다. 영상 이름은 그 흐름의 첫 장면, 장면마다 시작 시각을 marks 에 남긴다
const FLOW = new Set(['tour', 'allergy', 'options', 'diet', 'ready', 'chat', 'pay'])
let clip = null
const save = async () => {
  if (!page) return
  const v = page.video(); await page.close()
  fs.renameSync(await v.path(), `clips/${clip}.webm`); log('saved', `clips/${clip}.webm`); page = null
}
for (const [name, fn] of Object.entries(scenes)) {
  if (only.length && !only.includes(name)) continue
  current = name; marks[name] = []
  if (!(FLOW.has(name) && page)) {
    await save()
    page = await context.newPage(); await page.bringToFront(); t0 = Date.now(); mx = 195; my = 600; clip = name
  }
  ;(marks[name] ||= []).push({ start: sec(), clip })
  log('>', name)
  try { await fn() } catch (e) {
    log('FAIL', name, page.url(), String(e).slice(0, 300))
    await page.screenshot({ path: `clips/fail-${name}.png` }).catch(() => {})
  }
}
await save()
fs.writeFileSync('clips/marks.json', JSON.stringify(marks, null, 2))
await context.close()
