import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, RotateCcw, X } from 'lucide-react'
import { quizQuestions, type QuizQuestion } from '../data/chapter3'
import { useLocale, ui } from '../i18n'
import { SectionHeading } from './SectionHeading'

const REVIEW_HREF: Record<string, string> = {
  q1: '#layers',
  q2: '#layers',
  q3: '#tcpip',
  q4: '#encapsulation',
  q5: '#layers',
}

export function KnowledgeCheck() {
  const { t } = useLocale()
  const [answers, setAnswers] = useState<Array<number | null>>(() => quizQuestions.map(() => null))

  const answered = answers.filter((answer) => answer !== null).length
  const score = answers.reduce<number>(
    (total, answer, index) => total + (answer === quizQuestions[index].answer ? 1 : 0),
    0,
  )
  const complete = answered === quizQuestions.length

  const choose = (questionIndex: number, optionIndex: number) => {
    if (answers[questionIndex] !== null) return
    setAnswers((current) => current.map((value, index) => (index === questionIndex ? optionIndex : value)))
  }

  const reset = () => setAnswers(quizQuestions.map(() => null))

  return (
    <section id="check" className="relative border-t border-white/[0.06] py-20 lg:py-28">
      <div className="shell">
        <SectionHeading eyebrow={t(ui.check.eyebrow)} title={t(ui.check.title)} lead={t(ui.check.lead)} />

        <div className="mt-9 flex flex-col gap-3 rounded-2xl border border-white/[0.09] bg-white/[0.022] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-sand/20 bg-sand/[0.06]">
              <span className="font-display text-[18px] font-medium text-shell">
                {answered}
                <span className="text-[10px] text-faint">/5</span>
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[8px] font-semibold uppercase tracking-[0.14em] text-faint">
                  {t(ui.check.progress)}
                </span>
                <span className="font-mono text-[8px] text-sand/65">{Math.round((answered / 5) * 100)}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  className="h-full rounded-full bg-[linear-gradient(90deg,#ae886f,#93c9c2)]"
                  initial={false}
                  animate={{ width: `${(answered / 5) * 100}%` }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-5 border-t border-white/[0.06] pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
            <div>
              <span className="text-[8px] uppercase tracking-[0.14em] text-faint">{t(ui.check.score)}</span>
              <p className="mt-1 font-display text-[20px] font-medium leading-none text-signal/85">{score}</p>
            </div>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.03] px-2.5 text-[9px] font-medium text-cream/60 transition-colors hover:border-white/20 hover:text-cream"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              {t(ui.check.reset)}
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {quizQuestions.map((question, questionIndex) => (
            <QuestionCard
              key={question.id}
              question={question}
              index={questionIndex}
              selected={answers[questionIndex]}
              onChoose={(option) => choose(questionIndex, option)}
            />
          ))}
        </div>

        <AnimatePresence>
          {complete && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex flex-col gap-4 rounded-2xl border border-signal/20 bg-[linear-gradient(120deg,rgba(147,201,194,0.08),rgba(13,10,18,0.6))] p-5 sm:flex-row sm:items-center sm:justify-between"
              role="status"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-signal/30 bg-signal/[0.08]">
                  <span className="font-display text-[20px] font-medium text-signal">{score}/5</span>
                </div>
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-signal/65">
                    {t(ui.check.score)}
                  </p>
                  <p className="mt-1 max-w-[520px] text-[11px] leading-[1.65] text-cream/75">
                    {score === 5
                      ? t(ui.check.resultPerfect)
                      : score >= 3
                        ? t(ui.check.resultGood)
                        : t(ui.check.resultStart)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-signal/20 bg-signal/[0.06] px-3 text-[10px] font-medium text-signal/85 transition-colors hover:border-signal/35 hover:bg-signal/[0.1]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                {t(ui.check.reset)}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-4 text-center text-[8.5px] text-faint/55">{t(ui.check.note)}</p>
      </div>
    </section>
  )
}

type QuestionCardProps = {
  question: QuizQuestion
  index: number
  selected: number | null
  onChoose: (option: number) => void
}

function QuestionCard({ question, index, selected, onChoose }: QuestionCardProps) {
  const { t } = useLocale()
  const answered = selected !== null
  const isCorrect = selected === question.answer

  return (
    <article className="rounded-2xl border border-white/[0.08] bg-white/[0.022] p-4 sm:p-5">
      <div className="flex gap-3">
        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/[0.09] bg-white/[0.025] font-mono text-[8.5px] text-sand/70">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[7.5px] uppercase tracking-[0.14em] text-faint">
              {t(ui.check.question).replace('{n}', String(index + 1))}
            </span>
            {answered && (
              <span className={`inline-flex items-center gap-1 text-[8px] font-medium ${isCorrect ? 'text-signal/80' : 'text-[#d9a08e]'}`}>
                {isCorrect ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                {isCorrect ? t(ui.check.correct) : t(ui.check.wrong)}
              </span>
            )}
          </div>
          <h3 className="mt-1.5 text-[12px] font-medium leading-[1.55] text-cream/85">{t(question.question)}</h3>

          <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {question.options.map((option, optionIndex) => {
              const correct = optionIndex === question.answer
              const chosen = optionIndex === selected
              const state = answered
                ? correct
                  ? 'border-signal/30 bg-signal/[0.06] text-cream/85'
                  : chosen
                    ? 'border-[#b96a5a]/35 bg-[#b96a5a]/[0.06] text-[#e2b0a2]'
                    : 'border-white/[0.06] bg-white/[0.012] text-faint/55'
                : 'border-white/[0.07] bg-white/[0.018] text-cream/65 hover:border-white/[0.16] hover:bg-white/[0.03]'

              return (
                <button
                  key={option.en}
                  type="button"
                  onClick={() => onChoose(optionIndex)}
                  disabled={answered}
                  aria-pressed={chosen}
                  className={`flex min-h-[38px] items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[9.5px] leading-[1.5] transition-colors disabled:cursor-default ${state}`}
                >
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border font-mono text-[8px] ${
                    answered && correct
                      ? 'border-signal/30 text-signal'
                      : answered && chosen
                        ? 'border-[#b96a5a]/30 text-[#e2b0a2]'
                        : 'border-white/[0.1] text-faint/65'
                  }`}>
                    {answered && correct ? <Check className="h-2.5 w-2.5" /> : answered && chosen ? <X className="h-2.5 w-2.5" /> : String.fromCharCode(65 + optionIndex)}
                  </span>
                  {t(option)}
                </button>
              )
            })}
          </div>

          <AnimatePresence initial={false}>
            {answered && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.018] p-3">
                  <p className="text-[8px] uppercase tracking-[0.14em] text-faint">
                    {t(ui.check.explanation)}
                  </p>
                  <p className="mt-1.5 text-[9.5px] leading-[1.65] text-cream/65">{t(question.explanation)}</p>
                  <div className="mt-2 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
                    <span className="text-[8px] text-faint/55">
                      {t(ui.check.correctAnswer)}: {String.fromCharCode(65 + question.answer)}
                    </span>
                    <a
                      href={REVIEW_HREF[question.id] ?? '#overview'}
                      className="inline-flex items-center gap-1 text-[8.5px] text-signal/70 transition-colors hover:text-signal"
                    >
                      {t(ui.check.review)}
                      <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  )
}
