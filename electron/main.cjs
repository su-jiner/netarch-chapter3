/* NetArch desktop shell.
 * Runs on Electron 22.3.27 — the last Electron line that supports Windows 7 SP1,
 * Windows 8 and Windows 8.1 (Chromium 108). Do not upgrade Electron without
 * accepting the loss of Windows 7 support.
 */
const {
  app,
  BrowserWindow,
  Menu,
  clipboard,
  dialog,
  ipcMain,
  nativeTheme,
  screen,
  shell,
} = require('electron')
const fs = require('node:fs')
const http = require('node:http')
const os = require('node:os')
const path = require('node:path')

const DIST_DIR = path.resolve(__dirname, '..', 'dist')
const INDEX_FILE = path.join(DIST_DIR, 'index.html')
const BIND_HOST = process.env.NETARCH_PREVIEW_HOST || process.env.BIOAGE_PREVIEW_HOST || '0.0.0.0'
const PREFERRED_PORT = 4173

app.setName('NetArch')

let mainWindow = null
let previewServer = null
let previewInfo = { localUrl: '', lanUrl: null, publicUrl: null }

function isChineseLocale() {
  const locale = (process.env.LC_ALL || process.env.LANG || app.getLocale() || '').toLowerCase()
  return locale.startsWith('zh')
}

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
}

function log(message) {
  try {
    const file = path.join(app.getPath('userData'), 'netarch.log')
    fs.appendFileSync(file, `[${new Date().toISOString()}] ${message}\n`)
  } catch {
    // Logging must never break the app.
  }
}

function getLanAddress() {
  if (BIND_HOST === '127.0.0.1' || BIND_HOST === 'localhost' || BIND_HOST === '::1') return null
  if (BIND_HOST === '::') return null
  if (BIND_HOST !== '0.0.0.0') return BIND_HOST

  const candidates = []
  for (const addresses of Object.values(os.networkInterfaces())) {
    for (const address of addresses || []) {
      if (address.family !== 'IPv4' || address.internal || address.address.startsWith('169.254.')) {
        continue
      }
      candidates.push(address.address)
    }
  }

  const score = (ip) => {
    if (ip.startsWith('192.168.')) return 3
    if (ip.startsWith('10.')) return 2
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return 1
    return 0
  }

  candidates.sort((a, b) => score(b) - score(a))
  return candidates[0] || null
}

function normalizeHttpUrl(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed || trimmed.startsWith('#')) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    return parsed.toString()
  } catch {
    return null
  }
}

function readUrlFile(file) {
  try {
    if (!fs.existsSync(file)) return null
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
    for (const line of lines) {
      const url = normalizeHttpUrl(line)
      if (url) return url
    }
  } catch (error) {
    log(`Could not read ${file}: ${error.message}`)
  }
  return null
}

/**
 * The deployed website address is deliberately outside the asar: it can be
 * baked into the build, overridden by an env var, or placed next to a portable
 * exe. Nothing is invented here — an empty config means "not deployed yet".
 */
function readPublicUrl() {
  const fromEnv = normalizeHttpUrl(process.env.NETARCH_PUBLIC_URL || process.env.BIOAGE_PUBLIC_URL)
  if (fromEnv) return fromEnv

  const portableDir = process.env.PORTABLE_EXECUTABLE_DIR
  if (portableDir) {
    const nextToPortable = readUrlFile(path.join(portableDir, 'public-url.txt'))
    if (nextToPortable) return nextToPortable
  }

  if (process.resourcesPath) {
    const bundled = readUrlFile(path.join(process.resourcesPath, 'public-url.txt'))
    if (bundled) return bundled
  }

  return readUrlFile(path.join(__dirname, '..', 'electron', 'public-url.txt'))
}

function allowedPreviewUrls() {
  return [previewInfo.localUrl, previewInfo.lanUrl, previewInfo.publicUrl]
    .filter(Boolean)
    .map((url) => normalizeHttpUrl(url))
    .filter(Boolean)
    .map((url) => url.replace(/\/$/, ''))
}

async function openExternalUrl(targetUrl) {
  const normalized = normalizeHttpUrl(targetUrl)
  if (!normalized) return false

  const allowed = allowedPreviewUrls()
  if (!allowed.includes(normalized.replace(/\/$/, ''))) {
    log(`Blocked external URL outside the preview allowlist: ${normalized}`)
    return false
  }

  try {
    await shell.openExternal(normalized)
    return true
  } catch (error) {
    log(`Could not open ${normalized}: ${error.message}`)
    return false
  }
}

