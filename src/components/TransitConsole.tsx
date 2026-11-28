import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { osiLayers, type Bi, type LayerId } from '../data/chapter3'
import { useLocale, ui } from '../i18n'

const HEADERS: Record<LayerId, Bi> = {
  application: { zh: '应用数据 / HTTP 请求', en: 'Application data / HTTP request' },
  presentation: { zh: '编码 / 加密 / 压缩', en: 'Encoding / encryption / compression' },
  session: { zh: '会话标识 / 检查点', en: 'Session ID / checkpoint' },
  transport: { zh: 'TCP/UDP 首部 + 端口', en: 'TCP/UDP header + ports' },
  network: { zh: 'IP 首部 + 目的 IP', en: 'IP header + destination IP' },
  datalink: { zh: 'MAC 首部 + FCS 尾部', en: 'MAC header + FCS trailer' },
  physical: { zh: '编码为 0 / 1 信号', en: 'Encoded as 0 / 1 signals' },
}

const PDU_CHAIN: Bi[] = [
  { zh: '数据', en: 'Data' },
  { zh: '报文段', en: 'Segment' },
  { zh: '分组', en: 'Packet' },
  { zh: '帧', en: 'Frame' },
  { zh: '比特', en: 'Bits' },
]

export function TransitConsole() {
  const { t } = useLocale()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-8% 0px -12% 0px' })
  const reduce = useReducedMotion() ?? false
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (reduce) setPlaying(false)
  }, [reduce])

  useEffect(() => {
    if (!playing || !inView) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % osiLayers.length)
    }, 1800)
    return () => window.clearInterval(timer)
  }, [inView, playing])

  const layer = osiLayers[index]
  const header = HEADERS[layer.id]

  const inspect = (next: number) => {
    setIndex(next)
    setPlaying(false)
  }

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-[20px] border border-white/[0.12] bg-[linear-gradient(155deg,rgba(68,43,41,0.38)_0%,rgba(24,19,24,0.82)_46%,rgba(9,7,17,0.96)_100%)] p-4 shadow-[0_40px_110px_-40px_rgba(0,0,0,0.95),0_0_90px_-40px_rgba(174,136,111,0.5)] sm:p-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#e7d2bb]/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(174,136,111,0.22),transparent_68%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(147,201,194,0.1),transparent_70%)] blur-2xl"
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="status-dot" />
              <span className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-sand">
                {t(ui.hero.console.live)}
              </span>
            </div>
            <p className="mt-2 font-display text-[15px] font-medium tracking-[-0.03em] text-cream">
              {t(ui.hero.console.title)}
            </p>
            <p className="mt-0.5 text-[9.5px] leading-relaxed text-faint">
              {t(ui.hero.console.hint)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? t(ui.hero.console.play) : t(ui.hero.console.pause)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/[0.1] bg-white/[0.035] text-cream/60 transition-colors hover:border-white/20 hover:text-cream"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_156px]">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute bottom-3 left-[13px] top-3 w-px bg-gradient-to-b from-sand/25 via-white/10 to-signal/25"
            />
            <div className="space-y-1">
              {osiLayers.map((item, itemIndex) => {
                const active = itemIndex === index
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => inspect(itemIndex)}
                    aria-pressed={active}
                    className={`group relative flex w-full items-center gap-3 rounded-lg py-1.5 pl-6 pr-2 text-left transition-colors duration-300 ${
                      active ? 'bg-sand/[0.075]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-packet"
                        className="absolute left-[9px] top-1/2 z-10 h-[9px] w-[9px] -translate-y-1/2 rounded-full border border-signal/70 bg-[#0d1516] shadow-[0_0_0_4px_rgba(147,201,194,0.1),0_0_18px_rgba(147,201,194,0.35)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      >
                        <span className="absolute inset-[2px] rounded-full bg-signal/80" />
                      </motion.span>
                    )}
                    {!active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[10px] top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full border border-white/15 bg-white/[0.04] transition-colors group-hover:border-sand/40"
                      />
                    )}
                    <span
                      className={`w-7 shrink-0 font-mono text-[9px] tabular-nums ${
                        active ? 'text-signal' : 'text-faint/70'
                      }`}
                    >
                      L{item.number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-[11.5px] font-medium ${
                          active ? 'text-cream' : 'text-cream/60'
                        }`}
                      >
                        {t(item.name)}
                      </span>
                      <span className="mt-0.5 block truncate text-[8px] uppercase tracking-[0.08em] text-faint/60">
                        {t(item.pdu)}
                      </span>
                    </span>
                    {active && (
                      <span className="hidden shrink-0 rounded border border-signal/20 bg-signal/[0.06] px-1.5 py-0.5 text-[7.5px] font-semibold uppercase tracking-[0.12em] text-signal/80 sm:block">
                        {t(ui.hero.console.current)}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="relative rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
            <span className="text-[8px] uppercase tracking-[0.18em] text-faint">
              {t(ui.hero.console.current)}
            </span>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-[10px] text-signal">L{layer.number}</span>
              <p className="font-display text-[15px] font-medium tracking-[-0.03em] text-cream">
                {t(layer.short)}
              </p>
            </div>
            <p className="mt-2 line-clamp-3 text-[9.5px] leading-relaxed text-muted/75">
              {t(layer.summary)}
            </p>
            <div className="mt-3 border-t border-white/[0.06] pt-2">
              <span className="text-[7.5px] uppercase tracking-[0.16em] text-faint">
                {t(ui.hero.console.pdu)}
              </span>
              <p className="mt-1 text-[9.5px] leading-snug text-shell/85">{t(layer.pdu)}</p>
            </div>
            <div className="mt-2">
              <span className="text-[7.5px] uppercase tracking-[0.16em] text-faint">
                {t(ui.hero.console.header)}
              </span>
              <p className="mt-1 text-[9.5px] leading-snug text-cream/65">{t(header)}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
            {PDU_CHAIN.map((pdu, pduIndex) => (
              <span key={pduIndex} className="flex items-center gap-1.5">
                <span
                  className={`text-[8px] uppercase tracking-[0.1em] ${
                    pduIndex <= index ? 'text-shell/75' : 'text-faint/50'
                  }`}
                >
                  {t(pdu)}
                </span>
                {pduIndex < PDU_CHAIN.length - 1 && (
                  <span aria-hidden="true" className="text-[8px] text-faint/35">
                    →
                  </span>
                )}
              </span>
            ))}
          </div>
          <span className="hidden shrink-0 text-[8px] uppercase tracking-[0.12em] text-faint/60 sm:block">
            {t(ui.hero.console.sender)}
          </span>
        </div>
      </div>
    </div>
  )
}
