import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import axe from 'axe-core'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const BASE = 'http://127.0.0.1:4173'
const OUT = path.resolve('.qa/netarch')
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({ executablePath: EDGE, headless: true })
const errors = []
const results = []

async function makePage(locale, width, height) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    locale,
  })
  const page = await context.newPage()
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[${locale}/${width}] console: ${msg.text()}`)
  })
  page.on('pageerror', (err) => errors.push(`[${locale}/${width}] pageerror: ${err.message}`))
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1200)
  return { context, page }
}

async function scan(page, label) {
  await page.evaluate(axe.source)
  const report = await page.evaluate(async () => {
    // @ts-ignore injected by axe.source
    const result = await window.axe.run(document, { resultTypes: ['violations'] })
    return result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n) => ({ target: n.target.join(' '), html: n.html.slice(0, 120) })),
    }))
  })
  results.push(`axe ${label}: ${JSON.stringify(report)}`)
}

for (const width of [1280, 375]) {
  const height = width === 375 ? 812 : 900
  const { context, page } = await makePage(width === 375 ? 'zh-CN' : 'zh-CN', width, height)
  await page.screenshot({ path: path.join(OUT, `hero-${width}.png`) })
  await page.screenshot({ path: path.join(OUT, `full-${width}.png`), fullPage: true })

  const metrics = await page.evaluate(() => ({
    title: document.title,
    lang: document.documentElement.lang,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyHeight: document.body.scrollHeight,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    sections: [...document.querySelectorAll('main > section')].map((section) => section.id),
    nav: [...document.querySelectorAll('nav a')].map((a) => a.textContent?.trim()).filter(Boolean),
  }))
  results.push(`${width}: ${JSON.stringify(metrics)}`)

  // Section screenshots for visual review.
  for (const id of ['overview', 'layers', 'encapsulation', 'tcpip', 'check']) {
    const section = page.locator(`#${id}`)
    if (await section.count()) {
      await section.scrollIntoViewIfNeeded()
      await page.waitForTimeout(700)
      await section.screenshot({ path: path.join(OUT, `${id}-${width}.png`) })
    }
  }

  // OSI tab + animation interaction.
  await page.locator('#layers').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await page.locator('#layer-tab-network').click()
  await page.waitForTimeout(700)
  const networkSelected = await page.locator('#layer-tab-network').getAttribute('aria-selected')
  const panelHeading = await page.locator('#layer-panel h3').first().textContent()
  results.push(`${width}: network tab=${networkSelected}, detail=${panelHeading?.trim()}`)
  await page.locator('#layer-panel').screenshot({ path: path.join(OUT, `layer-network-${width}.png`) })

  // Encapsulation stepper.
  await page.locator('#encapsulation').scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  await page.getByRole('button', { name: /下一步|Next/ }).click()
  await page.waitForTimeout(500)
  const stage = await page.locator('#encapsulation').getByText(/阶段 2|Stage 2/).first().textContent().catch(() => '')
  results.push(`${width}: encapsulation next stage=${stage?.trim()}`)
  await page.locator('#encapsulation').screenshot({ path: path.join(OUT, `encap-step2-${width}.png`) })

  // Quiz: answer all five with option A, then verify result state.
  await page.locator('#check').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  const cards = page.locator('#check article')
  for (let card = 0; card < (await cards.count()); card += 1) {
    await cards.nth(card).locator('button').first().click()
    await page.waitForTimeout(220)
  }
  const quiz = await page.evaluate(() => {
    const summary = document.querySelector('#check [role="status"]')
    return {
      answered: document.querySelectorAll('#check article button[aria-pressed="true"]').length,
      summary: summary?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
    }
  })
  results.push(`${width}: quiz=${JSON.stringify(quiz)}`)
  await page.locator('#check').screenshot({ path: path.join(OUT, `check-complete-${width}.png`) })

  await scan(page, `${width}`)

  await context.close()
}

// English system locale and i18n switching.
{
  const { context, page } = await makePage('en-US', 1280, 900)
  const en = await page.evaluate(() => ({
    title: document.title,
    lang: document.documentElement.lang,
    h1: document.querySelector('h1')?.textContent?.trim(),
  }))
  results.push(`en-US: ${JSON.stringify(en)}`)

  await page.getByRole('button', { name: '中文' }).click()
  await page.waitForTimeout(400)
  const zh = await page.evaluate(() => ({
    title: document.title,
    lang: document.documentElement.lang,
    h1: document.querySelector('h1')?.textContent?.trim(),
  }))
  results.push(`manual zh: ${JSON.stringify(zh)}`)
  await page.screenshot({ path: path.join(OUT, 'hero-zh-manual.png') })

  // Share dialog.
  await page.getByRole('button', { name: /分享|Share/ }).first().click()
  await page.waitForTimeout(700)
  const dialog = page.locator('[role="dialog"]')
  results.push(`share dialog: ${await dialog.count()}, title=${(await dialog.locator('h2').textContent().catch(() => ''))?.trim()}`)
  const shareEntries = await dialog.locator('[role="group"] button').count()
  const shareIncludes = await dialog.getByText(/本章内容|In this chapter/).count()
  results.push(`share entries=${shareEntries}, includes=${shareIncludes}`)
  await page.screenshot({ path: path.join(OUT, 'share-dialog.png') })

  // Accessibility scan with the dialog open.
  await scan(page, 'en dialog')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)

  // Accessibility scan.
  await scan(page, 'en page')

  await context.close()
}

// Mobile menu check.
{
  const { context, page } = await makePage('zh-CN', 375, 812)
  await page.getByRole('button', { name: /打开菜单|Open menu/ }).click()
  await page.waitForTimeout(500)
  results.push(`mobile nav links: ${await page.locator('#mobile-nav a').count()}`)
  await page.screenshot({ path: path.join(OUT, 'mobile-menu.png') })
  await context.close()
}

await writeFile(path.join(OUT, 'results.txt'), `${results.join('\n')}\n\nERRORS\n${errors.join('\n') || 'none'}\n`, 'utf8')
console.log(results.join('\n'))
console.log('ERRORS', errors.length ? errors.join('\n') : 'none')
await browser.close()
