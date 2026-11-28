const { contextBridge, ipcRenderer } = require('electron')

// Minimal, explicit bridge. The renderer never gets Node or Electron access.
const desktopApi = Object.freeze({
  isDesktop: true,
  getPreviewInfo: () => ipcRenderer.invoke('preview:info'),
  openPreview: () => ipcRenderer.invoke('preview:open'),
  openExternal: (url) => ipcRenderer.invoke('external:open', url),
  copyPreviewLink: (scope) => ipcRenderer.invoke('preview:copy', scope),
})

try {
  contextBridge.exposeInMainWorld('netArchDesktop', desktopApi)
  // Keep the historical bridge name for builds that still reference it.
  contextBridge.exposeInMainWorld('bioAgeDesktop', desktopApi)
} catch (error) {
  // A preload failure should be visible in the app log rather than silently
  // disabling the preview controls.
  console.error('NetArch preload bridge failed:', error)
}
