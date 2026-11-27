type BrandMarkProps = {
  size?: number
  className?: string
}

export function BrandMark({ size = 26, className }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="16" cy="16" r="12.4" stroke="#ae886f" strokeOpacity="0.34" strokeWidth="1.1" />
      <path
        d="M16 3.6a12.4 12.4 0 0 1 10.7 6.15"
        stroke="#e7d2bb"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M16 28.4A12.4 12.4 0 0 1 5.3 22.25"
        stroke="#764a3a"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="7.4" stroke="#ae886f" strokeOpacity="0.32" strokeWidth="0.8" />
      <circle cx="16" cy="16" r="3.9" fill="#d8bb9f" fillOpacity="0.92" />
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
  const textSize = wordSize === 'sm' ? 'text-[15px]' : 'text-[18px]'

  return (
    <a
      href={href}
      className={`group inline-flex items-center gap-2.5 rounded-md transition-opacity hover:opacity-90 ${className ?? ''}`}
      aria-label="Bio-Age — home"
    >
      <BrandMark
        size={size}
        className="transition-transform duration-500 ease-out-expo group-hover:rotate-[24deg]"
      />
      <span
        className={`font-display ${textSize} font-medium tracking-[-0.035em] text-cream`}
      >
        bio<span className="mx-[1px] text-sand/70">-</span>age
      </span>
    </a>
  )
}
