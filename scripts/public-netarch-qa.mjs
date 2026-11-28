import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const URL = 'https://su-jiner.github.io/netarch-chapter3/'
const OUT = path.resolve('.qa/netarch')
await mkdir(OUT, { recursive: true })
const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
})
const errors = []
for (const width of [1280, 375]) {
  const page = await browser.newPage({
    viewport: { width, height: width === 375 ? 812 : 900 },
    locale: 'zh-CN',
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[${width}] ${msg.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`[${width}] ${error.message}`))
  const response = await page.goto(URL, { waitUntil: 'networkidle', timeout: 45000 })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(800)
  const metrics = await page.evaluate(() => ({
    statusTitle: document.title,
    lang: document.documentElement.lang,
    h1: document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim(),
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    sections: [...document.querySelectorAll('main > section')].map((section) => section.id),
  }))
  await page.screenshot({ path: path.join(OUT, `public-${width}.png`), fullPage: false })
  if (width === 1280) {
    await page.getByRole('button', { name: /分享|Share/ }).first().click()
    await page.waitForTimeout(600)
    const dialog = await page.evaluate(() => {
      const root = document.querySelector('[role="dialog"]')
      return {
        title: root?.querySelector('h2')?.textContent?.trim(),
        entries: [...(root?.querySelectorAll('[role="group"] button') ?? [])].map((button) =>
          button.textContent?.replace(/\s+/g, ' ').trim(),
        ),
      }
    })
    await page.screenshot({ path: path.join(OUT, 'public-share-1280.png') })
    console.log(JSON.stringify({ httpStatus: response?.status(), metrics, dialog, errors }, null, 2))
  } else {
    console.log(JSON.stringify({ httpStatus: response?.status(), metrics, errors }, null, 2))
  }
  await page.close()
}
await browser.close()
