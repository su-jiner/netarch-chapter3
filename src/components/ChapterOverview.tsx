import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Check, Compass, Layers3, Network, Waypoints } from 'lucide-react'
import { learningObjectives, osiLayers, qualityGoals } from '../data/chapter3'
import { useLocale, ui } from '../i18n'
import { SectionHeading } from './SectionHeading'

const CARD_ICONS = [Layers3, Waypoints, Network]
const STACK_LAYERS = osiLayers.filter((layer) =>
  ['application', 'transport', 'network', 'datalink'].includes(layer.id),
)

export function ChapterOverview() {
  const { t, lang } = useLocale()

  return (
    <section id="overview" className="relative border-t border-white/[0.06] py-20 lg:py-28">
      <div className="shell">
        <SectionHeading
          eyebrow={t(ui.overview.eyebrow)}
          title={t(ui.overview.title)}
          lead={t(ui.overview.lead)}
        />

        <div className="mt-10 overflow-hidden rounded-2xl border border-white/[0.09] bg-[linear-gradient(120deg,rgba(68,43,41,0.3),rgba(16,12,20,0.7))] p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-sand/80">
              3.1
            </span>
            <div>
              <p className="font-display text-[12px] font-medium uppercase tracking-[0.16em] text-cream/80">
                {t(ui.overview.briefTitle)}
              </p>
              <p className="mt-2 max-w-[920px] text-[12.5px] leading-[1.8] text-muted">
                {t(ui.overview.brief)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ui.overview.cards.map((card, index) => {
            const Icon = CARD_ICONS[index]
            return (
              <motion.article
                key={card.title.en}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
                className="group rounded-2xl border border-white/[0.08] bg-white/[0.022] p-5 transition-colors hover:border-sand/25 hover:bg-sand/[0.035]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-sand/75">
                    {card.eyebrow}
                  </span>
                  <span className="grid h-8 w-8 place-items-center rounded-lg border border-sand/15 bg-sand/[0.06] text-shell/80">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-6 font-display text-[17px] font-medium tracking-[-0.03em] text-cream">
                  {t(card.title)}
                </h3>
                <p className="mt-2 text-[11.5px] leading-[1.75] text-muted/85">{t(card.text)}</p>
                <span className="mt-4 inline-block rounded border border-white/[0.08] px-2 py-0.5 text-[8px] uppercase tracking-[0.1em] text-faint">
                  {t(card.tag)}
                </span>
              </motion.article>
            )
          })}
        </div>

        <div className="mt-5 grid gap-5 md:items-start xl:grid-cols-[1.12fr_0.88fr]">
          <LayeringPrinciple />
          <ProtocolAnatomy />
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <ObjectiveCard
            icon={Compass}
            title={t(ui.overview.objectivesTitle)}
            items={learningObjectives.map((item) => t(item))}
            lang={lang}
          />
          <ObjectiveCard
            icon={Check}
            title={t(ui.overview.qualityTitle)}
            items={qualityGoals.map((item) => t(item))}
            lang={lang}
            warm
          />
        </div>
      </div>
    </section>
  )
}

type ObjectiveCardProps = {
  icon: typeof Compass
  title: string
  items: string[]
  lang: string
  warm?: boolean
}

