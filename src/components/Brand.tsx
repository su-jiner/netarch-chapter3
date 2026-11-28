import { useLocale, ui } from '../i18n'

type BrandMarkProps = {
  size?: number
  className?: string
}

/**
 * A tiny seven-layer stack with one packet moving through it. The mark is
 * deliberately abstract enough to read at 20 px and still feel like a network.
 */
export function BrandMark({ size = 26, className }: BrandMarkProps) {
  const bars = [
    { y: 4.5, x: 7, w: 18, o: 0.28 },
    { y: 8.5, x: 7, w: 15, o: 0.4 },
    { y: 12.5, x: 7, w: 19, o: 0.55 },
    { y: 16.5, x: 7, w: 13, o: 0.72 },
    { y: 20.5, x: 7, w: 18, o: 0.55 },
    { y: 24.5, x: 7, w: 15, o: 0.4 },
  ]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="3.5" y="3.5" width="25" height="25" rx="7" stroke="#ae886f" strokeOpacity="0.28" />
      {bars.map((bar) => (
        <rect
          key={bar.y}
          x={bar.x}
          y={bar.y}
          width={bar.w}
          height="1.8"
          rx="0.9"
          fill="#d8bb9f"
          fillOpacity={bar.o}
        />
      ))}
      <circle cx="24.2" cy="16.2" r="2.1" fill="#93c9c2" fillOpacity="0.9" />
      <circle cx="24.2" cy="16.2" r="3.2" stroke="#93c9c2" strokeOpacity="0.3" />
    </svg>
  )
}

type BrandProps = {
  href?: string
  size?: number
  wordSize?: 'sm' | 'md'
  className?: string
}

export function Brand({ href = '#top', size = 26, wordSize = 'md', className }: BrandProps) {
  const { t } = useLocale()
  const textSize = wordSize === 'sm' ? 'text-[15px]' : 'text-[18px]'

  return (
    <a
      href={href}
      className={`group inline-flex items-center gap-2.5 rounded-md transition-opacity hover:opacity-90 ${className ?? ''}`}
      aria-label={`net·arch · ${t(ui.brand.subtitle)}`}
    >
      <BrandMark
        size={size}
        className="transition-transform duration-500 ease-out-expo group-hover:rotate-[8deg]"
      />
      <span
        className={`font-display ${textSize} font-medium tracking-[-0.035em] text-cream`}
      >
        net<span className="mx-[1px] text-sand/70">·</span>arch
      </span>
    </a>
  )
}
