import { useEffect, useId, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Flame,
  HeartPulse,
  MoonStar,
  Wind,
} from 'lucide-react'
import { BrandMark } from './Brand'

const RANGES = ['7D', '30D', '90D'] as const
type RangeKey = (typeof RANGES)[number]

const RANGE_SERIES: Record<RangeKey, { values: number[]; velocity: string; window: string }> = {
  '7D': {
    values: [0.64, 0.6, 0.62, 0.56, 0.58, 0.52, 0.5, 0.47, 0.49, 0.43, 0.41, 0.39],
    velocity: '−0.54',
    window: '20 Nov — 26 Nov',
  },
  '30D': {
    values: [0.78, 0.74, 0.76, 0.7, 0.67, 0.69, 0.62, 0.58, 0.6, 0.53, 0.49, 0.45, 0.42, 0.38],
    velocity: '−0.68',
    window: '28 Oct — 26 Nov',
  },
  '90D': {
    values: [0.94, 0.9, 0.92, 0.86, 0.82, 0.84, 0.78, 0.73, 0.75, 0.68, 0.63, 0.58, 0.52, 0.47, 0.44],
    velocity: '−0.74',
    window: '29 Aug — 26 Nov',
  },
}

const SYSTEMS = [
  { label: 'Recovery', value: 82 },
  { label: 'Cardio', value: 74 },
  { label: 'Metabolic', value: 69 },
]

const STATS = [
  { label: 'VO2 max', value: '48.2', unit: 'ml/kg', delta: '+3.1', down: false, icon: Wind },
  { label: 'HRV', value: '62', unit: 'ms', delta: '+8', down: false, icon: HeartPulse },
  { label: 'Sleep', value: '7h 48', unit: 'avg', delta: '+22m', down: false, icon: MoonStar },
  { label: 'hs-CRP', value: '0.42', unit: 'mg/L', delta: '−0.31', down: true, icon: Flame },
] as const

const RING_RADIUS = 84
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const RING_PROGRESS = 0.72

function buildChart(values: number[]) {
  const width = 100
  const height = 40
  const pad = 3
  const min = Math.min(...values)
  const max = Math.max(...values)
  const points = values.map((value, index) => ({
    x: pad + (index * (width - pad * 2)) / (values.length - 1),
    y: pad + (1 - (value - min) / (max - min || 1)) * (height - pad * 2),
  }))

  let line = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[index - 1] ?? points[index]
    const p1 = points[index]
    const p2 = points[index + 1]
    const p3 = points[index + 2] ?? points[index + 1]
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    line += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
  }

  const area = `${line} L ${width - pad} ${height - pad} L ${pad} ${height - pad} Z`
  const last = points[points.length - 1]

  return { line, area, last }
}

type DashboardPanelProps = {
  className?: string
}

