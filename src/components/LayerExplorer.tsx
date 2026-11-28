import { useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Pause, Play, Quote, TriangleAlert } from 'lucide-react'
import { osiLayers, type LayerId } from '../data/chapter3'
import { useLocale, ui } from '../i18n'
import { LayerAnimation } from './LayerAnimation'
import { SectionHeading } from './SectionHeading'

export function LayerExplorer() {
  const { t } = useLocale()
  const reduce = useReducedMotion() ?? false
  const [selected, setSelected] = useState<LayerId>('application')
  const [playing, setPlaying] = useState(true)
  const detailRef = useRef<HTMLDivElement>(null)
  const inView = useInView(detailRef, { margin: '-12% 0px -12% 0px' })
  const layer = osiLayers.find((item) => item.id === selected) ?? osiLayers[0]
  const activeAnimation = playing && inView && !reduce

  const selectLayer = (id: LayerId) => {
    setSelected(id)
    setPlaying(true)
  }

  return (
    <section id="layers" className="relative border-t border-white/[0.06] py-20 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-1/3 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(174,136,111,0.1),transparent_68%)] blur-[70px]"
      />
      <div className="shell relative">
        <SectionHeading
          eyebrow={t(ui.layers.eyebrow)}
          title={t(ui.layers.title)}
          lead={t(ui.layers.lead)}
          aside={
            <div className="hidden items-center gap-5 md:flex">
              <span className="font-display text-[28px] font-medium tracking-[-0.04em] text-shell/85">
                7
              </span>
              <span className="max-w-[110px] text-[8px] uppercase leading-[1.4] tracking-[0.12em] text-faint">
                {t(ui.hero.stats[0])}
              </span>
            </div>
          }
        />

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start">
          <div className="min-w-0 lg:sticky lg:top-[88px]">
            <div
              role="tablist"
              aria-label={t(ui.layers.listAria)}
              className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0"
            >
              {osiLayers.map((item) => {
                const active = selected === item.id
                return (
                  <button
                    key={item.id}
                    role="tab"
                    id={`layer-tab-${item.id}`}
                    type="button"
                    aria-selected={active}
                    aria-controls="layer-panel"
                    onClick={() => selectLayer(item.id)}
                    className={`group relative flex w-[145px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors lg:w-full ${
                      active
                        ? 'border-sand/30 bg-sand/[0.075]'
                        : 'border-white/[0.06] bg-white/[0.018] hover:border-white/[0.14] hover:bg-white/[0.035]'
                    }`}
                  >
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border font-mono text-[9px] ${
                        active
                          ? 'border-sand/30 bg-sand/[0.1] text-shell'
                          : 'border-white/[0.08] bg-white/[0.02] text-faint/70'
                      }`}
                    >
                      {item.number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span
                          className={`block truncate text-[11.5px] font-medium ${
                            active ? 'text-cream' : 'text-cream/60'
                          }`}
                        >
                          {t(item.name)}
                        </span>
                       <>
                          <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-sand/20 lg:block" />
                        </>
                      </span>
                      <span className="mt-0.5 block truncate text-[8px] uppercase tracking-[0.07em] text-faint/55">
                        {t(item.pdu)}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`hidden h-3 w-px shrink-0 bg-signal/50 lg:block ${
                        active ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                )
              })}
            </div>
            <p className="mt-3 hidden px-1 text-[9px] leading-relaxed text-faint/60 lg:block">
              {t(ui.layers.note)}
            </p>
          </div>

          <motion.div
            ref={detailRef}
            key={selected}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            role="tabpanel"
            id="layer-panel"
            aria-labelledby={`layer-tab-${selected}`}
            className="min-w-0 rounded-[20px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(32,25,31,0.55),rgba(13,10,18,0.85))] p-4 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-[620px]">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-sand">
                    {t(ui.layers.layerLabel).replace('{n}', String(layer.number))}
                  </span>
                  <span aria-hidden="true" className="h-px w-6 bg-sand/30" />
                  <span className="text-[8px] uppercase tracking-[0.14em] text-faint">
                    {t(layer.pdu)}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-[24px] font-medium tracking-[-0.04em] text-cream sm:text-[28px]">
                  {t(layer.name)}
                </h3>
                <p className="mt-2 max-w-[640px] text-[11.5px] leading-[1.75] text-muted/85">
                  {t(layer.summary)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPlaying((value) => !value)}
                aria-label={playing ? t(ui.layers.pause) : t(ui.layers.play)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 text-[9px] font-medium text-cream/65 transition-colors hover:border-white/20 hover:text-cream"
              >
                {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {playing ? t(ui.layers.pause) : t(ui.layers.play)}
              </button>
            </div>

            <div className="mt-5 grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
              <div className="min-w-0">
                <LayerAnimation layerId={selected} playing={activeAnimation} />
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Fact label={t(ui.layers.pdu)} value={t(layer.pdu)} />
                  <Fact label={t(ui.layers.devices)} value={t(layer.devices)} />
                  <Fact label={t(ui.layers.address)} value={t(layer.address)} />
                  <Fact label={t(ui.layers.protocols)} value={layer.protocols.slice(0, 3).join(' · ')} />
                </div>
              </div>

              <div className="min-w-0">
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-sand/75">
                    {t(ui.layers.functions)}
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {layer.functions.map((fn) => (
                      <li key={fn.en} className="flex gap-2.5 text-[10.5px] leading-[1.65] text-cream/70">
                        <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-sand/60" />
                        {t(fn)}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-sand/75">
                    {t(ui.layers.protocols)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {layer.protocols.map((protocol) => (
                      <span
                        key={protocol}
                        className="rounded-md border border-sand/15 bg-sand/[0.045] px-2 py-1 font-mono text-[8.5px] text-shell/75"
                      >
                        {protocol}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex gap-2.5 rounded-xl border border-signal/15 bg-signal/[0.035] p-4">
                  <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal/65" aria-hidden="true" />
                  <div>
                    <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-signal/65">
                      {t(ui.layers.analogy)}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-[1.65] text-cream/70">{t(layer.analogy)}</p>
                  </div>
                </div>

                <div className="mt-3 flex gap-2.5 rounded-xl border border-sand/20 bg-sand/[0.045] p-4">
                  <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sand/70" aria-hidden="true" />
                  <div>
                    <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-sand/75">
                      {t(ui.layers.exam)}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-[1.65] text-cream/70">{t(layer.exam)}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-white/[0.07] bg-white/[0.018] px-2.5 py-2">
      <p className="text-[7px] uppercase tracking-[0.14em] text-faint">{label}</p>
      <p className="mt-1 line-clamp-2 text-[9px] leading-snug text-cream/65">{value}</p>
    </div>
  )
}
