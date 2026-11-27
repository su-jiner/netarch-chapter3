import { motion, useReducedMotion } from 'framer-motion'
import { BadgeCheck, Star } from 'lucide-react'
import { Brand, BrandMark } from './Brand'

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

const STATS = [
  { value: '42,000', label: 'Members tracking their biological age' },
  { value: '1.4M', label: 'Biomarkers processed every quarter' },
  { value: '−4.8 yrs', label: 'Median bio-age delta at twelve months' },
  { value: '94%', label: 'Still following protocol at month six' },
]

export function SocialProof() {
  const reduce = useReducedMotion() ?? false

  const reveal = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-80px' },
    transition: { duration: reduce ? 0 : 0.7, delay: reduce ? 0 : delay, ease: EASE },
  })

  return (
    <section
      id="proof"
      aria-labelledby="proof-title"
      className="relative scroll-mt-24 overflow-hidden border-t border-white/[0.06] bg-[#0a0810]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(900px 500px at 88% 0%, rgba(118,74,58,0.16) 0%, transparent 62%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(68,43,41,0.26),transparent_68%)] blur-3xl"
      />

      <div className="shell relative py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16">
          <div>
            <motion.p
              {...reveal(0.05)}
              className="text-[9px] font-medium uppercase tracking-[0.24em] text-sand"
            >
              The cohort
            </motion.p>

            <motion.h2
              id="proof-title"
              {...reveal(0.12)}
              className="mt-4 max-w-[34rem] font-display text-[clamp(1.75rem,3.4vw,2.6rem)] font-medium leading-[1.05] tracking-[-0.035em] text-cream"
            >
              Evidence, not adjectives.
            </motion.h2>

            <motion.p
              {...reveal(0.18)}
              className="mt-4 max-w-[28rem] text-[13.5px] leading-relaxed text-muted"
            >
              A quiet look at what happens when people stop guessing. Anonymised results from
              members who have kept the dashboard in their lives for twelve months.
            </motion.p>

            <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8 sm:gap-x-12">
              {STATS.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  {...reveal(0.24 + index * 0.07)}
                  className="border-t border-white/[0.08] pt-4"
                >
                  <p className="font-display text-[26px] font-medium leading-none tracking-[-0.04em] text-cream sm:text-[32px]">
                    {stat.value}
                  </p>
                  <p className="mt-2 max-w-[12rem] text-[10px] leading-relaxed text-faint">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.p {...reveal(0.5)} className="mt-8 text-[9px] leading-relaxed text-faint">
              Anonymised cohort · Jan–Oct 2026 · n = 38,412 · Wellness data, not diagnosis.
            </motion.p>
          </div>

          <motion.figure
            {...reveal(0.2)}
            className="relative self-start overflow-hidden rounded-[20px] border border-white/[0.09] bg-[linear-gradient(155deg,rgba(68,43,41,0.38)_0%,rgba(32,25,31,0.55)_48%,rgba(13,10,18,0.7)_100%)] p-6 backdrop-blur-xl sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#e7d2bb]/30 to-transparent"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-2 font-display text-[64px] leading-none text-sand/[0.09]"
            >
              ”
            </span>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[8.5px] font-medium uppercase tracking-[0.2em] text-faint">
                Member note · 12 months
              </span>
              <span
                role="img"
                aria-label="Rated five out of five"
                className="flex items-center gap-0.5"
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-3 w-3 fill-sand text-sand" aria-hidden="true" />
                ))}
              </span>
            </div>

            <blockquote className="mt-6">
              <p className="font-display text-[17px] font-normal leading-[1.55] tracking-[-0.015em] text-cream/90 sm:text-[19px]">
                “I came for the number. I stayed for the protocol. Twelve months later my sleep, my
                lifts, and my afternoon energy all moved — in the same direction.”
              </p>
            </blockquote>

            <figcaption className="mt-7 flex items-center gap-3 border-t border-white/[0.07] pt-5">
              <span
                aria-hidden="true"
                className="grid h-9 w-9 place-items-center rounded-full text-[10px] font-semibold text-shell ring-1 ring-white/10"
                style={{ background: 'linear-gradient(145deg,#8a6350,#2a1d1c)' }}
              >
                NP
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-cream/85">
                  Naomi Park
                  <BadgeCheck className="h-3 w-3 text-sand/80" aria-hidden="true" />
                </span>
                <span className="mt-0.5 block text-[9.5px] text-faint">
                  Member since 2024 · Bio-age −7.1 yrs
                </span>
              </span>
            </figcaption>

            <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
              <BrandMark size={20} />
              <p className="text-[9.5px] leading-relaxed text-faint">
                Verified against the member’s 2024 and 2026 lab panels.
              </p>
            </div>
          </motion.figure>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Brand href="#top" size={20} wordSize="sm" />
          <p className="text-[9.5px] leading-relaxed text-faint">
            Bio-Age is a wellness tool, not a medical device. © 2026 Bio-Age Labs.
          </p>
        </div>
      </div>
    </section>
  )
}
