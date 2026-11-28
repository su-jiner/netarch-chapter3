import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUp, Pause, Play, RotateCcw } from 'lucide-react'
import { encapsulationSteps } from '../data/chapter3'
import { useLocale, ui } from '../i18n'
import { SectionHeading } from './SectionHeading'

type Mode = 'encapsulate' | 'decapsulate'

const HEADER_STYLE = {
  mac: 'border-copper/30 bg-copper/[0.16] text-shell',
  ip: 'border-signal/30 bg-signal/[0.1] text-signal',
  tcp: 'border-sand/30 bg-sand/[0.12] text-shell',
  fcs: 'border-signal/25 bg-signal/[0.07] text-signal/80',
}

export function EncapsulationLab() {
  const { t } = useLocale()
  const reduce = useReducedMotion() ?? false
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-10% 0px -10% 0px' })
  const [mode, setMode] = useState<Mode>('encapsulate')
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)

  const activeIndex = mode === 'encapsulate' ? progress : 4 - progress
  const activeStep = encapsulationSteps[activeIndex]
  const headers = encapsulationSteps.slice(1, Math.min(activeIndex, 3) + 1).reverse()
  const showBits = activeIndex === 4
  const showFrame = activeIndex >= 3

  useEffect(() => {
    if (!playing || !inView || reduce) return
    const timer = window.setInterval(() => {
      setProgress((current) => {
        if (current >= 4) {
          setPlaying(false)
          return 4
        }
        return current + 1
      })
    }, 1500)
    return () => window.clearInterval(timer)
  }, [inView, playing, reduce])

  const switchMode = (next: Mode) => {
    setMode(next)
    setProgress(0)
    setPlaying(false)
  }

  const togglePlay = () => {
    if (progress >= 4) setProgress(0)
    setPlaying((value) => !value)
  }

  const goToStep = (index: number) => {
    const target = mode === 'encapsulate' ? index : 4 - index
    setProgress(target)
    setPlaying(false)
  }

  return (
    <section id="encapsulation" className="relative border-t border-white/[0.06] py-20 lg:py-28">
      <div className="shell">
        <SectionHeading
          eyebrow={t(ui.encapsulation.eyebrow)}
          title={t(ui.encapsulation.title)}
          lead={t(ui.encapsulation.lead)}
          aside={
            <div className="hidden items-center gap-3 md:flex">
              <span className="status-dot" />
              <span className="max-w-[120px] text-[8px] uppercase leading-[1.5] tracking-[0.12em] text-faint">
                3.2.8 · OSI ENCAPSULATION
              </span>
            </div>
          }
        />

        <div ref={ref} className="mt-10 overflow-hidden rounded-[20px] border border-white/[0.09] bg-[linear-gradient(155deg,rgba(32,25,31,0.6),rgba(13,10,18,0.9))]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] p-4 sm:p-5">
            <div
              role="group"
              aria-label={t(ui.encapsulation.eyebrow)}
              className="inline-flex rounded-lg border border-white/[0.1] bg-white/[0.025] p-0.5"
            >
              {[
                { id: 'encapsulate' as const, label: t(ui.encapsulation.encapsulate), icon: ArrowDown },
                { id: 'decapsulate' as const, label: t(ui.encapsulation.decapsulate), icon: ArrowUp },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchMode(item.id)}
                    aria-pressed={mode === item.id}
                    className={`inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1.5 text-[9px] font-medium transition-colors ${
                      mode === item.id
                        ? 'bg-sand/[0.12] text-cream shadow-[inset_0_0_0_1px_rgba(216,187,159,0.18)]'
                        : 'text-faint hover:text-cream/80'
                    }`}
                  >
                    <Icon className="h-3 w-3" aria-hidden="true" />
                    {item.label}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setProgress((value) => Math.max(0, value - 1))
                  setPlaying(false)
                }}
                disabled={progress === 0}
                className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.09] bg-white/[0.03] text-cream/60 transition-colors hover:border-white/20 hover:text-cream disabled:cursor-not-allowed disabled:opacity-30"
                aria-label={t(ui.encapsulation.previous)}
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setProgress((value) => Math.min(4, value + 1))
                  setPlaying(false)
                }}
                disabled={progress === 4}
                className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.09] bg-white/[0.03] text-cream/60 transition-colors hover:border-white/20 hover:text-cream disabled:cursor-not-allowed disabled:opacity-30"
                aria-label={t(ui.encapsulation.next)}
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sand/20 bg-sand/[0.07] px-2.5 text-[9px] font-medium text-shell transition-colors hover:border-sand/35 hover:bg-sand/[0.11]"
              >
                {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {playing ? t(ui.encapsulation.pause) : t(ui.encapsulation.play)}
              </button>
              <button
                type="button"
                onClick={() => {
                  setProgress(0)
                  setPlaying(false)
                }}
                className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.09] bg-white/[0.03] text-cream/60 transition-colors hover:border-white/20 hover:text-cream"
                aria-label={t(ui.encapsulation.reset)}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid gap-0 xl:grid-cols-[minmax(0,1fr)_310px]">
            <div className="min-w-0 border-b border-white/[0.06] p-4 sm:p-5 xl:border-b-0 xl:border-r">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[8px] font-semibold uppercase tracking-[0.16em] text-sand/75">
                  {mode === 'encapsulate' ? t(ui.encapsulation.encapsulate) : t(ui.encapsulation.decapsulate)}
                </span>
                <div className="flex items-center gap-1.5">
                  {encapsulationSteps.map((step, index) => (
                    <span
                      key={step.id}
                      className={`h-1 rounded-full transition-all duration-300 ${
                        index === activeIndex ? 'w-6 bg-signal/70' : index < activeIndex ? 'w-2.5 bg-sand/30' : 'w-2.5 bg-white/[0.1]'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>

              <div className="relative mt-6 flex min-h-[220px] items-center justify-center overflow-hidden rounded-xl border border-white/[0.07] bg-[#0a0710] px-3 py-6 sm:min-h-[270px] sm:px-6">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,rgba(216,187,159,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(216,187,159,0.055)_1px,transparent_1px)] [background-size:28px_28px]" />
                <div className="relative w-full max-w-[560px]">
                  <div className="flex flex-wrap items-stretch justify-center gap-1.5">
                    {headers.map((step) => {
                      const key = step.id === 'frame' ? 'mac' : step.id === 'packet' ? 'ip' : 'tcp'
                      return (
                        <motion.div
                          layout
                          key={step.id}
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex min-h-[74px] w-[64px] items-center justify-center rounded-lg border p-1.5 text-center sm:w-[76px] ${HEADER_STYLE[key as keyof typeof HEADER_STYLE]}`}
                        >
                          <div>
                            <p className="font-mono text-[7px] uppercase tracking-[0.12em]">
                              {step.id === 'frame' ? 'MAC' : step.id === 'packet' ? 'IP' : 'TCP/UDP'}
                            </p>
                            <p className="mt-2 text-[7px] leading-[1.5] opacity-70">{t(step.pdu)}</p>
                          </div>
                        </motion.div>
                      )
                    })}
                    <motion.div
                      layout
                      className="flex min-h-[74px] min-w-[112px] flex-1 items-center justify-center rounded-lg border border-cream/15 bg-cream/[0.03] p-2 text-center"
                    >
                      <div>
                        <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-cream/80">DATA</p>
                        <p className="mt-1.5 text-[7px] leading-[1.5] text-faint">payload</p>
                      </div>
                    </motion.div>
                    {headers.some((step) => step.id === 'frame') && (
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex min-h-[74px] w-[42px] items-center justify-center rounded-lg border p-1 text-center sm:w-[48px] ${HEADER_STYLE.fcs}`}
                      >
                        <span className="font-mono text-[7px]">FCS</span>
                      </motion.div>
                    )}
                  </div>

                  {showBits && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-4 overflow-hidden rounded-lg border border-signal/20 bg-signal/[0.035] px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[7px] uppercase tracking-[0.14em] text-signal/70">BITS</span>
                        <span className="truncate font-mono text-[8px] tracking-[0.12em] text-signal/60">
                          01010110 01100101 01101000 01101001 01100011 01101100 01100101
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {showFrame && (
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-2">
                      <span className="text-[7px] uppercase tracking-[0.12em] text-faint">FRAME</span>
                      <span className="text-[7px] text-faint/60">MAC · IP · TCP/UDP · DATA · FCS</span>
                    </div>
                  )}
                </div>

                {!showBits && (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-1/2 h-px w-[55%] -translate-x-1/2 bg-gradient-to-r from-transparent via-signal/20 to-transparent"
                    animate={playing && inView ? { opacity: [0.2, 0.6, 0.2] } : { opacity: 0.2 }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[8px] uppercase tracking-[0.12em] text-faint">
                  {t(ui.encapsulation.step)} {activeIndex + 1} / 5
                </span>
                <div className="flex items-center gap-1">
                  {encapsulationSteps.map((step, index) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => goToStep(index)}
                      aria-label={t(ui.encapsulation.stepLabels[index])}
                      aria-pressed={index === activeIndex}
                      className={`rounded px-1.5 py-1 text-[7.5px] uppercase tracking-[0.1em] transition-colors ${
                        index === activeIndex ? 'bg-signal/[0.12] text-signal' : 'text-faint/55 hover:text-cream/70'
                      }`}
                    >
                      {t(ui.encapsulation.stepLabels[index])}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <aside className="min-w-0 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[8px] font-semibold uppercase tracking-[0.16em] text-sand/75">
                  {t(ui.encapsulation.current)}
                </span>
                <span className="font-mono text-[8px] text-faint/60">L{encapsulationSteps[activeIndex].layer === 'application' ? 7 : encapsulationSteps[activeIndex].layer === 'transport' ? 4 : encapsulationSteps[activeIndex].layer === 'network' ? 3 : encapsulationSteps[activeIndex].layer === 'datalink' ? 2 : 1}</span>
              </div>
              <div className="mt-2 flex items-start gap-2">
                <span className="font-mono text-[9px] text-signal">{String(activeStep.id).toUpperCase()}</span>
                <h3 className="font-display text-[15px] font-medium leading-tight tracking-[-0.02em] text-cream">
                  {t(activeStep.name)}
                </h3>
              </div>

              <div className="mt-4 space-y-3">
                <DetailBlock label={t(ui.encapsulation.pdu)} value={t(activeStep.pdu)} />
                <DetailBlock
                  label={mode === 'encapsulate' ? t(ui.encapsulation.added) : t(ui.encapsulation.removed)}
                  value={t(activeStep.added)}
                  highlight
                />
                <DetailBlock label={t(ui.encapsulation.why)} value={t(activeStep.purpose)} />
                <div>
                  <p className="text-[7.5px] uppercase tracking-[0.14em] text-faint">
                    {t(ui.encapsulation.fields)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {activeStep.fields.map((field) => (
                      <span key={field} className="rounded border border-white/[0.08] bg-white/[0.02] px-1.5 py-1 font-mono text-[7.5px] text-cream/60">
                        {field}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-white/[0.06] pt-3">
                <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-sand/70">
                  {t(ui.encapsulation.step)}
                </p>
                <ol className="mt-2 space-y-1.5">
                  {encapsulationSteps.map((step, index) => (
                    <li key={step.id}>
                      <button
                        type="button"
                        onClick={() => goToStep(index)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors ${
                          index === activeIndex ? 'bg-signal/[0.08]' : 'hover:bg-white/[0.03]'
                        }`}
                        aria-current={index === activeIndex ? 'step' : undefined}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${index <= activeIndex ? 'bg-signal/65' : 'bg-white/15'}`} />
                        <span className={`flex-1 text-[9px] ${index === activeIndex ? 'text-cream/85' : 'text-faint/65'}`}>
                          {t(ui.encapsulation.stepLabels[index])}
                        </span>
                        <span className="font-mono text-[7px] text-faint/45">L{index === 0 ? 7 : 6 - index + 1}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>

              <p className="mt-4 border-t border-white/[0.06] pt-3 text-[8.5px] leading-[1.65] text-faint/60">
                {t(ui.encapsulation.note)}
              </p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  )
}

function DetailBlock({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <p className="text-[7.5px] uppercase tracking-[0.14em] text-faint">{label}</p>
      <p className={`mt-1 text-[10px] leading-[1.6] ${highlight ? 'text-signal/85' : 'text-cream/65'}`}>
        {value}
      </p>
    </div>
  )
}
