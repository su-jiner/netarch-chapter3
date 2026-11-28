import { useLocale, ui, type LanguageMode } from '../i18n'

type LanguageSwitcherProps = {
  className?: string
}

const MODES: { mode: LanguageMode; short: (t: (v: { zh: string; en: string }) => string) => string; label: string }[] = [
  { mode: 'system', short: (t) => t(ui.language.auto), label: 'system' },
  { mode: 'zh', short: () => '中', label: 'Chinese' },
  { mode: 'en', short: () => 'EN', label: 'English' },
]

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { mode, setMode, t } = useLocale()

  return (
    <div
      role="group"
      aria-label={t(ui.language.aria)}
      title={t(ui.language.systemHint)}
      className={`inline-flex h-8 shrink-0 items-center rounded-[9px] border border-white/10 bg-white/[0.025] p-0.5 ${className ?? ''}`}
    >
      {MODES.map((item) => {
        const active = mode === item.mode
        const visible =
          item.mode === 'system'
            ? t(ui.language.auto)
            : item.mode === 'zh'
              ? '中'
              : 'EN'
        const aria =
          item.mode === 'system'
            ? t(ui.language.auto)
            : item.mode === 'zh'
              ? `中 · ${t(ui.language.zh)}`
              : `EN · ${t(ui.language.en)}`
        return (
          <button
            key={item.mode}
            type="button"
            onClick={() => setMode(item.mode)}
            aria-pressed={active}
            aria-label={aria}
            className={`flex h-7 min-w-[28px] items-center justify-center rounded-[7px] px-1.5 text-[9px] font-semibold uppercase tracking-[0.08em] transition-colors duration-200 ${
              active
                ? 'bg-sand/[0.12] text-cream shadow-[inset_0_0_0_1px_rgba(216,187,159,0.22)]'
                : 'text-cream/65 hover:text-cream/85'
            }`}
          >
            {visible}
          </button>
        )
      })}
    </div>
  )
}
