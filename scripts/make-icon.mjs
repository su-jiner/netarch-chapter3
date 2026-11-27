/**
 * Rasterises build/icon.svg to a 512×512 PNG used by electron-builder.
 * Uses the locally installed Microsoft Edge through playwright-core so no
 * browser download is required.
 */
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = await readFile(path.join(root, 'build', 'icon.svg'), 'utf8')
const target = path.join(root, 'build', 'icon.png')

await mkdir(path.dirname(target), { recursive: true })

const channels = [process.env.PLAYWRIGHT_CHANNEL, 'msedge', 'chrome'].filter(Boolean)
let browser

for (const channel of channels) {
  try {
    browser = await chromium.launch({ channel, headless: true })
    break
  } catch {
    // Try the next locally installed browser.
  }
}

if (!browser) {
  throw new Error(
    'No local Chromium browser found. Install Microsoft Edge or set PLAYWRIGHT_CHANNEL.',
  )
}

try {
  const page = await browser.newPage({
    viewport: { width: 512, height: 512 },
    deviceScaleFactor: 1,
  })

  await page.setContent(
    `<!doctype html><html><head><style>html,body{margin:0;width:512px;height:512px;overflow:hidden;background:transparent}svg{display:block}</style></head><body>${source}</body></html>`,
    { waitUntil: 'load' },
  )

  await page.screenshot({ path: target, omitBackground: true })
} finally {
  await browser.close()
}

console.log(`Wrote ${target}`)
