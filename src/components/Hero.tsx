import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  CirclePlay,
  Dna,
  FlaskConical,
  ShieldCheck,
  Star,
} from 'lucide-react'
import { DashboardPanel } from './DashboardPanel'

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

const MEMBERS = [
  { initials: 'NP', background: 'linear-gradient(145deg,#7a4f3e,#2a1d1c)' },
  { initials: 'JM', background: 'linear-gradient(145deg,#9a735c,#342321)' },
  { initials: 'AR', background: 'linear-gradient(145deg,#604034,#1d1518)' },
  { initials: 'TK', background: 'linear-gradient(145deg,#8a6350,#3a2723)' },
]

const FEATURES = [
  { icon: Dna, text: '64 biomarkers distilled into one biological age' },
  { icon: FlaskConical, text: 'At-home panel with a lab-grade assay' },
  { icon: ShieldCheck, text: 'Protocols reviewed by longevity physicians' },
]

type HeroProps = {
  onStart: () => void
}

export function Hero({ onStart }: HeroProps) {
  const reduce = useReducedMotion() ?? false

  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.75, delay: reduce ? 0 : delay, ease: EASE },
  })

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[96px] sm:pt-[104px]"
    >
      <Atmosphere />

      <div className="shell relative z-10 flex flex-1 flex-col justify-center py-8 sm:py-10">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 xl:gap-16">
          <div className="relative max-w-[36rem]">
            <motion.div {...enter(0.14)}>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.035] py-1 pl-1 pr-3 backdrop-blur-md">
                <span className="rounded-full border border-sand/25 bg-[#2b1d1a] px-2 py-[3px] text-[8px] font-semibold uppercase tracking-[0.16em] text-shell">
                  New
                </span>
                <span className="text-[10.5px] tracking-[0.01em] text-cream/65">
                  Bio-Age 2.0 — 64 biomarkers, one score
                </span>
                <ArrowRight className="h-3 w-3 text-sand/70" aria-hidden="true" />
              </div>
            </motion.div>

            <motion.h1
              id="hero-title"
              {...enter(0.22)}
              className="mt-6 font-display text-[clamp(2.4rem,7.2vw,4.25rem)] font-medium leading-[0.98] tracking-[-0.045em] text-cream lg:text-[clamp(2.75rem,4.8vw,4.25rem)]"
            >
              <span className="block">Your birthday isn’t</span>
              <span className="text-gradient block pb-1">your real age.</span>
            </motion.h1>

            <motion.p
              {...enter(0.3)}
              className="mt-6 max-w-[30rem] text-[15px] leading-[1.65] text-muted sm:text-[16.5px]"
            >
              Bio-Age reads 64 biomarkers to estimate how fast you’re actually aging — then turns
              the science into a daily protocol you can follow.
            </motion.p>

            <motion.ul
              id="method"
              {...enter(0.38)}
              className="mt-7 scroll-mt-28 space-y-2.5"
              aria-label="What Bio-Age measures and how"
            >
              {FEATURES.map((feature) => (
                <li key={feature.text} className="flex items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-white/[0.07] bg-white/[0.03]">
                    <feature.icon className="h-3 w-3 text-sand/75" aria-hidden="true" />
                  </span>
                  <span className="text-[12.5px] leading-snug text-cream/70">{feature.text}</span>
                </li>
              ))}
            </motion.ul>

            <motion.div {...enter(0.46)} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onStart}
                className="group relative inline-flex h-12 items-center justify-center gap-2.5 overflow-hidden rounded-xl px-5 text-[13px] font-semibold text-[#190f0b] shadow-[0_20px_45px_-20px_rgba(174,136,111,0.85)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_26px_50px_-18px_rgba(174,136,111,0.7)] active:translate-y-0 active:scale-[0.99]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(118deg,#e0c3a4_0%,#c19a7c_34%,#ae886f_62%,#8d5d47_100%)] transition duration-300 group-hover:brightness-105"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 top-0 h-px bg-white/45"
                />
                <span className="relative">Start your assessment</span>
                <span className="relative grid h-6 w-6 place-items-center rounded-full bg-[#1a0f0b]/10 transition-colors duration-300 group-hover:bg-[#1a0f0b]/15">
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>

              <a
                href="#dashboard"
                className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-xl border border-white/[0.12] bg-white/[0.035] px-5 text-[12.5px] font-medium text-cream/75 transition duration-300 hover:-translate-y-0.5 hover:border-white/[0.2] hover:bg-white/[0.055] hover:text-cream"
              >
                <CirclePlay
                  className="h-4 w-4 text-sand/80 transition-colors group-hover:text-shell"
                  aria-hidden="true"
                />
                See a live readout
              </a>
            </motion.div>

            <motion.p {...enter(0.52)} className="mt-4 text-[10.5px] text-faint">
              Free 7-day readout <span className="mx-1.5 text-sand/35">·</span> No wearable required
              <span className="mx-1.5 text-sand/35">·</span> Cancel anytime
            </motion.p>

            <motion.div {...enter(0.6)} className="mt-9 flex items-center gap-3.5">
              <div className="flex -space-x-2" aria-hidden="true">
                {MEMBERS.map((member) => (
                  <span
                    key={member.initials}
                    className="grid h-8 w-8 place-items-center rounded-full border border-ink/80 text-[9px] font-semibold text-shell ring-1 ring-white/10"
                    style={{ background: member.background }}
                  >
                    {member.initials}
                  </span>
                ))}
              </div>
              <span className="h-7 w-px bg-white/[0.08]" aria-hidden="true" />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="flex items-center gap-0.5" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className="h-[10px] w-[10px] fill-sand text-sand" />
                    ))}
                  </span>
                  <span className="text-[10px] text-cream/60">4.9 · 6,200 reviews</span>
                </div>
                <p className="mt-1 text-[10.5px] text-faint">
                  42,000 members tracking 1.4M biomarkers
                </p>
              </div>
            </motion.div>
          </div>

          <DashboardPanel className="lg:mt-4" />
        </div>
      </div>

      <div className="shell relative z-10">
        <PressStrip />
      </div>
    </section>
  )
}

