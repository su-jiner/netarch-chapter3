import { chromium } from 'playwright-core'
import axe from 'axe-core'

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN' })
await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(800)

async function report(label) {
  await page.evaluate(axe.source)
  const a11y = await page.evaluate(async () => {
    // @ts-ignore
    const result = await window.axe.run(document, { resultTypes: ['violations'] })
    return result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n) => ({
        target: n.target.join(' '),
        html: n.html.slice(0, 220),
        summary: n.failureSummary?.slice(0, 240),
      })),
    }))
  })
  console.log(label, JSON.stringify(a11y, null, 2))
}

await report('PAGE')
await page.getByRole('button', { name: /分享|Share/ }).first().click()
await page.waitForTimeout(700)
await report('DIALOG')
await page.keyboard.press('Escape')
await page.waitForTimeout(300)
await page.locator('#check').scrollIntoViewIfNeeded()
await page.waitForTimeout(500)
const cards = page.locator('#check article')
for (let card = 0; card < (await cards.count()); card += 1) {
  await cards.nth(card).locator('button').first().click()
  await page.waitForTimeout(220)
}
await report('QUIZ')
await browser.close()
