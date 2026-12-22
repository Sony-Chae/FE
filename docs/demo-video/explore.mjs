import { open, dump } from './lib.mjs'
const routes = process.argv.slice(2)
const { browser, page } = await open({ auth: !process.env.NOAUTH })
for (const [i, r] of routes.entries()) {
  await page.goto('http://localhost:5173' + r, { waitUntil: 'networkidle' }).catch(() => {})
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `shots/x${process.env.TAG || ''}${i}.jpg`, quality: 60, type: 'jpeg', scale: 'css' })
  console.log('=== ' + r + ' -> ' + page.url() + '\n' + (await dump(page)))
}
await browser.close()
