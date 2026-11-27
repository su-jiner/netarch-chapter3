import { chromium } from 'playwright-core'
import path from 'node:path'

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
})

const results = []

// Desktop interactions
const desktop = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await desktop.goto('http://localhost:4173', { waitUntil: 'networkidle' })
await desktop.evaluate(() => document.fonts.ready)
await desktop.waitForTimeout(2500)

const chartPath = desktop.locator('#dashboard svg[role="img"] path').first()
const before = await chartPath.getAttribute('d')
await desktop.getByRole('button', { name: '7D' }).click()
await desktop.waitForTimeout(600)
const after = await chartPath.getAttribute('d')
results.push(`range switch changes path: ${before !== after}`)
results.push(
  `7D pressed: ${await desktop.getByRole('button', { name: '7D' }).getAttribute('aria-pressed')}`,
)

await desktop.getByRole('button', { name: 'Start your assessment' }).click()
await desktop.waitForTimeout(400)
results.push(
  `dialog focus: ${await desktop.evaluate(() => document.activeElement?.id || document.activeElement?.tagName)}`,
)
await desktop.keyboard.press('Escape')
await desktop.waitForTimeout(700)
results.push(
  `dialog closed: ${await desktop.locator('[role="dialog"]').count() === 0}`,
)
results.push(
  `focus restored: ${await desktop.evaluate(() =>
    document.activeElement?.textContent?.trim().slice(0, 30),
  )}`,
)

await desktop.evaluate(() => window.scrollTo(0, 500))
await desktop.waitForTimeout(600)
const headerStyle = await desktop.locator('header > div').first().evaluate((el) => {
  const style = getComputedStyle(el)
  return `${style.backgroundColor} | ${style.backdropFilter}`
})
results.push(`scrolled header: ${headerStyle}`)
await desktop.screenshot({ path: path.resolve('.qa/scrolled-header.png') })

// Mobile menu
const mobile = await browser.newPage({ viewport: { width: 375, height: 812 } })
await mobile.goto('http://localhost:4173', { waitUntil: 'networkidle' })
await mobile.evaluate(() => document.fonts.ready)
await mobile.waitForTimeout(2200)
await mobile.getByRole('button', { name: 'Open menu' }).click()
await mobile.waitForTimeout(500)
results.push(`mobile menu links: ${await mobile.locator('#mobile-nav a').count()}`)
await mobile.screenshot({ path: path.resolve('.qa/mobile-menu-375.png') })
await mobile.locator('#mobile-nav a', { hasText: 'Members' }).click()
await mobile.waitForTimeout(500)
results.push(`mobile menu closed: ${await mobile.locator('#mobile-nav').count() === 0}`)

console.log(results.join('\n'))

await browser.close()
