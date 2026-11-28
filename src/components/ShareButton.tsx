import { Share2 } from 'lucide-react'
import { useLocale, ui } from '../i18n'

type ShareButtonProps = {
  onClick: () => void
}

/**
 * Works in both builds: in a browser it shares the current deployment, and in
 * the desktop shell the dialog reads local/LAN/public addresses from the bridge.
 */
export function ShareButton({ onClick }: ShareButtonProps) {
  const { t } = useLocale()

  return (
    <button
      type="button"
      onClick={onClick}
      title={t(ui.nav.shareAria)}
      aria-label={t(ui.nav.shareAria)}
      className="group inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] border border-white/10 bg-white/[0.03] px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream/60 transition-colors duration-200 hover:border-white/20 hover:text-cream sm:px-3"
    >
      <Share2
        aria-hidden="true"
        className="h-3.5 w-3.5 text-sand/80 transition-colors group-hover:text-shell"
      />
      <span className="hidden sm:inline">{t(ui.nav.share)}</span>
    </button>
  )
}
