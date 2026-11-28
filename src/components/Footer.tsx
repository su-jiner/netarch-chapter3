import { ArrowUp, Share2 } from 'lucide-react'
import { useLocale, ui } from '../i18n'
import { Brand } from './Brand'

type FooterProps = {
  onShare: () => void
}

export function Footer({ onShare }: FooterProps) {
  const { t } = useLocale()
  const links = [
    { label: t(ui.nav.overview), href: '#overview' },
    { label: t(ui.nav.osi), href: '#layers' },
    { label: t(ui.nav.encapsulation), href: '#encapsulation' },
    { label: t(ui.nav.tcpip), href: '#tcpip' },
    { label: t(ui.nav.check), href: '#check' },
  ]

  return (
    <footer className="relative border-t border-white/[0.07]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sand/25 to-transparent" />
      <div className="shell py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <div>
            <Brand href="#top" />
            <h2 className="mt-6 font-display text-[22px] font-medium tracking-[-0.04em] text-cream sm:text-[26px]">
              {t(ui.footer.title)}
            </h2>
            <p className="mt-2 max-w-[480px] text-[10.5px] leading-[1.75] text-muted/80">{t(ui.footer.lead)}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {ui.footer.tags.map((tag) => (
                <span key={tag.en} className="rounded-md border border-white/[0.07] bg-white/[0.02] px-2 py-1 font-mono text-[7.5px] uppercase tracking-[0.06em] text-faint/60">
                  {t(tag)}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="border-b border-white/[0.055] py-2.5 text-[10px] text-muted/70 transition-colors hover:text-cream"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onShare}
              className="col-span-2 mt-2 inline-flex items-center gap-2 text-left text-[10px] text-sand/75 transition-colors hover:text-shell"
            >
              <Share2 className="h-3 w-3" aria-hidden="true" />
              {t(ui.footer.share)}
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[8.5px] leading-relaxed text-faint/55">{t(ui.footer.note)}</p>
            <p className="mt-1 text-[8px] leading-relaxed text-faint/40">{t(ui.footer.lang)}</p>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex shrink-0 items-center gap-1.5 text-[9px] text-faint/60 transition-colors hover:text-cream"
          >
            {t(ui.footer.back)}
            <ArrowUp className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
