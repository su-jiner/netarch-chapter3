export interface DesktopPreviewInfo {
  localUrl: string
  lanUrl: string | null
  publicUrl: string | null
}

declare global {
  interface Window {
    bioAgeDesktop?: {
      isDesktop: true
      getPreviewInfo: () => Promise<DesktopPreviewInfo>
      openPreview: () => Promise<void>
      openExternal: (url: string) => Promise<boolean>
      copyPreviewLink: (scope: 'local' | 'lan' | 'public') => Promise<boolean>
    }
  }
}

export {}
