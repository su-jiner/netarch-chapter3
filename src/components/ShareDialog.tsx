import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Copy, ExternalLink, Globe2, Monitor, Share2, Wifi, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { BrandMark } from './Brand'
import { useLocale, ui } from '../i18n'
import type { DesktopPreviewInfo } from '../types/desktop'

type ShareDialogProps = {
  open: boolean
  onClose: () => void
}

type ShareEntry = {
  id: 'public' | 'lan' | 'local'
  label: string
  hint: string
  url: string
  icon: typeof Globe2
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

function browserUrl() {
  const url = new URL(window.location.href)
  url.hash = ''
  return url.toString()
}

function isLocalHost() {
  return ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)
}

function buildEntries(
  info: DesktopPreviewInfo | null,
  t: (value: { zh: string; en: string }) => string,
  localHost: boolean,
): ShareEntry[] {
  if (!info) {
    return [
      {
        id: 'public',
        label: t(localHost ? ui.share.thisWindow : ui.share.public),
        hint: t(localHost ? ui.share.localPreview : ui.share.liveDeployment),
        url: browserUrl(),
        icon: Globe2,
      },
    ]
  }

  const entries: ShareEntry[] = []
  if (info.publicUrl) {
    entries.push({
      id: 'public',
      label: t(ui.share.public),
      hint: t(ui.share.publicHint),
      url: info.publicUrl,
      icon: Globe2,
    })
  }
  if (info.lanUrl) {
    entries.push({
      id: 'lan',
      label: t(ui.share.lan),
      hint: t(ui.share.lanHint),
      url: info.lanUrl,
      icon: Wifi,
    })
  }
  if (info.localUrl) {
    entries.push({
      id: 'local',
      label: t(ui.share.local),
      hint: t(ui.share.localHint),
      url: info.localUrl,
      icon: Monitor,
    })
  }

  if (entries.length === 0) {
    entries.push({
      id: 'local',
      label: t(ui.share.thisWindow),
      hint: t(ui.share.localPreview),
      url: browserUrl(),
      icon: Monitor,
    })
  }

  const seen = new Set<string>()
  return entries.filter((entry) => {
    const key = entry.url.replace(/\/$/, '')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Clipboard permissions can fail on plain-HTTP LAN origins; use the
    // legacy path below instead.
  }

  try {
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.top = '0'
    field.style.left = '-9999px'
    field.style.opacity = '0'
    document.body.appendChild(field)
    field.select()
    const copied = document.execCommand('copy')
    field.remove()
    return copied
  } catch {
    return false
  }
}

function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

export function ShareDialog({ open, onClose }: ShareDialogProps) {
  const { t } = useLocale()
  const reduce = useReducedMotion() ?? false
  const panelRef = useRef<HTMLDivElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const resetTimer = useRef<number | null>(null)
  const [info, setInfo] = useState<DesktopPreviewInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [selectedId, setSelectedId] = useState<ShareEntry['id'] | null>(null)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle')

  const isDesktop = Boolean(window.bioAgeDesktop)
  const entries = useMemo(() => (loading ? [] : buildEntries(info, t, isLocalHost())), [info, loading, t])
  const selected = entries.find((entry) => entry.id === selectedId) ?? entries[0] ?? null

  useEffect(() => {
    if (!entries.length) return
    if (!selectedId || !entries.some((entry) => entry.id === selectedId)) {
      setSelectedId(entries[0].id)
    }
  }, [entries, selectedId])

  useEffect(() => {
    if (!open) return

    let active = true
    const bridge = window.bioAgeDesktop
    setCopyState('idle')

    if (!bridge) {
      setInfo(null)
      setLoading(false)
      return
    }

    setLoading(true)
    bridge
      .getPreviewInfo()
      .then((next) => {
        if (!active) return
        setInfo(next)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setInfo(null)
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [open])

  useEffect(() => {
    if (!open) return

    previousFocus.current = document.activeElement as HTMLElement | null
    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 90)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key !== 'Tab' || !panelRef.current) return

      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus.current?.focus()
    }
  }, [open, onClose])

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
    },
    [],
  )

  const copyLink = async () => {
    if (!selected) return
    const copied = await copyText(selected.url)
    setCopyState(copied ? 'copied' : 'error')
    if (resetTimer.current) window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => setCopyState('idle'), 2200)
  }

  const openLink = () => {
    if (!selected) return
    const bridge = window.bioAgeDesktop
    if (bridge?.openExternal) {
      void bridge.openExternal(selected.url)
      return
    }
    window.open(selected.url, '_blank', 'noopener,noreferrer')
  }

  const missingPublic = isDesktop && !loading && !entries.some((entry) => entry.id === 'public')

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center px-4 py-6"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.25 }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#06040a]/80 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-title"
            aria-describedby="share-copy"
            aria-busy={loading}
            initial={reduce ? false : { opacity: 0, y: 18, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
            className="relative max-h-[calc(100vh-2rem)] w-full max-w-[560px] overflow-y-auto overflow-x-hidden overscroll-contain rounded-[20px] border border-white/[0.12] bg-[linear-gradient(160deg,rgba(68,43,41,0.5)_0%,rgba(32,25,31,0.82)_44%,rgba(13,10,18,0.96)_100%)] p-4 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] backdrop-blur-2xl focus:outline-none sm:p-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#e7d2bb]/40 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(174,136,111,0.2),transparent_68%)] blur-2xl"
            />

            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BrandMark size={20} />
                  <span className="text-[8.5px] font-medium uppercase tracking-[0.2em] text-faint">
                    {t(ui.share.eyebrow)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t(ui.share.closeAria)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-cream/60 transition-colors hover:border-white/[0.16] hover:text-cream"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <h2
                id="share-title"
                className="mt-6 font-display text-[28px] font-medium leading-[1.04] tracking-[-0.04em] text-cream sm:text-[30px]"
              >
                {t(ui.share.title)}
              </h2>
              <p id="share-copy" className="mt-2.5 max-w-[420px] text-[12.5px] leading-relaxed text-muted">
                {t(ui.share.lead)}
              </p>

              {loading ? (
                <div className="mt-6 grid gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
                  <div className="h-[216px] animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
                  <div className="space-y-2.5">
                    {[0, 1, 2].map((item) => (
                      <div
                        key={item}
                        className="h-[62px] animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.025]"
                      />
                    ))}
                  </div>
                </div>
              ) : selected ? (
                <>
                  <div className="mt-6 grid gap-3 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-4">
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-2">
                      <div className="relative rounded-xl border border-sand/15 bg-[#0a070e] px-3 py-2.5">
                        <span
                          aria-hidden="true"
                          className="absolute left-2 top-2 h-3 w-3 border-l border-t border-sand/40"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute right-2 top-2 h-3 w-3 border-r border-t border-sand/40"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute bottom-2 left-2 h-3 w-3 border-b border-l border-sand/40"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute bottom-2 right-2 h-3 w-3 border-b border-r border-sand/40"
                        />
                        <div>
                          <QRCodeSVG
                            value={selected.url}
                            size={160}
                            bgColor="#0a070e"
                            fgColor="#efdfca"
                            level="M"
                            marginSize={1}
                            title={`${t(ui.share.scan)} · ${selected.label}`}
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between border-t border-white/[0.06] pt-2">
                          <span className="text-[8px] uppercase tracking-[0.16em] text-faint">
                            {t(ui.share.scan)}
                          </span>
                          <span className="text-[8px] uppercase tracking-[0.12em] text-sand">
                            {selected.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div role="group" aria-label={t(ui.share.entriesAria)} className="space-y-1.5 sm:space-y-2">
                      {entries.map((entry) => {
                        const Icon = entry.icon
                        const active = entry.id === selected.id
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setSelectedId(entry.id)
                              setCopyState('idle')
                            }}
                            className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors sm:py-2.5 ${
                              active
                                ? 'border-sand/35 bg-sand/[0.07] shadow-[0_12px_28px_-22px_rgba(174,136,111,0.8)]'
                                : 'border-white/[0.06] bg-white/[0.02] hover:border-white/[0.14] hover:bg-white/[0.035]'
                            }`}
                          >
                            <span
                              className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${
                                active
                                  ? 'border-sand/25 bg-sand/[0.1] text-shell'
                                  : 'border-white/[0.08] bg-white/[0.03] text-sand/70'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-2">
                                <span className="text-[11.5px] font-semibold text-cream">
                                  {entry.label}
                                </span>
                                <span className="text-[8px] uppercase tracking-[0.12em] text-faint">
                                  {entry.hint}
                                </span>
                              </span>
                              <span className="mt-1 block truncate font-mono text-[9.5px] text-muted/80">
                                {displayUrl(entry.url)}
                              </span>
                            </span>
                            <span
                              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${
                                active
                                  ? 'border-sand/50 bg-sand/20 text-shell'
                                  : 'border-white/[0.08] text-transparent'
                              }`}
                            >
                              <Check className="h-2.5 w-2.5" aria-hidden="true" />
                            </span>
                          </button>
                        )
                      })}
                      </div>
                      <div className="mt-2 rounded-xl border border-white/[0.06] bg-white/[0.018] p-3">
                        <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-sand/75">
                          {t(ui.share.includes)}
                        </p>
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          {ui.share.chapterItems.map((item) => (
                            <span key={item.en} className="flex items-center gap-1.5 text-[8.5px] text-cream/60">
                              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-signal/60" />
                              {t(item)}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
                    <button
                      type="button"
                      onClick={copyLink}
                      className="group relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-xl text-[12px] font-semibold text-[#190f0b] shadow-[0_16px_34px_-18px_rgba(174,136,111,0.85)] transition duration-300 hover:brightness-105 active:scale-[0.995]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-[linear-gradient(118deg,#e0c3a4_0%,#c19a7c_38%,#ae886f_66%,#8d5d47_100%)]"
                      />
                      {copyState === 'copied' ? (
                        <Check className="relative h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="relative h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span className="relative">
                        {copyState === 'copied' ? t(ui.share.copied) : t(ui.share.copy)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={openLink}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 text-[12px] font-medium text-cream/80 transition-colors hover:border-white/[0.22] hover:bg-white/[0.06] hover:text-cream"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-sand/80" aria-hidden="true" />
                      {t(ui.share.open)}
                    </button>
                  </div>

                  <div className="mt-3 flex min-h-[16px] items-start justify-between gap-4">
                    <p className="max-w-[340px] text-[9.5px] leading-relaxed text-faint">
                      {t(ui.share.note)}
                    </p>
                    <p className="shrink-0 text-[9.5px] text-shell" aria-live="polite">
                      {copyState === 'copied'
                        ? t(ui.share.copiedStatus)
                        : copyState === 'error'
                          ? t(ui.share.copyError)
                          : ''}
                    </p>
                  </div>

                  {missingPublic ? (
                    <p className="mt-1 flex items-center gap-1.5 text-[9px] leading-relaxed text-faint">
                      <Share2 className="h-2.5 w-2.5 text-sand/50" aria-hidden="true" />
                      {t(ui.share.missingPublic)}
                    </p>
                  ) : null}
                </>
              ) : (
                <div className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 text-center">
                  <Share2 className="mx-auto h-5 w-5 text-sand/70" aria-hidden="true" />
                  <p className="mt-3 text-[12px] text-muted">{t(ui.share.emptyTitle)}</p>
                  <p className="mt-1 text-[10px] text-faint">{t(ui.share.emptyBody)}</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
