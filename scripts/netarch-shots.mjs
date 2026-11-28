import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const OUT = path.resolve('.qa/netarch')
await mkdir(OUT, { recursive: true })
const browser = await chromium.launch({ executablePath: EDGE, headless: true })
const errors = []

for (const cfg of [
  { locale: 'zh-CN', width: 1280, height: 900, tag: 'zh' },
  { locale: 'zh-CN', width: 375, height: 812, tag: 'zh-mobile' },
  { locale: 'en-US', width: 1280, height: 900, tag: 'en' },
  { locale: 'en-US', width: 375, height: 812, tag: 'en-mobile' },
]) {
  const context = await browser.newContext({
    viewport: { width: cfg.width, height: cfg.height },
    locale: cfg.locale,
  })
  const page = await context.newPage()
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[${cfg.tag}] ${msg.text()}`)
  })
  page.on('pageerror', (err) => errors.push(`[${cfg.tag}] ${err.message}`))
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1000)

  await page.screenshot({ path: path.join(OUT, `hero-${cfg.tag}.png`) })

  for (const id of ['overview', 'layers', 'encapsulation', 'tcpip', 'check']) {
    await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: 'start' }))
    await page.waitForTimeout(600)
    await page.screenshot({ path: path.join(OUT, `view-${id}-${cfg.tag}.png`) })
  }

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  await context.close()
}

console.log('ERRORS', errors.length ? errors.join('\n') : 'none')
await browser.close()
