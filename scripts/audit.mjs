import { chromium } from 'playwright-core'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const axePath = require.resolve('axe-core/axe.min.js')

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
})

for (const size of [
  { label: '1280', width: 1280, height: 900 },
  { label: '375', width: 375, height: 812 },
]) {
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } })
  await page.goto('http://localhost:4173', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(2500)
  await page.addScriptTag({ path: axePath })

  const results = await page.evaluate(async () => {
    const axe = window.axe
    return await axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
    })
  })

  console.log(`\n==== ${size.label} — ${results.violations.length} violations ====`)
  for (const violation of results.violations) {
    console.log(`\n[${violation.id}] ${violation.impact}: ${violation.help}`)
    for (const node of violation.nodes.slice(0, 8)) {
      console.log('  ·', node.target.join(' '))
      console.log('    ', node.any.map((check) => check.message).join(' | '))
    }
    if (violation.nodes.length > 8) console.log(`  … +${violation.nodes.length - 8} more`)
  }

  if (size.label === '1280') {
    await page.getByRole('button', { name: 'Start your assessment' }).click()
    await page.waitForTimeout(700)
    const dialogResults = await page.evaluate(async () => {
      const axe = window.axe
      return await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
      })
    })
    console.log(`\n==== modal — ${dialogResults.violations.length} violations ====`)
    for (const violation of dialogResults.violations) {
      console.log(`\n[${violation.id}] ${violation.impact}: ${violation.help}`)
      for (const node of violation.nodes.slice(0, 8)) {
        console.log('  ·', node.target.join(' '))
        console.log('    ', node.any.map((check) => check.message).join(' | '))
      }
    }

    await page.keyboard.press('Escape')
    await page.waitForTimeout(450)
    await page.getByRole('button', { name: 'Share Bio-Age preview links' }).click()
    await page.waitForTimeout(700)
    const shareResults = await page.evaluate(async () => {
      const axe = window.axe
      return await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
      })
    })
    console.log(`\n==== share dialog — ${shareResults.violations.length} violations ====`)
    for (const violation of shareResults.violations) {
      console.log(`\n[${violation.id}] ${violation.impact}: ${violation.help}`)
      for (const node of violation.nodes.slice(0, 8)) {
        console.log('  ·', node.target.join(' '))
        console.log('    ', node.any.map((check) => check.message).join(' | '))
      }
    }
  }

  await page.close()
}

await browser.close()
