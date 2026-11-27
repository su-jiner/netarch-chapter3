import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const OUT = path.resolve('.qa')
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({ executablePath: EDGE, headless: true })
const errors = []

const sizes = [
  { label: '375', width: 375, height: 812, mobile: true },
  { label: '768', width: 768, height: 1024 },
  { label: '1024', width: 1024, height: 768 },
  { label: '1280', width: 1280, height: 900 },
  { label: '1536', width: 1536, height: 960 },
]

for (const size of sizes) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: 1,
    isMobile: Boolean(size.mobile),
    hasTouch: Boolean(size.mobile),
  })
  const page = await context.newPage()
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[${size.label}] console: ${msg.text()}`)
  })
  page.on('pageerror', (err) => errors.push(`[${size.label}] pageerror: ${err.message}`))

  await page.goto('http://localhost:4173', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(3200)
  await page.screenshot({ path: path.join(OUT, `hero-${size.label}.png`) })

  const metrics = await page.evaluate(() => {
    const h1 = document.querySelector('h1')?.getBoundingClientRect()
    const panel = document.querySelector('#dashboard')?.getBoundingClientRect()
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      bodyHeight: document.body.scrollHeight,
      heroHeight: document.querySelector('#hero')?.getBoundingClientRect().height,
      h1: h1 ? { top: Math.round(h1.top), left: Math.round(h1.left), width: Math.round(h1.width), height: Math.round(h1.height) } : null,
      panel: panel ? { top: Math.round(panel.top), left: Math.round(panel.left), width: Math.round(panel.width), height: Math.round(panel.height) } : null,
      horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }
  })
  console.log(size.label, JSON.stringify(metrics))

  if (size.label === '1280' || size.label === '375') {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(1400)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(900)
    await page.screenshot({ path: path.join(OUT, `full-${size.label}.png`), fullPage: true })

    await page.locator('#proof').scrollIntoViewIfNeeded()
    await page.waitForTimeout(1200)
    await page.locator('#proof').screenshot({ path: path.join(OUT, `proof-${size.label}.png`) })
  }

  if (size.label === '1280') {
    await page.locator('#dashboard').screenshot({ path: path.join(OUT, 'panel-1280.png') })
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(500)
    await page.getByRole('button', { name: 'Start your assessment' }).click()
    await page.waitForTimeout(900)
    await page.screenshot({ path: path.join(OUT, 'modal-1280.png') })

    await page.getByLabel('First name').fill('Alex')
    await page.getByLabel('Email').fill('alex@example.com')
    await page.getByRole('button', { name: 'Reserve my readout' }).click()
    await page.waitForTimeout(900)
    await page.screenshot({ path: path.join(OUT, 'modal-success-1280.png') })
  }

  await context.close()
}

console.log('ERRORS', errors.length ? errors.join('\n') : 'none')
await browser.close()
