/**
 * Raw CDP QA for the Electron window. Playwright's connectOverCDP does not
 * support Electron's browser-context model, so this talks to the page target
 * directly and verifies the preload bridge, fonts, layout and preview server.
 *
 * Start the app first:
 *   node_modules\.bin\electron.cmd . --remote-debugging-port=9333
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import WebSocket from 'ws'

const OUT = path.resolve('.qa')
await mkdir(OUT, { recursive: true })
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const targets = await fetch('http://127.0.0.1:9333/json').then((response) => response.json())
const target = targets.find(
  (candidate) => candidate.type === 'page' && candidate.url.startsWith('http://127.0.0.1:'),
)
if (!target) throw new Error('Bio-Age page target not found')

const socket = new WebSocket(target.webSocketDebuggerUrl, {
  perMessageDeflate: false,
  maxPayload: 64 * 1024 * 1024,
})

await new Promise((resolve, reject) => {
  socket.once('open', resolve)
  socket.once('error', reject)
})

let sequence = 0
const pending = new Map()
const runtimeErrors = []

socket.on('message', (raw) => {
  let message
  try {
    message = JSON.parse(raw.toString())
  } catch {
    return
  }

  if (message.id) {
    const request = pending.get(message.id)
    if (!request) return
    pending.delete(message.id)
    if (message.error) request.reject(new Error(message.error.message))
    else request.resolve(message.result)
    return
  }

  if (message.method === 'Runtime.exceptionThrown') {
    runtimeErrors.push(message.params.exceptionDetails?.text || 'Runtime exception')
  }
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    runtimeErrors.push(
      message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '),
    )
  }
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
    runtimeErrors.push(message.params.entry.text)
  }
})

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++sequence
    const timer = setTimeout(() => {
      pending.delete(id)
      reject(new Error(`CDP timeout: ${method}`))
    }, 15000)
    pending.set(id, {
      resolve: (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      reject: (error) => {
        clearTimeout(timer)
        reject(error)
      },
    })
    socket.send(JSON.stringify({ id, method, params }))
  })
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true,
  })
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text)
  }
  return result.result.value
}

async function screenshot(name) {
  const result = await send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: false,
  })
  await writeFile(path.join(OUT, name), Buffer.from(result.data, 'base64'))
}

await send('Runtime.enable')
await send('Log.enable')
await send('Page.enable')
await evaluate('document.fonts.ready.then(() => true)')
await sleep(2200)

const info = await evaluate(`(async () => {
  const bridge = window.bioAgeDesktop
  const preview = bridge ? await bridge.getPreviewInfo() : null
  const copied = bridge ? await bridge.copyPreviewLink('local') : false
  const shareButton = document.querySelector('button[aria-label="Share Bio-Age preview links"]')
  const h1 = document.querySelector('h1')?.getBoundingClientRect()
  const panel = document.querySelector('#dashboard')?.getBoundingClientRect()
  const h1Style = h1 ? getComputedStyle(document.querySelector('h1')) : null
  const localCheck = preview ? await fetch(preview.localUrl).then((r) => ({ status: r.status, ok: r.ok })).catch((error) => ({ error: String(error) })) : null

  return {
    title: document.title,
    bridgePresent: Boolean(bridge),
    bridgeKeys: bridge ? Object.keys(bridge) : [],
    preview,
    copied,
    localPreviewFetch: localCheck,
    shareButtonVisible: shareButton ? shareButton.getBoundingClientRect().width > 0 : false,
    shareButtonLabel: shareButton?.textContent?.trim() || null,
    fonts: {
      interLoaded: document.fonts.check('16px Inter'),
      spaceGroteskLoaded: document.fonts.check('16px "Space Grotesk"'),
      fontCount: document.fonts.size,
      h1Family: h1Style?.fontFamily || null,
    },
    viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    heroHeight: document.querySelector('#hero')?.getBoundingClientRect().height,
    h1: h1 ? { top: Math.round(h1.top), left: Math.round(h1.left), width: Math.round(h1.width), height: Math.round(h1.height) } : null,
    panel: panel ? { top: Math.round(panel.top), left: Math.round(panel.left), width: Math.round(panel.width), height: Math.round(panel.height) } : null,
  }
})()`)

console.log(JSON.stringify(info, null, 2))
console.log('RUNTIME_ERRORS', runtimeErrors.length ? runtimeErrors.join('\n') : 'none')

await screenshot('desktop-hero.png')

const clicked = await evaluate(`(() => {
  const buttons = [...document.querySelectorAll('button')]
  const start = buttons.find((button) => button.textContent.includes('Start your assessment'))
  start?.click()
  return Boolean(start)
})()`)

await sleep(800)
const modalState = await evaluate(`({
  open: Boolean(document.querySelector('[role="dialog"]')),
  activeId: document.activeElement?.id || null,
})`)
console.log('MODAL', JSON.stringify(modalState))
console.log('CLICKED', clicked)
await screenshot('desktop-modal.png')

await evaluate(`(() => {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  return true
})()`)
await sleep(500)
const closed = await evaluate(`!document.querySelector('[role="dialog"]')`)
console.log('ESCAPE_CLOSED', closed)

// Open the share dialog and inspect the addresses/QR exposed by the native
// bridge. This runs after the intake dialog has closed so only one modal exists.
await evaluate(`(() => {
  document.querySelector('button[aria-label="Share Bio-Age preview links"]')?.click()
  return true
})()`)
await sleep(600)
const shareState = await evaluate(`(() => {
  const dialog = document.querySelector('[role="dialog"]')
  const panel = dialog?.getBoundingClientRect()
  const qr = dialog?.querySelector('svg[role="img"]')
  const entries = [...(dialog?.querySelectorAll('[role="group"] button') || [])]
  return {
    open: Boolean(dialog),
    title: dialog?.querySelector('h2')?.textContent?.trim() || null,
    entryCount: entries.length,
    entries: entries.map((entry) => entry.textContent?.replace(/\\s+/g, ' ').trim()),
    qr: qr ? { width: Math.round(qr.getBoundingClientRect().width), viewBox: qr.getAttribute('viewBox') } : null,
    qrTitle: qr?.querySelector('title')?.textContent || null,
    panel: panel ? { width: Math.round(panel.width), height: Math.round(panel.height) } : null,
  }
})()`)
console.log('SHARE_DIALOG', JSON.stringify(shareState))
await screenshot('desktop-share.png')

await evaluate(`(() => {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  return true
})()`)
await sleep(500)
console.log('SHARE_ESCAPE_CLOSED', await evaluate(`!document.querySelector('[role="dialog"]')`))

socket.close()
