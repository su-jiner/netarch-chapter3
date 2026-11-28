import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Info } from 'lucide-react'
import {
  comparisonRows,
  osiLayers,
  tcpIpLayers,
  type TcpIpLayer,
} from '../data/chapter3'
import { useLocale, ui } from '../i18n'
import { SectionHeading } from './SectionHeading'

const SPANS: Record<TcpIpLayer['id'], number> = {
  application: 3,
  transport: 1,
  internet: 1,
  interface: 2,
}

export function TcpIpSection() {
  const { t } = useLocale()
  const [selected, setSelected] = useState<TcpIpLayer['id']>('internet')
  const selectedLayer = tcpIpLayers.find((layer) => layer.id === selected) ?? tcpIpLayers[0]

  return (
    <section id="tcpip" className="relative border-t border-white/[0.06] py-20 lg:py-28">
      <div className="shell">
        <SectionHeading
          eyebrow={t(ui.tcpip.eyebrow)}
          title={t(ui.tcpip.title)}
          lead={t(ui.tcpip.lead)}
        />

        <div className="mt-10 overflow-hidden rounded-[20px] border border-white/[0.09] bg-[linear-gradient(160deg,rgba(32,25,31,0.52),rgba(13,10,18,0.86))]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-signal/70" />
              <span className="text-[8px] font-semibold uppercase tracking-[0.16em] text-sand/75">
                {t(ui.tcpip.stackTitle)}
              </span>
            </div>
            <p className="text-[8.5px] text-faint/65">{t(ui.tcpip.clickHint)}</p>
          </div>

          <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_230px]">
            <div className="min-w-0">
              <div className="mb-2 grid grid-cols-[120px_minmax(0,1fr)] gap-x-2 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-x-4">
                <div className="flex flex-col justify-between pb-1">
                  <span className="text-[7px] uppercase tracking-[0.14em] text-faint">
                    {t(ui.tcpip.stackTitle)}
                  </span>
                  <span className="mt-2 hidden text-[7px] leading-relaxed text-faint/50 sm:block">
                    TCP/IP · 4 LAYERS
                  </span>
                </div>
                <div className="flex items-end justify-between pb-1">
                  <span className="text-[7px] uppercase tracking-[0.14em] text-faint">
                    {t(ui.tcpip.osiTitle)}
                  </span>
                  <span className="hidden text-[7px] text-faint/50 sm:block">OSI · 7 LAYERS</span>
                </div>
              </div>

              <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-x-2 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-x-4">

                {tcpIpLayers.map((layer, index) => {
                  const span = SPANS[layer.id]
                  const start = tcpIpLayers.slice(0, index).reduce((total, item) => total + SPANS[item.id], 0) + 1
                  const active = selected === layer.id
                  return (
                    <button
                      key={`tcp-${layer.id}`}
                      type="button"
                      onClick={() => setSelected(layer.id)}
                      aria-pressed={active}
                      style={{ gridRow: `${start} / span ${span}`, gridColumn: 1 }}
                      className={`group relative my-0.5 flex min-h-0 flex-col justify-center rounded-xl border px-2.5 py-2 text-left transition-colors sm:px-3 ${
                        active
                          ? 'border-signal/35 bg-signal/[0.075] shadow-[0_12px_30px_-24px_rgba(147,201,194,0.7)]'
                          : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.15] hover:bg-white/[0.035]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-[8px] ${active ? 'text-signal' : 'text-faint/60'}`}>
                          {layer.number}
                        </span>
                        <span className={`min-w-0 text-[9.5px] font-medium leading-[1.25] ${active ? 'text-cream' : 'text-cream/65'}`}>
                          {t(layer.name)}
                        </span>
                      </div>
                      <p className="mt-1 hidden truncate text-[7px] uppercase tracking-[0.08em] text-faint/55 sm:block">
                        {t(layer.pdu)}
                      </p>
                      <div className="mt-1 hidden flex-wrap gap-1 sm:flex">
                        {layer.protocols.slice(0, 3).map((protocol) => (
                          <span key={protocol} className="rounded border border-white/[0.06] px-1 py-0.5 font-mono text-[6.5px] text-faint/65">
                            {protocol}
                          </span>
                        ))}
                      </div>
                    </button>
                  )
                })}

                {osiLayers.map((layer, index) => {
                  const owning = tcpIpLayers.find((item) => item.osi.includes(layer.id))
                  const active = selectedLayer.osi.includes(layer.id)
                  return (
                    <button
                      key={`osi-${layer.id}`}
                      type="button"
                      onClick={() => owning && setSelected(owning.id)}
                      aria-pressed={active}
                      style={{ gridRow: index + 1, gridColumn: 2 }}
                      className={`my-0.5 flex min-h-[32px] items-center gap-2 rounded-lg border px-2.5 text-left transition-colors ${
                        active
                          ? 'border-signal/25 bg-signal/[0.055]'
                          : 'border-white/[0.055] bg-white/[0.012] hover:border-white/[0.12]'
                      }`}
                    >
                      <span className={`font-mono text-[7.5px] ${active ? 'text-signal/80' : 'text-faint/45'}`}>
                        L{layer.number}
                      </span>
                      <span className={`min-w-0 flex-1 truncate text-[9px] ${active ? 'text-cream/85' : 'text-cream/45'}`}>
                        {t(layer.short)}
                      </span>
                      <span className={`hidden truncate text-[7px] sm:block ${active ? 'text-signal/55' : 'text-faint/40'}`}>
                        {t(layer.pdu)}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.018] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-signal/70">
                      {tcpIpLayers.find((item) => item.id === selected)?.number ?? 0} / 4
                    </span>
                    <h3 className="mt-1 font-display text-[17px] font-medium tracking-[-0.03em] text-cream">
                      {t(selectedLayer.name)}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-[8px] text-faint">
                    <span>{t(ui.tcpip.mapsTo)}</span>
                    <ArrowRight className="h-3 w-3 text-signal/50" aria-hidden="true" />
                    <span className="text-shell/70">
                      {selectedLayer.osi
                        .map((id) => osiLayers.find((item) => item.id === id))
                        .filter(Boolean)
                        .map((item) => t(item!.short))
                        .join(' + ')}
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-[10.5px] leading-[1.7] text-muted/80">{t(selectedLayer.summary)}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {selectedLayer.protocols.map((protocol) => (
                    <span key={protocol} className="rounded-md border border-sand/15 bg-sand/[0.04] px-2 py-1 font-mono text-[8px] text-shell/70">
                      {protocol}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <aside className="min-w-0 rounded-xl border border-white/[0.08] bg-white/[0.022] p-4">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg border border-signal/20 bg-signal/[0.06] text-signal/75">
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-sand/70">
                  {t(ui.tcpip.core)}
                </p>
              </div>
              <ul className="mt-3 space-y-2">
                {selectedLayer.functions.map((fn) => (
                  <li key={fn.en} className="flex gap-2 text-[9.5px] leading-[1.6] text-cream/65">
                    <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-signal/55" />
                    {t(fn)}
                  </li>
                ))}
              </ul>

              <div className="mt-3 border-t border-white/[0.06] pt-3">
                <span className="text-[7px] uppercase tracking-[0.14em] text-faint">{t(ui.tcpip.pdu)}</span>
                <p className="mt-1 text-[9.5px] text-shell/75">{t(selectedLayer.pdu)}</p>
              </div>
              <div className="mt-3">
                <span className="text-[7px] uppercase tracking-[0.14em] text-faint">{t(ui.tcpip.protocols)}</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {selectedLayer.protocols.slice(0, 4).map((protocol) => (
                    <span key={protocol} className="font-mono text-[7px] text-faint/70">{protocol}</span>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>

        <ModelComparison />
      </div>
    </section>
  )
}

function ModelComparison() {
  const { t } = useLocale()
  return (
    <div id="compare" className="mt-16 border-t border-white/[0.06] pt-12 lg:mt-24 lg:pt-16">
      <SectionHeading
        eyebrow={t(ui.tcpip.compare.eyebrow)}
        title={t(ui.tcpip.compare.title)}
        lead={t(ui.tcpip.compare.lead)}
      />

      <div className="mt-8 hidden overflow-hidden rounded-2xl border border-white/[0.08] md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-white/[0.03]">
              <th className="w-[18%] px-4 py-3 text-[8px] font-semibold uppercase tracking-[0.14em] text-faint">
                {t(ui.tcpip.compare.aspect)}
              </th>
              <th className="w-[41%] px-4 py-3 text-[8px] font-semibold uppercase tracking-[0.14em] text-sand">
                {t(ui.tcpip.compare.osi)}
              </th>
              <th className="w-[41%] px-4 py-3 text-[8px] font-semibold uppercase tracking-[0.14em] text-signal/75">
                {t(ui.tcpip.compare.tcpip)}
              </th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row, index) => (
              <tr key={row.aspect.en} className={index % 2 ? 'bg-white/[0.012]' : ''}>
                <td className="border-t border-white/[0.06] px-4 py-3 align-top text-[9.5px] font-medium text-cream/65">
                  {t(row.aspect)}
                </td>
                <td className="border-t border-white/[0.06] px-4 py-3 align-top text-[9.5px] leading-[1.65] text-muted/75">
                  {t(row.osi)}
                </td>
                <td className="border-t border-white/[0.06] px-4 py-3 align-top text-[9.5px] leading-[1.65] text-cream/60">
                  {t(row.tcpip)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 space-y-2 md:hidden">
        {comparisonRows.map((row) => (
          <article key={row.aspect.en} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-sand/70">{t(row.aspect)}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <p className="text-[7px] uppercase tracking-[0.1em] text-faint">OSI</p>
                <p className="mt-1 text-[9px] leading-[1.6] text-muted/75">{t(row.osi)}</p>
              </div>
              <div>
                <p className="text-[7px] uppercase tracking-[0.1em] text-signal/55">TCP/IP</p>
                <p className="mt-1 text-[9px] leading-[1.6] text-cream/60">{t(row.tcpip)}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.022] p-5">
          <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-sand/75">
            {t(ui.tcpip.compare.sameTitle)}
          </p>
          <ul className="mt-3 space-y-2.5">
            {ui.tcpip.compare.same.map((item) => (
              <li key={item.en} className="flex gap-2.5 text-[10px] leading-[1.65] text-cream/65">
                <span aria-hidden="true" className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-sand/60" />
                {t(item)}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.022] p-5">
          <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-signal/65">
            {t(ui.tcpip.compare.diffTitle)}
          </p>
          <ul className="mt-3 space-y-2.5">
            {ui.tcpip.compare.diff.map((item) => (
              <li key={item.en} className="flex gap-2.5 text-[10px] leading-[1.65] text-cream/65">
                <span aria-hidden="true" className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-signal/55" />
                {t(item)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <motion.blockquote
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        className="mt-5 rounded-2xl border border-sand/20 bg-[linear-gradient(120deg,rgba(174,136,111,0.09),rgba(13,10,18,0.6))] px-5 py-4"
      >
        <p className="font-display text-[15px] font-medium leading-[1.5] tracking-[-0.02em] text-shell/85">
          “{t(ui.tcpip.compare.memory)}”
        </p>
      </motion.blockquote>
    </div>
  )
}
