import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDownRight, Play } from 'lucide-react'
import { TransitConsole } from './TransitConsole'
import { useLocale, ui } from '../i18n'

export function Hero() {
  const { t, lang } = useLocale()
  const reduce = useReducedMotion() ?? false

  return (
    <section id="hero" className="relative overflow-hidden pb-16 pt-[132px] sm:pt-[148px] lg:pb-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-[10%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(118,74,58,0.22),transparent_68%)] blur-[80px]" />
        <div className="absolute right-[4%] top-[18%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(174,136,111,0.13),transparent_66%)] blur-[90px]" />
        <div className="absolute bottom-0 left-1/2 h-px w-[70%] -translate-x-1/2 bg-gradient-to-r from-transparent via-sand/15 to-transparent" />
        <NetworkMap />
      </div>

      <div className="shell relative">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-10 xl:gap-16">
          <div className="min-w-0">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
              className="inline-flex items-center gap-2.5 rounded-lg border border-sand/15 bg-sand/[0.055] px-2.5 py-1.5"
            >
              <span className="grid h-5 min-w-5 place-items-center rounded bg-sand/15 px-1 font-mono text-[9px] font-semibold tracking-[0.08em] text-shell">
                03
              </span>
              <span className="text-[9px] font-medium uppercase tracking-[0.18em] text-shell/80">
                {t(ui.hero.eyebrow)}
              </span>
            </motion.div>

            <motion.h1
              initial={reduce ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className={`mt-6 whitespace-pre-line font-display text-[clamp(2.2rem,5.4vw,3.7rem)] font-medium leading-[1.02] text-cream ${
                lang === 'zh' ? 'tracking-[-0.045em]' : 'tracking-[-0.055em]'
              }`}
            >
              {t(ui.hero.title)}
            </motion.h1>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
              className="mt-6 max-w-[500px] text-[13px] leading-[1.8] text-muted sm:text-[13.5px]"
            >
              {t(ui.hero.lead)}
            </motion.p>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.38 }}
              className="mt-8 flex flex-wrap items-center gap-2.5"
            >
              <a
                href="#layers"
                className="group inline-flex h-11 items-center gap-2 rounded-xl bg-[linear-gradient(120deg,#e0c3a4_0%,#c19a7c_38%,#ae886f_66%,#8d5d47_100%)] px-5 text-[12px] font-semibold text-[#190f0b] shadow-[0_18px_40px_-20px_rgba(174,136,111,0.9)] transition duration-300 hover:-translate-y-px hover:brightness-105"
              >
                {t(ui.hero.primary)}
                <ArrowDownRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#encapsulation"
                className="group inline-flex h-11 items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 text-[12px] font-medium text-cream/75 transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.05] hover:text-cream"
              >
                <span className="grid h-5 w-5 place-items-center rounded-full border border-sand/20 bg-sand/[0.07]">
                  <Play className="h-2.5 w-2.5 fill-shell/70 text-shell/70" aria-hidden="true" />
                </span>
                {t(ui.hero.secondary)}
              </a>
            </motion.div>

            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.48 }}
              className="mt-9 flex flex-wrap gap-x-4 gap-y-2"
            >
              {ui.hero.meta.map((item) => (
                <span key={item.en} className="flex items-center gap-1.5 text-[9px] tracking-wide text-faint">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sand/60" />
                  {t(item)}
                </span>
              ))}
            </motion.div>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="mt-10 flex items-end gap-5 border-t border-white/[0.06] pt-5"
            >
              {['7', '4', '5'].map((number, index) => (
                <div key={number} className="flex items-baseline gap-2">
                  <span className="font-display text-[25px] font-medium leading-none tracking-[-0.04em] text-shell">
                    {number}
                  </span>
                  <span className="max-w-[72px] text-[8.5px] uppercase leading-[1.35] tracking-[0.1em] text-faint">
                    {t(ui.hero.stats[index])}
                  </span>
                  {index < 2 && <span aria-hidden="true" className="ml-2 h-6 w-px bg-white/[0.07]" />}
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 26, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
            className="min-w-0 lg:pl-2"
          >
            <TransitConsole />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function NetworkMap() {
  return (
    <svg
      className="absolute inset-0 h-full w-full opacity-[0.18]"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="node-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#93c9c2" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#93c9c2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g stroke="#ae886f" strokeOpacity="0.22" strokeWidth="0.7" fill="none">
        <path d="M120 190 L290 250 L410 180 L560 280 L740 220 L930 300 L1120 230 L1320 315" />
        <path d="M150 500 L320 430 L450 520 L610 450 L790 535 L980 460 L1160 545 L1330 470" />
        <path d="M220 690 L380 620 L540 700 L710 640 L880 725 L1050 660 L1250 735" />
        <path d="M290 250 L320 430 L380 620 M560 280 L610 450 L710 640 M930 300 L980 460 L1050 660" />
      </g>
      <g fill="#ae886f" fillOpacity="0.5">
        {[
          [120, 190],
          [290, 250],
          [410, 180],
          [560, 280],
          [740, 220],
          [930, 300],
          [1120, 230],
          [1320, 315],
          [150, 500],
          [320, 430],
          [450, 520],
          [610, 450],
          [790, 535],
          [980, 460],
          [1160, 545],
          [1330, 470],
          [220, 690],
          [380, 620],
          [540, 700],
          [710, 640],
          [880, 725],
          [1050, 660],
          [1250, 735],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.2" />
        ))}
      </g>
      <circle cx="610" cy="450" r="54" fill="url(#node-glow)" />
      <circle cx="610" cy="450" r="4" fill="#93c9c2" fillOpacity="0.65" />
    </svg>
  )
}
