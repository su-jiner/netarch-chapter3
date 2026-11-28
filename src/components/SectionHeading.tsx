import type { ReactNode } from 'react'

type SectionHeadingProps = {
  eyebrow: string
  title: string
  lead?: string
  align?: 'left' | 'center'
  aside?: ReactNode
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = 'left',
  aside,
}: SectionHeadingProps) {
  const centered = align === 'center'
  return (
    <div
      className={`flex flex-col gap-5 ${
        centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={centered ? 'max-w-[760px]' : 'max-w-[720px]'}>
        <div
          className={`flex items-center gap-2 ${centered ? 'justify-center' : ''}`}
        >
          <span aria-hidden="true" className="h-px w-8 bg-sand/40" />
          <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-sand">
            {eyebrow}
          </span>
        </div>
        <h2 className="mt-4 font-display text-[clamp(1.9rem,3.2vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.045em] text-cream">
          {title}
        </h2>
        {lead && (
          <p className="mt-3 max-w-[620px] text-[12.5px] leading-[1.8] text-muted">{lead}</p>
        )}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  )
}