export function DashboardPanel({ className }: DashboardPanelProps) {
  const reduce = useReducedMotion() ?? false
  const [range, setRange] = useState<RangeKey>('30D')
  const [mounted, setMounted] = useState(false)
  const [age, setAge] = useState(reduce ? 34.6 : 0)
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '')
  const ringId = `ring-${rawId}`
  const fillId = `chart-fill-${rawId}`

  const chart = useMemo(() => buildChart(RANGE_SERIES[range].values), [range])

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 420)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (reduce) {
      setAge(34.6)
      return
    }

    let raf = 0
    const delay = window.setTimeout(() => {
      const started = performance.now()
      const duration = 1600
      const step = (now: number) => {
        const progress = Math.min((now - started) / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 4)
        setAge(34.6 * eased)
        if (progress < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, 520)

    return () => {
      window.clearTimeout(delay)
      cancelAnimationFrame(raf)
    }
  }, [reduce])

  const ticks = Array.from({ length: 48 }, (_, index) => {
    const angle = (index / 48) * Math.PI * 2
    const major = index % 4 === 0
    const outer = 95
    const inner = major ? 88 : 91
    return {
      x1: 100 + Math.cos(angle) * inner,
      y1: 100 + Math.sin(angle) * inner,
      x2: 100 + Math.cos(angle) * outer,
      y2: 100 + Math.sin(angle) * outer,
      major,
    }
  })

  return (
    <div
      id="dashboard"
      className={`relative mx-auto w-full max-w-[560px] scroll-mt-28 lg:mx-0 lg:justify-self-end ${className ?? ''}`}
    >
      <div
        aria-hidden="true"
        className="absolute -inset-8 -z-10 rounded-[40px] bg-[radial-gradient(closest-side,rgba(174,136,111,0.24),rgba(118,74,58,0.08)_55%,transparent_78%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-16 top-8 -z-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(216,187,159,0.13),transparent_66%)] blur-2xl"
      />

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 26, scale: 0.986 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.95, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="panel-edge relative overflow-hidden rounded-[20px] border border-white/[0.105] bg-[linear-gradient(158deg,rgba(68,43,41,0.52)_0%,rgba(32,25,31,0.72)_44%,rgba(13,10,18,0.92)_100%)] backdrop-blur-xl"
        role="region"
        aria-label="Bio-Age dashboard preview"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#e7d2bb]/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(118,74,58,0.22),transparent_68%)] blur-2xl"
        />

        <div className="relative flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <BrandMark size={19} />
            <span className="truncate font-display text-[11.5px] tracking-[-0.01em] text-cream/90">
              Bio-Age <span className="text-faint">/</span> Dashboard
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden items-center gap-1.5 text-[8.5px] font-medium uppercase tracking-[0.18em] text-faint min-[430px]:flex">
              <span className="status-dot" aria-hidden="true" />
              Live
            </span>
            <div
              className="flex items-center rounded-lg border border-white/10 bg-black/25 p-0.5"
              role="group"
              aria-label="Select chart range"
            >
              {RANGES.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={range === item}
                  onClick={() => setRange(item)}
                  className={`rounded-[6px] px-2 py-1 text-[9px] font-medium tracking-wide transition-colors duration-200 ${
                    range === item
                      ? 'bg-[#3b2823] text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]'
                      : 'text-faint hover:text-cream'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-4 pb-4 pt-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[8.5px] font-medium uppercase tracking-[0.22em] text-muted">
                Biological age
              </p>
              <p className="mt-1 text-[9.5px] text-faint">Panel of 12 Nov 2026 · 08:42</p>
            </div>
            <span className="chip shrink-0">
              <ArrowDownRight className="h-3 w-3 text-shell" aria-hidden="true" />
              −6.4 yrs
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-4 min-[400px]:flex-nowrap sm:gap-5">
            <div className="relative mx-auto h-[144px] w-[144px] shrink-0 sm:mx-0 sm:h-[176px] sm:w-[176px]">
              <svg
                viewBox="0 0 200 200"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={ringId} x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0%" stopColor="#d8b99b" />
                    <stop offset="50%" stopColor="#f0dcc4" />
                    <stop offset="100%" stopColor="#d8b99b" />
                  </linearGradient>
                </defs>

                {ticks.map((tick, index) => (
                  <line
                    key={index}
                    x1={tick.x1}
                    y1={tick.y1}
                    x2={tick.x2}
                    y2={tick.y2}
                    stroke={
                      tick.major ? 'rgba(216,187,159,0.24)' : 'rgba(216,187,159,0.085)'
                    }
                    strokeWidth={tick.major ? 1.4 : 0.8}
                  />
                ))}

                <circle
                  cx="100"
                  cy="100"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="rgba(216,187,159,0.1)"
                  strokeWidth="2.6"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={RING_RADIUS}
                  fill="none"
                  stroke={`url(#${ringId})`}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={
                    mounted ? RING_CIRCUMFERENCE * (1 - RING_PROGRESS) : RING_CIRCUMFERENCE
                  }
                  style={{
                    transition: reduce
                      ? 'none'
                      : 'stroke-dashoffset 1.9s cubic-bezier(0.16,1,0.3,1) 0.35s',
                    filter: 'drop-shadow(0 0 9px rgba(216,187,159,0.3))',
                  }}
                />
                <circle
                  cx="100"
                  cy="100"
                  r="72"
                  fill="none"
                  stroke="rgba(216,187,159,0.05)"
                  strokeWidth="10"
                />
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="sr-only">
                  Biological age 34.6 years. Chronological age 41.0.
                </span>
                <span
                  aria-hidden="true"
                  className="font-display text-[34px] font-medium leading-none tracking-[-0.05em] text-cream sm:text-[42px]"
                >
                  {age.toFixed(1)}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-1.5 text-[8px] font-medium uppercase tracking-[0.26em] text-muted"
                >
                  years
                </span>
                <span aria-hidden="true" className="mt-1.5 text-[8px] text-faint">
                  chrono 41.0
                </span>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[8px] font-medium uppercase tracking-[0.18em] text-muted">
                  Systems
                </span>
                <span className="text-[8.5px] text-faint">score / 100</span>
              </div>

              {SYSTEMS.map((system, index) => (
                <div key={system.label}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[9.5px] text-muted">{system.label}</span>
                    <span className="font-display text-[10.5px] text-cream/85">{system.value}</span>
                  </div>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <motion.div
                      initial={reduce ? false : { width: 0 }}
                      animate={{ width: `${system.value}%` }}
                      transition={{
                        duration: reduce ? 0 : 1.1,
                        delay: reduce ? 0 : 0.7 + index * 0.12,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="h-full rounded-full bg-[linear-gradient(90deg,#5e3c31_0%,#ae886f_62%,#e5cbb1_100%)]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {STATS.map((stat) => {
              const DeltaIcon = stat.down ? ArrowDownRight : ArrowUpRight
              return (
                <div
                  key={stat.label}
                  className="group rounded-xl border border-white/[0.065] bg-white/[0.022] px-3 py-2 transition duration-300 hover:-translate-y-0.5 hover:border-white/[0.13] hover:bg-white/[0.045]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[8px] font-medium uppercase tracking-[0.14em] text-muted">
                      {stat.label}
                    </span>
                    <stat.icon className="h-3 w-3 text-sand/45 transition-colors group-hover:text-sand/70" />
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between gap-2">
                    <span className="flex items-baseline gap-1">
                      <span className="font-display text-[15px] leading-none text-cream">
                        {stat.value}
                      </span>
                      <span className="text-[8px] text-faint">{stat.unit}</span>
                    </span>
                    <span className="flex items-center gap-0.5 text-[8.5px] text-shell/80">
                      <DeltaIcon className="h-2.5 w-2.5" aria-hidden="true" />
                      {stat.delta}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-3 rounded-xl border border-white/[0.065] bg-white/[0.022] px-3 pb-2.5 pt-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[8px] font-medium uppercase tracking-[0.18em] text-muted">
                Aging velocity
              </span>
              <span className="font-display text-[11px] text-cream">
                {RANGE_SERIES[range].velocity}{' '}
                <span className="font-sans text-[8px] font-normal text-faint">yrs / decade</span>
              </span>
            </div>

            <div className="relative mt-1.5 h-[46px]">
              <svg
                viewBox="0 0 100 40"
                preserveAspectRatio="none"
                className="h-full w-full"
                role="img"
                aria-label={`Aging velocity trend, ${RANGE_SERIES[range].window}, improving`}
              >
                <defs>
                  <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ae886f" stopOpacity="0.26" />
                    <stop offset="100%" stopColor="#ae886f" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.g
                    key={range}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.3 }}
                  >
                    <path d={chart.area} fill={`url(#${fillId})`} />
                    <path
                      d={chart.line}
                      fill="none"
                      stroke="#e0c6ac"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </motion.g>
                </AnimatePresence>
              </svg>
              <span
                aria-hidden="true"
                className="absolute h-1.5 w-1.5 rounded-full bg-[#f1ddc7] shadow-[0_0_10px_2px_rgba(216,187,159,0.35)]"
                style={{
                  left: `${chart.last.x}%`,
                  top: `${(chart.last.y / 40) * 100}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              />
            </div>

            <div className="mt-1 flex justify-between text-[7.5px] uppercase tracking-[0.12em] text-faint">
              <span>{RANGE_SERIES[range].window.split(' — ')[0]}</span>
              <span>Today</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[8px] text-faint">
            <span>64 biomarkers · 8 sources</span>
            <span>Updated 12 min ago</span>
          </div>
        </div>
      </motion.div>

      <div className="absolute -top-12 right-3 z-10 hidden sm:block">
        <div className="animate-float">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.12] bg-[#151017]/80 py-2 pl-2 pr-3 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[linear-gradient(140deg,rgba(174,136,111,0.32),rgba(118,74,58,0.16))] text-shell ring-1 ring-inset ring-white/10">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-[7.5px] font-medium uppercase tracking-[0.18em] text-faint">
                Next check-in
              </span>
              <span className="mt-0.5 block text-[10.5px] text-cream/85">Thu, 09:00 · in 6 days</span>
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-2 text-[9px] uppercase tracking-[0.16em] text-faint">
        <span className="h-px w-8 bg-sand/30" aria-hidden="true" />
        Sample data · not a diagnosis
      </p>
    </div>
  )
}
