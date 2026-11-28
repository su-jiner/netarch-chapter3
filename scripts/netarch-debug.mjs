import { chromium } from 'playwright-core'
import path from 'node:path'
import axe from 'axe-core'

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 375, height: 812 }, locale: 'zh-CN' })
await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(500)
await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 500) {
    window.scrollTo(0, y)
    await new Promise((r) => setTimeout(r, 60))
  }
  window.scrollTo(0, 0)
})

const overflow = await page.evaluate(() => {
  const width = document.documentElement.clientWidth
  const nodes = [...document.querySelectorAll('*')]
    .map((el) => {
      const rect = el.getBoundingClientRect()
      return {
        tag: el.tagName.toLowerCase(),
        id: el.id,
        cls: (el.getAttribute('class') || '').slice(0, 90),
        text: (el.textContent || '').trim().slice(0, 40),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
      }
    })
    .filter((n) => n.right > width + 2 || n.left < -2)
    .sort((a, b) => b.right - a.right)
    .slice(0, 40)
  return { width, scrollWidth: document.documentElement.scrollWidth, nodes }
})
console.log(JSON.stringify(overflow, null, 2))

await page.evaluate(axe.source)
const a11y = await page.evaluate(async () => {
  // @ts-ignore
  const report = await window.axe.run(document, { resultTypes: ['violations'] })
  return report.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.map((n) => ({ target: n.target.join(' '), html: n.html.slice(0, 140), summary: n.failureSummary?.slice(0, 100) })),
  }))
})
console.log(JSON.stringify(a11y, null, 2))

await browser.close()
