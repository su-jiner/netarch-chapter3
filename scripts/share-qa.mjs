/**
 * Browser QA for the share/preview dialog: QR rendering, entry selection,
 * clipboard copy, viewport fit and focus restoration.
 *
 * The second 375 px pass installs a fake preload bridge so the three-address
 * desktop layout can be checked without launching Electron.
 */
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const OUT = path.resolve('.qa')
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({ executablePath: EDGE, headless: true })
const results = []

async function inspectShare(context, label) {
  const page = await context.newPage()
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))

  await page.goto('http://localhost:4173', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1000)

  const trigger = page.locator('button[aria-label="Share Bio-Age preview links"]')
  await trigger.click()
  await page.locator('[role="dialog"]').waitFor()
  await page.waitForTimeout(500)

  const state = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]')
    const panel = dialog?.getBoundingClientRect()
    const qr = dialog?.querySelector('svg[role="img"]')
    const entries = [...(dialog?.querySelectorAll('[role="group"] button') || [])]
    return {
      title: dialog?.querySelector('h2')?.textContent?.trim(),
      entryCount: entries.length,
      entries: entries.map((entry) => ({
        pressed: entry.getAttribute('aria-pressed'),
        text: entry.textContent?.replace(/\s+/g, ' ').trim(),
      })),
      qr: qr
        ? {
            width: Math.round(qr.getBoundingClientRect().width),
            height: Math.round(qr.getBoundingClientRect().height),
            viewBox: qr.getAttribute('viewBox'),
          }
        : null,
      qrLabel: dialog?.querySelector('svg[role="img"] title')?.textContent,
      panel: panel
        ? {
            top: Math.round(panel.top),
            left: Math.round(panel.left),
            width: Math.round(panel.width),
            height: Math.round(panel.height),
            scrollHeight: dialog?.scrollHeight,
            clientHeight: dialog?.clientHeight,
          }
        : null,
      viewport: { width: innerWidth, height: innerHeight },
      bodyOverflow: document.body.style.overflow,
      activeTag: document.activeElement?.tagName,
      horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }
  })

  let copied = null
  if (label === '1280') {
    await page.getByRole('button', { name: 'Copy link' }).click()
    await page.waitForTimeout(250)
    copied = await page.evaluate(async () => {
      const status = document.querySelector('[aria-live="polite"]')?.textContent?.trim()
      try {
        return { status, clipboard: await navigator.clipboard.readText() }
      } catch (error) {
        return { status, clipboardError: String(error) }
      }
    })
  }

  await page.screenshot({ path: path.join(OUT, `share-${label}.png`) })

  await page.keyboard.press('Escape')
  await page.waitForTimeout(450)
  const afterClose = await page.evaluate(() => ({
    dialogOpen: Boolean(document.querySelector('[role="dialog"]')),
    activeLabel: document.activeElement?.getAttribute('aria-label'),
    bodyOverflow: document.body.style.overflow,
  }))

  results.push({ label, state, copied, afterClose, errors })
  await context.close()
}

for (const size of [
  { label: '1280', width: 1280, height: 900 },
  { label: '375', width: 375, height: 812, mobile: true },
]) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: 1,
    isMobile: Boolean(size.mobile),
    hasTouch: Boolean(size.mobile),
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  await inspectShare(context, size.label)
}

// Desktop-like 375 px layout with all three addresses.
const desktopMobile = await browser.newContext({
  viewport: { width: 375, height: 812 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
  permissions: ['clipboard-read', 'clipboard-write'],
})
await desktopMobile.addInitScript(() => {
  window.bioAgeDesktop = {
    isDesktop: true,
    getPreviewInfo: async () => ({
      localUrl: 'http://127.0.0.1:4173',
      lanUrl: 'http://192.168.1.12:4173',
      publicUrl: 'https://bio-age-dashboard-a1b2c3.static.xyaax.com/',
    }),
    openPreview: async () => undefined,
    openExternal: async () => true,
    copyPreviewLink: async () => true,
  }
})
await inspectShare(desktopMobile, '375-desktop')

await browser.close()
console.log(JSON.stringify(results, null, 2))