function ObjectiveCard({ icon: Icon, title, items, lang, warm = false }: ObjectiveCardProps) {
  return (
    <article className="rounded-2xl border border-white/[0.08] bg-white/[0.022] p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <span
          className={`grid h-7 w-7 place-items-center rounded-lg border ${
            warm
              ? 'border-signal/20 bg-signal/[0.06] text-signal/80'
              : 'border-sand/15 bg-sand/[0.06] text-shell/80'
          }`}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <h3 className="font-display text-[14px] font-medium tracking-[-0.02em] text-cream">
          {title}
        </h3>
      </div>
      <ol className="mt-5 space-y-3">
        {items.map((item, index) => (
          <li key={item} className="flex gap-3 text-[11px] leading-[1.7] text-muted/85">
            <span className="mt-[3px] w-4 shrink-0 font-mono text-[8.5px] text-sand/65">
              {lang === 'zh' ? '0' + (index + 1) : String(index + 1).padStart(2, '0')}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </article>
  )
}

function LayeringPrinciple() {
  const { t } = useLocale()
  const reduce = useReducedMotion() ?? false
  const [mode, setMode] = useState<'peer' | 'service'>('peer')

  return (
    <article className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0d0a12]/75">
      <div className="border-b border-white/[0.06] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[17px] font-medium tracking-[-0.03em] text-cream">
              {t(ui.overview.layering.title)}
            </h3>
            <p className="mt-2 max-w-[500px] text-[11px] leading-[1.7] text-muted/80">
              {t(ui.overview.layering.lead)}
            </p>
          </div>
          <div
            role="group"
            aria-label={t(ui.overview.layering.title)}
            className="inline-flex rounded-lg border border-white/[0.1] bg-white/[0.025] p-0.5"
          >
            {[
              { id: 'peer' as const, label: t(ui.overview.layering.peer) },
              { id: 'service' as const, label: t(ui.overview.layering.service) },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                aria-pressed={mode === item.id}
                className={`rounded-[7px] px-2.5 py-1.5 text-[9px] font-medium transition-colors ${
                  mode === item.id
                    ? 'bg-sand/[0.12] text-cream shadow-[inset_0_0_0_1px_rgba(216,187,159,0.18)]'
                    : 'text-faint hover:text-cream/80'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative p-4 sm:p-5">
        <div
          aria-hidden="true"
          className="absolute inset-x-8 bottom-0 h-24 bg-[radial-gradient(ellipse_at_bottom,rgba(174,136,111,0.1),transparent_66%)]"
        />
        <div className="relative grid grid-cols-[1fr_42px_1fr] items-start gap-1.5 sm:grid-cols-[1fr_56px_1fr] sm:gap-3">
          <HostStack
            label={t(ui.overview.layering.hostA)}
            active={mode === 'service'}
            reduce={reduce}
          />
          <div className="flex h-full min-h-[142px] flex-col justify-center pt-6">
            {mode === 'peer' ? (
              <div className="flex h-full flex-col justify-center gap-1.5">
                {STACK_LAYERS.map((layer, index) => (
                  <div key={layer.id} className="relative flex h-[30px] items-center">
                    <span className="h-px w-full border-t border-dashed border-signal/30" />
                    {!reduce && (
                      <motion.span
                        className="absolute top-1/2 h-[5px] w-[5px] -translate-y-1/2 rounded-full bg-signal/75 shadow-[0_0_8px_rgba(147,201,194,0.5)]"
                        animate={{ left: ['0%', '100%'] }}
                        transition={{
                          duration: 2.2,
                          delay: index * 0.18,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      />
                    )}
                    <span className="absolute left-1/2 -translate-x-1/2 bg-[#0d0a12] px-1 text-[7px] text-signal/45">
                      ↔
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="relative flex h-full flex-col items-center justify-center gap-2">
                <span className="text-center text-[7px] uppercase leading-tight tracking-[0.12em] text-signal/55">
                  {t(ui.overview.layering.serviceArrow)}
                </span>
                <span className="relative h-[96px] w-px bg-gradient-to-b from-signal/10 via-signal/45 to-signal/10">
                  {!reduce && (
                    <motion.span
                      className="absolute left-1/2 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-signal/80"
                      animate={{ top: ['0%', '100%'] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                </span>
                <span className="text-[14px] text-signal/35">↓</span>
              </div>
            )}
          </div>
          <HostStack
            label={t(ui.overview.layering.hostB)}
            dimmed={mode === 'service'}
            reduce={reduce}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
          <span className="text-[8.5px] uppercase tracking-[0.12em] text-faint">
            {mode === 'peer'
              ? t(ui.overview.layering.logical)
              : t(ui.overview.layering.serviceArrow)}
          </span>
          <p className="max-w-[92%] text-right text-[9.5px] leading-relaxed text-muted/70">
            {mode === 'peer'
              ? t(ui.overview.layering.peerNote)
              : t(ui.overview.layering.serviceNote)}
          </p>
        </div>
      </div>
    </article>
  )
}

type HostStackProps = {
  label: string
  active?: boolean
  dimmed?: boolean
  reduce: boolean
}

function HostStack({ label, active = false, dimmed = false, reduce }: HostStackProps) {
  const { t } = useLocale()
  return (
    <div className={`min-w-0 transition-opacity ${dimmed ? 'opacity-45' : ''}`}>
      <p className="mb-2 truncate text-[7.5px] uppercase tracking-[0.12em] text-faint">{label}</p>
      <div className="relative space-y-1.5">
        {active && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-0 top-2 w-px bg-gradient-to-b from-signal/10 via-signal/30 to-signal/10"
          />
        )}
        {STACK_LAYERS.map((layer) => (
          <div
            key={layer.id}
            className={`relative flex h-[30px] items-center gap-2 rounded-lg border px-2.5 ${
              active
                ? 'border-signal/20 bg-signal/[0.045]'
                : 'border-white/[0.07] bg-white/[0.02]'
            }`}
          >
            <span className="font-mono text-[7.5px] text-faint/60">L{layer.number}</span>
            <span className="min-w-0 flex-1 truncate text-[9px] font-medium text-cream/70">
              {t(layer.short)}
            </span>
            {!reduce && active && (
              <span className="h-1 w-1 rounded-full bg-signal/65" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function ProtocolAnatomy() {
  const { t } = useLocale()
  const rows = [
    { id: 'syntax', label: t(ui.overview.protocol.syntax), text: t(ui.overview.protocol.syntaxText), mono: '[ SYN | seq=100 | window=4096 ]' },
    { id: 'semantics', label: t(ui.overview.protocol.semantics), text: t(ui.overview.protocol.semanticsText), mono: 'SYN = 建立连接请求' },
    { id: 'timing', label: t(ui.overview.protocol.timing), text: t(ui.overview.protocol.timingText), mono: 't0 → SYN · t1 ← ACK · t2 → DATA' },
  ]

  return (
    <article className="rounded-2xl border border-white/[0.09] bg-[linear-gradient(160deg,rgba(32,25,31,0.72),rgba(13,10,18,0.86))] p-5 sm:p-6">
      <h3 className="font-display text-[17px] font-medium tracking-[-0.03em] text-cream">
        {t(ui.overview.protocol.title)}
      </h3>
      <p className="mt-2 max-w-[420px] text-[11px] leading-[1.7] text-muted/80">
        {t(ui.overview.protocol.lead)}
      </p>
      <div className="mt-5 space-y-3">
        {rows.map((row, index) => (
          <div key={row.id} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            <div className="flex items-center gap-2">
              <span className="grid h-5 w-5 place-items-center rounded border border-sand/15 bg-sand/[0.05] font-mono text-[8px] text-sand/70">
                0{index + 1}
              </span>
              <span className="text-[10px] font-semibold tracking-wide text-shell/85">{row.label}</span>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-muted/75">{row.text}</p>
            <p className="mt-2 truncate font-mono text-[8px] text-faint/60">{row.mono}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
        <span className="text-[8px] uppercase tracking-[0.12em] text-faint">
          {t(ui.overview.protocol.title)}
        </span>
        <span className="font-mono text-[8px] text-signal/55">{t(ui.overview.protocol.message)}</span>
      </div>
    </article>
  )
}