function PressStrip() {
  const outlets = [
    { label: 'WIRED', className: 'text-[11px] font-semibold tracking-[0.18em]' },
    { label: 'Forbes', className: 'font-serif text-[16px] font-semibold italic tracking-tight' },
    { label: 'Fast Company', className: 'text-[12px] font-semibold tracking-[-0.02em]' },
    { label: 'NATURE', className: 'font-serif text-[13px] tracking-[0.08em]' },
    { label: 'The Verge', className: 'text-[12px] font-bold tracking-[-0.03em]' },
  ]

  return (
    <div
      className="flex flex-col gap-5 border-t border-white/[0.07] py-5 md:flex-row md:items-center md:justify-between"
      role="group"
      aria-label="Press coverage"
    >
      <span className="shrink-0 text-[9px] font-medium uppercase tracking-[0.24em] text-faint">
        As covered by
      </span>

      <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
        {outlets.map((outlet) => (
          <span
            key={outlet.label}
            className={`text-cream/50 transition-colors duration-300 hover:text-cream/75 ${outlet.className}`}
          >
            {outlet.label}
          </span>
        ))}
      </div>

      <div className="hidden items-center gap-3 lg:flex" aria-hidden="true">
        <span className="text-[9px] uppercase tracking-[0.22em] text-faint">Scroll</span>
        <span className="relative block h-7 w-px overflow-hidden bg-white/[0.09]">
          <span className="scroll-line absolute inset-0 bg-shell/60" />
        </span>
      </div>
    </div>
  )
}

function Atmosphere() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-ink" />

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1200px 780px at 79% 30%, rgba(118,74,58,0.36) 0%, rgba(68,43,41,0.16) 40%, transparent 70%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(760px 620px at 2% 0%, rgba(68,43,41,0.3) 0%, transparent 58%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(720px 580px at 16% 48%, rgba(68,43,41,0.26) 0%, transparent 66%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(9,7,17,0.6) 0%, rgba(9,7,17,0.12) 24%, rgba(9,7,17,0) 60%, #090711 100%)',
        }}
      />

      <div
        className="mask-radial-grid absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(174,136,111,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(174,136,111,0.055) 1px, transparent 1px)',
          backgroundSize: '76px 76px',
        }}
      />

      <div className="halo absolute -right-[15%] top-[2%] h-[820px] w-[820px] opacity-80">
        <svg
          viewBox="0 0 800 800"
          className="h-full w-full animate-spin-slower"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="400" cy="400" r="382" stroke="rgba(216,187,159,0.055)" strokeWidth="1" />
          <circle
            cx="400"
            cy="400"
            r="322"
            stroke="rgba(174,136,111,0.1)"
            strokeWidth="1"
            strokeDasharray="2 10"
          />
          <circle
            cx="400"
            cy="400"
            r="266"
            stroke="rgba(216,187,159,0.16)"
            strokeWidth="1.4"
            strokeDasharray="150 690"
            strokeLinecap="round"
          />
          <circle cx="400" cy="400" r="204" stroke="rgba(174,136,111,0.07)" strokeWidth="1" />
        </svg>
      </div>

      <div className="absolute right-[2%] top-[46%] h-[420px] w-[420px] animate-drift rounded-full bg-[radial-gradient(circle,rgba(216,187,159,0.10),transparent_64%)] blur-3xl" />
      <div className="absolute -left-24 bottom-[8%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(68,43,41,0.4),transparent_68%)] blur-3xl" />

      <div className="grain absolute inset-0 opacity-[0.045] mix-blend-soft-light" />
    </div>
  )
}
