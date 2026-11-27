import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, Lock, X } from 'lucide-react'
import { BrandMark } from './Brand'

type AssessmentDialogProps = {
  open: boolean
  onClose: () => void
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

export function AssessmentDialog({ open, onClose }: AssessmentDialogProps) {
  const reduce = useReducedMotion() ?? false
  const panelRef = useRef<HTMLDivElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const successRef = useRef<HTMLHeadingElement>(null)
  const [submitted, setSubmitted] = useState(false)
  const [email, setEmail] = useState('')

  useEffect(() => {
    if (!submitted) return
    const timer = window.setTimeout(() => successRef.current?.focus(), 80)
    return () => window.clearTimeout(timer)
  }, [submitted])

  useEffect(() => {
    if (!open) return

    previousFocus.current = document.activeElement as HTMLElement | null
    setSubmitted(false)
    setEmail('')

    const focusTimer = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLInputElement>('input')?.focus()
    }, 90)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key !== 'Tab' || !panelRef.current) return

      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus.current?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center px-4 py-6"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.25 }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#06040a]/80 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="assessment-title"
            aria-describedby="assessment-copy"
            initial={reduce ? false : { opacity: 0, y: 18, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
            className="relative w-full max-w-[440px] overflow-hidden rounded-[20px] border border-white/[0.12] bg-[linear-gradient(160deg,rgba(68,43,41,0.5)_0%,rgba(32,25,31,0.82)_44%,rgba(13,10,18,0.96)_100%)] p-6 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] backdrop-blur-2xl sm:p-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#e7d2bb]/40 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(174,136,111,0.2),transparent_68%)] blur-2xl"
            />

            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BrandMark size={20} />
                  <span className="text-[8.5px] font-medium uppercase tracking-[0.2em] text-faint">
                    Bio-Age intake
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close assessment dialog"
                  className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-cream/60 transition-colors hover:border-white/[0.16] hover:text-cream"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {!submitted ? (
                <>
                  <h2
                    id="assessment-title"
                    className="mt-6 font-display text-[30px] font-medium leading-[1.04] tracking-[-0.04em] text-cream"
                  >
                    Start with one number.
                  </h2>
                  <p id="assessment-copy" className="mt-3 text-[12.5px] leading-relaxed text-muted">
                    Leave your email and we’ll send the intake link. Your first readout is free for
                    seven days — no card, no wearable.
                  </p>

                  <form
                    className="mt-6 space-y-4"
                    onSubmit={(event) => {
                      event.preventDefault()
                      setSubmitted(true)
                    }}
                  >
                    <div>
                      <label
                        htmlFor="intake-name"
                        className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.16em] text-faint"
                      >
                        First name
                      </label>
                      <input
                        id="intake-name"
                        name="name"
                        type="text"
                        autoComplete="given-name"
                        required
                        placeholder="Alex"
                        className="h-11 w-full rounded-xl border border-white/[0.1] bg-black/25 px-3.5 text-[13px] text-cream placeholder:text-faint transition-colors focus:border-sand/45 focus:bg-black/35 focus:outline-none focus:ring-2 focus:ring-sand/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="intake-email"
                        className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.16em] text-faint"
                      >
                        Email
                      </label>
                      <input
                        id="intake-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@example.com"
                        className="h-11 w-full rounded-xl border border-white/[0.1] bg-black/25 px-3.5 text-[13px] text-cream placeholder:text-faint transition-colors focus:border-sand/45 focus:bg-black/35 focus:outline-none focus:ring-2 focus:ring-sand/15"
                      />
                    </div>

                    <button
                      type="submit"
                      className="group relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl text-[12.5px] font-semibold text-[#190f0b] shadow-[0_16px_34px_-18px_rgba(174,136,111,0.85)] transition duration-300 hover:brightness-105 active:scale-[0.995]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-[linear-gradient(118deg,#e0c3a4_0%,#c19a7c_38%,#ae886f_66%,#8d5d47_100%)]"
                      />
                      <span className="relative">Reserve my readout</span>
                      <ArrowRight
                        className="relative h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </form>

                  <p className="mt-4 flex items-center gap-1.5 text-[9px] leading-relaxed text-faint">
                    <Lock className="h-2.5 w-2.5 shrink-0 text-sand/60" aria-hidden="true" />
                    Private by default. Your data is never sold or shared.
                  </p>
                </>
              ) : (
                <div className="py-2">
                  <motion.div
                    initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
                    className="mt-6 grid h-12 w-12 place-items-center rounded-full border border-sand/25 bg-[radial-gradient(circle,rgba(174,136,111,0.22),rgba(174,136,111,0.06))] text-shell shadow-[0_0_32px_-8px_rgba(174,136,111,0.5)]"
                  >
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </motion.div>

                  <h2
                    id="assessment-title"
                    ref={successRef}
                    tabIndex={-1}
                    className="mt-5 font-display text-[28px] font-medium leading-tight tracking-[-0.04em] text-cream"
                  >
                    You’re on the list.
                  </h2>
                  <p id="assessment-copy" className="mt-3 text-[12.5px] leading-relaxed text-muted">
                    We’ll send your intake link to{' '}
                    <span className="text-cream/85">{email || 'your inbox'}</span> within one
                    working day. Your 7-day readout starts the moment it’s complete.
                  </p>

                  <div className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                    <p className="text-[9px] uppercase tracking-[0.16em] text-faint">What happens next</p>
                    <ol className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-muted">
                      <li>01 · A five-minute intake, reviewed by a clinician.</li>
                      <li>02 · Your at-home panel ships within 48 hours.</li>
                      <li>03 · Your first Bio-Age readout lands seven days later.</li>
                    </ol>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 h-11 w-full rounded-xl border border-white/[0.12] bg-white/[0.04] text-[12.5px] font-medium text-cream/80 transition-colors hover:border-white/[0.2] hover:bg-white/[0.06] hover:text-cream"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
