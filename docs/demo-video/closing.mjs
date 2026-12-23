import { chromium } from 'playwright'
import fs from 'node:fs'
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true })
const img = (n) => 'data:image/png;base64,' + fs.readFileSync('../../src/assets/' + n).toString('base64')
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await p.setContent(`<style>
body{margin:0;height:100vh;background:#fbf4e6;overflow:hidden;font-family:'Apple SD Gothic Neo',sans-serif}
#s{position:absolute;left:0;top:210px;width:390px;height:420px}
#l{position:absolute;left:15px;top:134px;width:360px;animation:f .7s .1s both ease-out}
#c{position:absolute;left:121px;top:26px;width:176px;animation:d .9s .5s both cubic-bezier(.3,1.35,.5,1)}
#t{position:absolute;top:310px;width:390px;text-align:center;font-size:22px;font-weight:700;color:#2f3b26}
#t span{display:inline-block;white-space:pre;animation:u .5s both ease-out}
@keyframes f{from{opacity:0;transform:translateY(14px)}}
@keyframes d{from{transform:translateY(-460px) rotate(180deg)}to{transform:rotate(180deg)}}
@keyframes u{from{opacity:0;transform:translateY(12px);filter:blur(5px)}}
</style><div id=s><img id=l src="${img('chaesoni-logo-3d-v2.png')}"><img id=c src="${img('chaesoni-agent.png')}"><div id=t>${[...'말 한마디로, 건강까지 챙기는 장보기'].map((c, i) => `<span style="animation-delay:${1.0 + i * 0.045}s">${c}</span>`).join('')}</div></div>`)
await p.evaluate(async () => {
  await Promise.all([...document.images].map((i) => i.decode()))
  // 로고의 '소' 위 잎을 지운다. 그 자리에 캐릭터 잎이 내려앉는다
  const l = document.querySelector('#l'), c = document.createElement('canvas')
  c.width = l.naturalWidth; c.height = l.naturalHeight
  const g = c.getContext('2d'); g.drawImage(l, 0, 0)
  const k = c.width / 560
  g.globalCompositeOperation = 'destination-out'
  g.beginPath()
  for (const [x, y] of [[222, 10], [378, 10], [378, 107], [322, 107], [318, 98], [298, 95], [278, 98], [274, 107], [222, 107]]) g.lineTo(x * k, y * k)
  g.fill()
  l.src = c.toDataURL(); await l.decode()
})
for (let i = 0; i < 72; i++) {
  await p.evaluate((t) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t }), i * 1000 / 30)
  await p.screenshot({ path: `${out}/${String(i).padStart(3, '0')}.png` })
}
await b.close()