function sendFile(request, response, filePath, statusCode = 200) {
  const extension = path.extname(filePath).toLowerCase()
  const headers = {
    ...SECURITY_HEADERS,
    'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
    'Cache-Control':
      extension === '.html'
        ? 'no-store'
        : 'public, max-age=31536000, immutable',
  }

  response.writeHead(statusCode, headers)
  if (request.method === 'HEAD') {
    response.end()
    return
  }

  const stream = fs.createReadStream(filePath)
  stream.on('error', (error) => {
    log(`Asset stream failed for ${filePath}: ${error.message}`)
    if (!response.headersSent) response.writeHead(500)
    response.end('Unable to read asset')
  })
  stream.pipe(response)
}

function handleRequest(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { ...SECURITY_HEADERS, Allow: 'GET, HEAD' })
    response.end('Method Not Allowed')
    return
  }

  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname)
  } catch {
    response.writeHead(400, SECURITY_HEADERS)
    response.end('Bad Request')
    return
  }

  if (pathname === '/') pathname = '/index.html'
  const target = path.resolve(DIST_DIR, `.${pathname}`)
  const rootPrefix = DIST_DIR + path.sep

  if (target !== DIST_DIR && !target.startsWith(rootPrefix)) {
    response.writeHead(403, SECURITY_HEADERS)
    response.end('Forbidden')
    return
  }

  fs.stat(target, (error, stats) => {
    if (!error && stats.isFile()) {
      sendFile(request, response, target)
      return
    }
    // Single-page app: unknown paths return the shell.
    sendFile(request, response, INDEX_FILE)
  })
}

function listen(port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(handleRequest)

    const onError = (error) => {
      server.removeListener('listening', onListening)
      if (error.code === 'EADDRINUSE' && port !== 0) {
        log(`Port ${port} is busy; falling back to an ephemeral port.`)
        listen(0).then(resolve, reject)
        return
      }
      reject(error)
    }

    const onListening = () => {
      server.removeListener('error', onError)
      server.on('error', (error) => log(`Preview server error: ${error.message}`))
      resolve(server)
    }

    server.once('error', onError)
    server.once('listening', onListening)
    server.listen(port, BIND_HOST)
  })
}

async function startPreviewServer() {
  previewServer = await listen(PREFERRED_PORT)
  const port = previewServer.address().port
  const lanAddress = getLanAddress()
  previewInfo = {
    localUrl: `http://127.0.0.1:${port}`,
    lanUrl: lanAddress ? `http://${lanAddress}:${port}` : null,
    publicUrl: readPublicUrl(),
  }
  log(
    `Preview server listening on ${BIND_HOST}:${port}; LAN URL: ${previewInfo.lanUrl || 'none'}; public URL: ${previewInfo.publicUrl || 'none'}`,
  )
}

async function openPreviewInBrowser() {
  const opened = await openExternalUrl(previewInfo.localUrl)
  if (opened) return

  log('Could not open the local preview in the default browser.')
  dialog.showErrorBox(
    'Could not open the browser',
    `Open this address manually:\n\n${previewInfo.localUrl}`,
  )
}

function copyPreviewLink(scope) {
  const url =
    scope === 'lan'
      ? previewInfo.lanUrl
      : scope === 'public'
        ? previewInfo.publicUrl
        : previewInfo.localUrl
  if (!url) return false
  clipboard.writeText(url)
  return true
}

async function showPreviewAddresses() {
  const zh = isChineseLocale()
  const actions = [
    { label: zh ? '复制本机链接' : 'Copy local link', run: () => copyPreviewLink('local') },
  ]
  if (previewInfo.lanUrl) {
    actions.push({ label: zh ? '复制局域网链接' : 'Copy LAN link', run: () => copyPreviewLink('lan') })
  }
  if (previewInfo.publicUrl) {
    actions.push({ label: zh ? '复制公网链接' : 'Copy public link', run: () => copyPreviewLink('public') })
    actions.push({
      label: zh ? '打开公网网站' : 'Open public website',
      run: () => openExternalUrl(previewInfo.publicUrl),
    })
  }
  actions.push({ label: zh ? '打开本机预览' : 'Open local preview', run: openPreviewInBrowser })

  const closeIndex = actions.length
  const detail = zh
    ? [
        `本机：      ${previewInfo.localUrl}`,
        `同一网络：  ${previewInfo.lanUrl || '不可用（仅绑定本机）'}`,
        `公网网站：  ${previewInfo.publicUrl || '此版本尚未配置'}`,
        '',
        '局域网地址可供同一 Wi-Fi 下的手机和其他电脑访问。',
        '如果 Windows 防火墙弹出提示，请在专用网络中允许 NetArch。',
        '',
        '桌面端使用 Chromium 108。若要在 Windows 7 上访问网页版，请使用',
        'Chrome 109、Edge 109 或 Firefox ESR 等仍支持该系统的浏览器。',
      ].join('\n')
    : [
        `This computer:  ${previewInfo.localUrl}`,
        `Same network:   ${previewInfo.lanUrl || 'Not available (bound to localhost)'}`,
        `Public website: ${previewInfo.publicUrl || 'Not configured in this build'}`,
        '',
        'The LAN address works for phones and other computers on the same Wi-Fi.',
        'If Windows Firewall asks, allow NetArch access on private networks.',
        '',
        'Desktop app runs Chromium 108. For the web preview on Windows 7, use a',
        'modern browser such as Chrome 109, Edge 109 or Firefox ESR.',
      ].join('\n')

  const result = await dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: zh ? 'NetArch 预览地址' : 'NetArch preview addresses',
    message: zh
      ? '同一份内容可在本机、局域网和公网访问。'
      : 'The same build is available locally, on your LAN and on the web.',
    detail,
    buttons: [...actions.map((action) => action.label), zh ? '关闭' : 'Close'],
    defaultId: closeIndex,
    cancelId: closeIndex,
    noLink: true,
  })

  if (result.response >= 0 && result.response < actions.length) {
    const selected = actions[result.response]
    if (!selected.run()) {
      dialog.showErrorBox(
        zh ? '没有可复制的内容' : 'Nothing to copy',
        zh ? '该预览地址当前不可用。' : 'That preview address is not available.',
      )
    }
  }
}

