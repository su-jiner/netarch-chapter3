import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Menu, Share2, X } from 'lucide-react'
import { Brand } from './Brand'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ShareButton } from './ShareButton'
import { useLocale, ui } from '../i18n'

type NavbarProps = {
  onShare: () => void
}

export function Navbar({ onShare }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion() ?? false
  const { t } = useLocale()

  const links = [
    { label: t(ui.nav.overview), href: '#overview' },
    { label: t(ui.nav.osi), href: '#layers' },
    { label: t(ui.nav.encapsulation), href: '#encapsulation' },
    { label: t(ui.nav.tcpip), href: '#tcpip' },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open])

  const shareFromMenu = () => {
    setOpen(false)
    onShare()
  }

  return (
    <motion.header
      initial={reduce ? false : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div
        className={`border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled || open
            ? 'border-white/[0.07] bg-ink/70 backdrop-blur-xl'
            : 'border-transparent bg-transparent'
        }`}
      >
        <nav
          className="shell relative flex h-[72px] items-center justify-between gap-4"
          aria-label={t(ui.nav.primaryAria)}
        >
          <div className="flex min-w-0 items-center gap-3">
            <Brand href="#top" />
            <span className="hidden h-4 w-px bg-white/10 sm:block" aria-hidden="true" />
            <span className="hidden max-w-[170px] text-[9px] font-medium uppercase leading-[1.3] tracking-[0.16em] text-faint lg:block">
              {t(ui.brand.subtitle)}
            </span>
          </div>

          <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-6 xl:flex">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group relative rounded-sm py-2 text-[12px] font-medium text-cream/60 transition-colors duration-300 hover:text-cream"
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-sand/70 transition-transform duration-300 ease-out-expo group-hover:scale-x-100"
                />
              </a>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <ShareButton onClick={onShare} />
            <a
              href="#check"
              className="group hidden h-9 items-center gap-1.5 rounded-[10px] bg-[linear-gradient(120deg,#d5b596_0%,#ae886f_52%,#8b5c46_100%)] px-3.5 text-[11px] font-semibold text-[#1a100c] shadow-[0_12px_30px_-16px_rgba(174,136,111,0.9)] transition duration-300 hover:-translate-y-px hover:brightness-105 hover:shadow-[0_16px_34px_-14px_rgba(174,136,111,0.75)] active:translate-y-0 md:inline-flex"
            >
              {t(ui.nav.cta)}
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-cream/80 transition-colors hover:border-white/20 hover:text-cream xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? t(ui.nav.closeMenu) : t(ui.nav.openMenu)}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-b border-white/[0.06] bg-ink/85 backdrop-blur-xl xl:hidden"
          >
            <div className="shell pb-6 pt-1">
              <div className="rounded-2xl border border-white/[0.08] bg-[#121016]/90 p-2.5">
                {links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3 text-[14px] font-medium text-cream/80 transition-colors hover:bg-white/[0.04] hover:text-cream"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5 text-sand/60" aria-hidden="true" />
                  </a>
                ))}
                <div className="my-2 h-px bg-white/[0.06]" aria-hidden="true" />
                <div className="flex items-center justify-between gap-3 px-3.5 py-2">
                  <span className="text-[11px] uppercase tracking-[0.14em] text-faint">
                    {t(ui.language.label)}
                  </span>
                  <LanguageSwitcher />
                </div>
                <div className="my-1.5 h-px bg-white/[0.06]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={shareFromMenu}
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-[14px] font-medium text-cream/80 transition-colors hover:bg-white/[0.04] hover:text-cream"
                >
                  <span className="flex items-center gap-2.5">
                    <Share2 className="h-3.5 w-3.5 text-sand/80" aria-hidden="true" />
                    {t(ui.nav.share)}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-sand/60" aria-hidden="true" />
                </button>
                <div className="my-2 h-px bg-white/[0.06]" aria-hidden="true" />
                <a
                  href="#check"
                  onClick={() => setOpen(false)}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(120deg,#d5b596_0%,#ae886f_55%,#8b5c46_100%)] text-[13px] font-semibold text-[#1a100c]"
                >
                  {t(ui.nav.cta)}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-3 px-1 text-[10px] uppercase tracking-[0.16em] text-faint">
                {t(ui.nav.note)}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
