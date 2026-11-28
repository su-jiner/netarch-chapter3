import WebSocket from 'ws'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = path.resolve('.qa/netarch')
await mkdir(OUT, { recursive: true })
const targets = await fetch('http://127.0.0.1:9222/json/list').then((response) => response.json())
const target = targets.find((item) => item.type === 'page')
if (!target) throw new Error('No Electron page target found')

const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((resolve, reject) => {
  ws.once('open', resolve)
  ws.once('error', reject)
})

let id = 0
const pending = new Map()
const consoleErrors = []
ws.on('message', (raw) => {
  const message = JSON.parse(raw.toString())
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id)
    pending.delete(message.id)
    if (message.error) reject(new Error(JSON.stringify(message.error)))
    else resolve(message.result)
  }
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '))
  }
  if (message.method === 'Runtime.exceptionThrown') {
    consoleErrors.push(message.params.exceptionDetails?.text ?? 'exception')
  }
})

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const messageId = ++id
    pending.set(messageId, { resolve, reject })
    ws.send(JSON.stringify({ id: messageId, method, params }))
  })
}

async function evaluate(expression, awaitPromise = false) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise })
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
  return result.result?.value
}

async function shot(file) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true })
  await writeFile(path.join(OUT, file), Buffer.from(result.data, 'base64'))
}

await send('Page.enable')
await send('Runtime.enable')
await evaluate('document.fonts.ready.then(() => true)', true)
await new Promise((resolve) => setTimeout(resolve, 900))

const bridge = await evaluate(`(() => {
  const b = window.bioAgeDesktop
  return { bridge: Boolean(b), api: b ? Object.keys(b) : [], preview: b?.getPreviewInfo ? 'present' : 'missing' }
})()`)
const preview = await evaluate(`window.bioAgeDesktop?.getPreviewInfo ? window.bioAgeDesktop.getPreviewInfo() : null`, true)
const metrics = await evaluate(`({
  title: document.title,
  lang: document.documentElement.lang,
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth,
  h1: document.querySelector('h1')?.textContent?.replace(/\\s+/g, ' ').trim(),
})`)
await shot('desktop-window.png')

const clicked = await evaluate(`(() => {
  const buttons = [...document.querySelectorAll('button')]
  const button = buttons.find((b) => /分享|Share/.test(b.getAttribute('aria-label') || b.textContent || ''))
  if (!button) return false
  button.click()
  return true
})()`)
await new Promise((resolve) => setTimeout(resolve, 800))
const dialog = await evaluate(`(() => {
  const root = document.querySelector('[role="dialog"]')
  if (!root) return null
  return {
    title: root.querySelector('h2')?.textContent?.trim(),
    entries: [...root.querySelectorAll('[role="group"] button')].map((b) => b.textContent?.replace(/\\s+/g, ' ').trim()),
  }
})()`)
await shot('desktop-share.png')

console.log(JSON.stringify({ bridge, preview, metrics, clicked, dialog, consoleErrors }, null, 2))
ws.close()
