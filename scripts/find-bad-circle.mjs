import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
})
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN' })
await context.addInitScript(() => {
  window.__badAttrs = []
  const original = Element.prototype.setAttribute
  Element.prototype.setAttribute = function (name, value) {
    if (String(name).toLowerCase() === 'cx' || String(name).toLowerCase() === 'cy') {
      if (String(value) === 'undefined') {
        window.__badAttrs.push({
          name,
          value: String(value),
          html: this.outerHTML?.slice(0, 300),
          stack: new Error().stack,
        })
      }
    }
    return original.call(this, name, value)
  }
})
const page = await context.newPage()
page.on('console', (msg) => {
  if (msg.type() === 'error') console.log('CONSOLE', msg.text(), msg.location())
})
await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' })
await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 400) {
    window.scrollTo(0, y)
    await new Promise((r) => setTimeout(r, 80))
  }
})
await page.waitForTimeout(500)
await page.locator('#layers').scrollIntoViewIfNeeded()
await page.waitForTimeout(400)
for (const id of ['physical', 'data-link', 'network', 'transport', 'session', 'presentation', 'application']) {
  const tab = page.locator(`#layer-tab-${id}`)
  if (await tab.count()) {
    await tab.click()
    await page.waitForTimeout(450)
  }
}
await page.waitForTimeout(500)
const bad = await page.evaluate(() => window.__badAttrs)
console.log('BAD', JSON.stringify(bad, null, 2))
await browser.close()