function buildApplicationMenu() {
  const zh = isChineseLocale()
  const labels = zh
    ? {
        file: '文件',
        exit: '退出 NetArch',
        preview: '预览',
        openWeb: '在浏览器中打开网页预览',
        openPublic: '打开公网网站',
        copyLocal: '复制本机预览链接',
        copyLan: '复制局域网预览链接',
        copyPublic: '复制公网链接',
        addresses: '显示预览地址…',
        view: '视图',
        reload: '重新加载',
        forceReload: '强制重新加载',
        devtools: '开发者工具',
        resetZoom: '实际大小',
        zoomIn: '放大',
        zoomOut: '缩小',
        fullscreen: '全屏',
        help: '帮助',
        about: '关于 NetArch',
      }
    : {
        file: 'File',
        exit: 'Exit NetArch',
        preview: 'Preview',
        openWeb: 'Open Web Preview in Browser',
        openPublic: 'Open Public Website',
        copyLocal: 'Copy Local Preview Link',
        copyLan: 'Copy LAN Preview Link',
        copyPublic: 'Copy Public Link',
        addresses: 'Show Preview Addresses…',
        view: 'View',
        reload: 'Reload',
        forceReload: 'Force Reload',
        devtools: 'Developer Tools',
        resetZoom: 'Actual Size',
        zoomIn: 'Zoom In',
        zoomOut: 'Zoom Out',
        fullscreen: 'Toggle Full Screen',
        help: 'Help',
        about: 'About NetArch',
      }

  const template = [
    {
      label: labels.file,
      submenu: [{ role: 'quit', label: labels.exit }],
    },
    {
      label: labels.preview,
      submenu: [
        {
          label: labels.openWeb,
          accelerator: 'CmdOrCtrl+Shift+P',
          click: openPreviewInBrowser,
        },
        {
          label: labels.openPublic,
          enabled: Boolean(previewInfo.publicUrl),
          click: () => openExternalUrl(previewInfo.publicUrl),
        },
        { type: 'separator' },
        {
          label: labels.copyLocal,
          click: () => copyPreviewLink('local'),
        },
        {
          label: labels.copyLan,
          enabled: Boolean(previewInfo.lanUrl),
          click: () => copyPreviewLink('lan'),
        },
        {
          label: labels.copyPublic,
          enabled: Boolean(previewInfo.publicUrl),
          click: () => copyPreviewLink('public'),
        },
        { type: 'separator' },
        {
          label: labels.addresses,
          click: showPreviewAddresses,
        },
      ],
    },
    {
      label: labels.view,
      submenu: [
        { role: 'reload', label: labels.reload },
        { role: 'forceReload', label: labels.forceReload },
        { role: 'toggleDevTools', label: labels.devtools },
        { type: 'separator' },
        { role: 'resetZoom', label: labels.resetZoom },
        { role: 'zoomIn', label: labels.zoomIn },
        { role: 'zoomOut', label: labels.zoomOut },
        { type: 'separator' },
        { role: 'togglefullscreen', label: labels.fullscreen },
      ],
    },
    {
      label: labels.help,
      submenu: [
        {
          label: labels.about,
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: zh ? '关于 NetArch' : 'About NetArch',
              message: zh ? 'NetArch — 第 3 章网络体系结构' : 'NetArch — Chapter 3 Network Architecture',
              detail: (zh
                ? [
                    `版本 ${app.getVersion()}`,
                    'Electron 22 / Chromium 108 桌面外壳',
                    '支持 Windows 7 SP1、8、8.1、10 和 11。',
                    '',
                    `本机预览：${previewInfo.localUrl}`,
                    previewInfo.lanUrl ? `局域网预览：${previewInfo.lanUrl}` : '',
                    previewInfo.publicUrl ? `公网网站：${previewInfo.publicUrl}` : '',
                    '',
                    'Windows 支持：7 SP1、8、8.1、10、11（x64 与 ia32）。',
                  ]
                : [
                    `Version ${app.getVersion()}`,
                    'Electron 22 / Chromium 108 desktop shell',
                    'Includes Windows 7 SP1, 8, 8.1, 10 and 11 support.',
                    '',
                    `Local preview: ${previewInfo.localUrl}`,
                    previewInfo.lanUrl ? `LAN preview: ${previewInfo.lanUrl}` : '',
                    previewInfo.publicUrl ? `Public website: ${previewInfo.publicUrl}` : '',
                    '',
                    'Windows support: 7 SP1, 8, 8.1, 10, 11 (x64 and ia32).',
                  ]
              )
                .filter(Boolean)
                .join('\n'),
              buttons: [zh ? '关闭' : 'Close'],
              noLink: true,
            })
          },
        },
      ],
    },
  ]

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

function createMainWindow() {
  const workArea = screen.getPrimaryDisplay().workAreaSize
  const width = Math.min(1440, Math.max(800, workArea.width))
  const height = Math.min(980, Math.max(560, workArea.height))

  mainWindow = new BrowserWindow({
    width,
    height,
    minWidth: 800,
    minHeight: 520,
    show: false,
    title: isChineseLocale() ? 'NetArch — 网络体系结构 · 第 3 章' : 'NetArch — Network Architecture · Chapter 3',
    backgroundColor: '#090711',
    autoHideMenuBar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      webSecurity: true,
      backgroundThrottling: true,
    },
  })

  mainWindow.once('ready-to-show', () => mainWindow.show())
  mainWindow.on('page-title-updated', (event) => event.preventDefault())
  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void openExternalUrl(url)
    return { action: 'deny' }
  })

  mainWindow.webContents.on('will-navigate', (event, url) => {
    let sameOrigin = false
    try {
      sameOrigin = Boolean(previewInfo.localUrl) && new URL(url).origin === new URL(previewInfo.localUrl).origin
    } catch {
      sameOrigin = false
    }

    if (!sameOrigin) {
      event.preventDefault()
      void openExternalUrl(url)
    }
  })

  mainWindow.webContents.session.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false)
  })

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (isMainFrame) log(`Failed to load ${validatedURL}: ${errorCode} ${errorDescription}`)
  })

  mainWindow.loadURL(previewInfo.localUrl)
}

ipcMain.handle('preview:info', () => previewInfo)
ipcMain.handle('preview:open', () => openPreviewInBrowser())
ipcMain.handle('preview:copy', (_event, scope) =>
  copyPreviewLink(['local', 'lan', 'public'].includes(scope) ? scope : 'local'),
)
ipcMain.handle('external:open', (_event, url) => openExternalUrl(url))

const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.setAppUserModelId('com.netarch.chapter3')
  nativeTheme.themeSource = 'dark'

  // Must be called before the app is ready. Useful on very old Windows 7 GPUs
  // that produce a black or flickering window with hardware compositing.
  if (process.env.NETARCH_DISABLE_GPU === '1' || process.env.BIOAGE_DISABLE_GPU === '1' || process.argv.includes('--disable-gpu')) {
    app.disableHardwareAcceleration()
  }

  app.on('second-instance', () => {
    if (!mainWindow) return
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
  })

  app.whenReady().then(async () => {
    if (!fs.existsSync(INDEX_FILE)) {
      const zh = isChineseLocale()
      dialog.showErrorBox(
        zh ? '缺少网页构建' : 'The web build is missing',
        zh
          ? '请先运行“npm run build”，再启动桌面端，或使用打包好的 NetArch 安装程序。'
          : 'Run "npm run build" before starting the desktop app, or use the packaged NetArch installer.',
      )
      app.quit()
      return
    }

    try {
      await startPreviewServer()
      buildApplicationMenu()
      createMainWindow()
    } catch (error) {
      const zh = isChineseLocale()
      log(`Startup failed: ${error.stack || error.message}`)
      dialog.showErrorBox(
        zh ? 'NetArch 无法启动' : 'NetArch could not start',
        zh
          ? `本地预览服务启动失败。\n\n${error.message}\n\n请查看应用数据目录中的 netarch.log。`
          : `The local preview server could not be started.\n\n${error.message}\n\nSee netarch.log in the app data folder.`,
      )
      app.quit()
    }
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && previewInfo.localUrl) {
      createMainWindow()
    }
  })

  app.on('before-quit', () => {
    if (previewServer) previewServer.close()
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
