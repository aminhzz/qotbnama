import { useState } from 'react'
import { SUBTESTS } from '../data/aptitude'
import { Figure } from '../components/figures/Figure'
import { TimerPill, useCountdown } from '../components/Timer'
import { ActionBar, GhostButton, Header, Page, PrimaryButton } from '../components/Shell'
import { HexMark } from '../components/Hexagon'
import { fa, clock } from '../lib/fa'

// ─────────────────────────────────────────────────────────────────
// اجرای باتری استعداد.
//
// برخلاف بخش‌های لیکرتی، این‌جا هر سؤال جداگانه نشان داده می‌شود و
// هر خرده‌آزمون تایمر مستقل دارد. جابه‌جایی بین سؤال‌ها فقط درون
// همان خرده‌آزمون ممکن است؛ با تمام شدن زمان، خرده‌آزمون بسته
// می‌شود و برگشت به آن ممکن نیست.
// ─────────────────────────────────────────────────────────────────

type Phase = 'brief' | 'running' | 'done'

export function AptitudeScreen({
  answers,
  onAnswer,
  onFinish,
  step,
  totalSteps,
  baseProgress,
  progressSpan,
}: {
  answers: Record<string, number | null>
  onAnswer: (id: string, value: number | null) => void
  onFinish: () => void
  step: number
  totalSteps: number
  /** پیشرفت کلی در ابتدای این بخش، ۰ تا ۱ */
  baseProgress: number
  /** سهم این بخش از پیشرفت کلی */
  progressSpan: number
}) {
  const [subIndex, setSubIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('brief')
  const [itemIndex, setItemIndex] = useState(0)

  const subtest = SUBTESTS[subIndex]
  const item = subtest.items[itemIndex]

  // پیشرفت واقعی: چند سؤال از کل باتری پشت سر گذاشته شده
  const seen = SUBTESTS.slice(0, subIndex).reduce((s, t) => s + t.items.length, 0) + itemIndex + 1
  const totalItems = SUBTESTS.reduce((s, t) => s + t.items.length, 0)
  const progress = baseProgress + (seen / totalItems) * progressSpan

  function closeSubtest() {
    // هر سؤال بی‌پاسخ در این خرده‌آزمون، صریحاً «بی‌پاسخ» ثبت می‌شود
    for (const it of subtest.items) {
      if (answers[it.id] === undefined) onAnswer(it.id, null)
    }
    setPhase('done')
  }

  // تایمر فقط در فاز اجرا می‌شمارد و با هر خرده‌آزمون از نو شروع می‌شود
  const left = useCountdown(subtest.seconds, phase === 'running', subtest.key, closeSubtest)

  function nextSubtest() {
    if (subIndex === SUBTESTS.length - 1) {
      onFinish()
      return
    }
    setSubIndex((i) => i + 1)
    setItemIndex(0)
    setPhase('brief')
  }

  // ── معرفی خرده‌آزمون ──────────────────────────────────────────
  if (phase === 'brief') {
    return (
      <div className="min-h-dvh bg-ink text-paper">
        <div className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-16 sm:px-8">
          <HexMark className="mb-8 h-8 w-8 text-saffron" />
          <p className="eyebrow text-saffron">
            خرده‌آزمون {fa(subIndex + 1)} از {fa(SUBTESTS.length)}
          </p>
          <h1 className="display mt-3 text-4xl font-bold">{subtest.title}</h1>
          <p className="mt-3 text-[1.05rem] text-paper/70">{subtest.measures}</p>

          <p className="mt-8 max-w-xl leading-[1.85] text-paper/75">{subtest.instructions}</p>

          <dl className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-paper/12 bg-paper/12">
            <div className="bg-ink px-5 py-4">
              <dt className="eyebrow text-paper/45">تعداد سؤال</dt>
              <dd className="num mt-1.5 text-2xl font-bold">{fa(subtest.items.length)}</dd>
            </div>
            <div className="bg-ink px-5 py-4">
              <dt className="eyebrow text-paper/45">زمان</dt>
              <dd className="num mt-1.5 text-2xl font-bold">{clock(subtest.seconds)}</dd>
            </div>
          </dl>

          <p className="mt-6 text-sm leading-relaxed text-saffron/85">
            به‌محض زدن دکمه، تایمر شروع می‌شود. تا وقتی زمان باقی است می‌توانی بین سؤال‌های همین
            خرده‌آزمون جلو و عقب بروی — اما بعد از پایان زمان، برگشت ممکن نیست.
          </p>

          <div className="mt-9">
            <button
              onClick={() => setPhase('running')}
              className="rounded-full bg-saffron px-8 py-3.5 text-[0.95rem] font-bold text-ink transition hover:bg-saffron-deep focus-visible:outline-paper"
            >
              شروع {subtest.title}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── پایان خرده‌آزمون ──────────────────────────────────────────
  if (phase === 'done') {
    const answered = subtest.items.filter((it) => typeof answers[it.id] === 'number').length
    const last = subIndex === SUBTESTS.length - 1
    return (
      <div className="min-h-dvh bg-ink text-paper">
        <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-6 py-16">
          <p className="eyebrow text-saffron">خرده‌آزمون تمام شد</p>
          <h2 className="display mt-3 text-3xl font-bold">{subtest.title}</h2>
          <p className="num mt-6 text-[1.05rem] text-paper/70">
            به {fa(answered)} سؤال از {fa(subtest.items.length)} سؤال پاسخ دادی.
          </p>
          {answered < subtest.items.length && (
            <p className="mt-3 text-sm leading-relaxed text-paper/55">
              سؤال‌های بی‌پاسخ نادرست حساب نمی‌شوند، اما در گزارش ذکر می‌شود که چند سؤال جا مانده
              است.
            </p>
          )}
          <div className="mt-9">
            <button
              onClick={nextSubtest}
              className="rounded-full bg-saffron px-8 py-3.5 text-[0.95rem] font-bold text-ink transition hover:bg-saffron-deep focus-visible:outline-paper"
            >
              {last ? 'ادامه به بخش بعدی' : `خرده‌آزمون بعدی: ${SUBTESTS[subIndex + 1].title}`}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── اجرای سؤال ───────────────────────────────────────────────
  const picked = answers[item.id]
  const isLastItem = itemIndex === subtest.items.length - 1
  const visual = Boolean(item.optionFigures)

  return (
    <>
      <Header
        section={`${subtest.title} — سؤال ${fa(itemIndex + 1)} از ${fa(subtest.items.length)}`}
        step={step}
        totalSteps={totalSteps}
        progress={progress}
      />

      <Page>
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex gap-1.5">
            {subtest.items.map((it, i) => (
              <button
                key={it.id}
                onClick={() => setItemIndex(i)}
                aria-label={`رفتن به سؤال ${fa(i + 1)}`}
                aria-current={i === itemIndex}
                className={`h-1.5 w-7 rounded-full transition ${
                  i === itemIndex
                    ? 'bg-ink'
                    : typeof answers[it.id] === 'number'
                      ? 'bg-saffron'
                      : 'bg-line hover:bg-slate-2'
                }`}
              />
            ))}
          </div>
          <TimerPill left={left} total={subtest.seconds} />
        </div>

        <div className="sheet rounded-3xl px-6 py-7 sm:px-9 sm:py-9">
          <p className="text-[1.1rem] font-semibold leading-[1.8] text-ink">{item.prompt}</p>

          {/* فریم‌های صورت سؤال */}
          {item.stem && (
            <div
              className={`mt-7 flex flex-wrap items-center gap-3 ${
                item.stem.length > 1 ? 'justify-start' : 'justify-center'
              }`}
              dir="ltr"
            >
              {item.stem.map((f, i) => (
                <Figure
                  key={i}
                  spec={f}
                  className={`text-ink ${item.stem!.length > 1 ? 'h-20 w-20 sm:h-24 sm:w-24' : 'h-44 w-44 sm:h-52 sm:w-52'}`}
                />
              ))}
              {item.stemQuery && (
                <div className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-slate-2 sm:h-24 sm:w-24">
                  <span className="num text-3xl font-bold text-slate-2">؟</span>
                </div>
              )}
            </div>
          )}

          {/* گزینه‌ها */}
          <div className={`mt-8 ${visual ? 'grid grid-cols-2 gap-3 sm:grid-cols-4' : 'space-y-2.5'}`}>
            {item.options.map((label, i) => {
              const on = picked === i
              return (
                <label
                  key={i}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 transition ${
                    visual ? 'flex-col p-3' : 'px-5 py-3.5'
                  } ${on ? 'border-ink bg-ink/[0.04]' : 'border-line hover:border-slate-2 hover:bg-paper-2/60'}`}
                >
                  <input
                    type="radio"
                    name={item.id}
                    checked={on}
                    onChange={() => onAnswer(item.id, i)}
                    className="sr-only"
                  />
                  <span
                    className={`num flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                      on ? 'bg-ink text-paper' : 'bg-paper-2 text-slate'
                    }`}
                  >
                    {fa(i + 1)}
                  </span>
                  {visual ? (
                    <>
                      <Figure spec={item.optionFigures![i]} className="h-24 w-24 text-ink" />
                      <span className="sr-only">{label}</span>
                    </>
                  ) : (
                    <span className="flex-1 text-[0.98rem] font-medium leading-relaxed text-ink">
                      {label}
                    </span>
                  )}
                </label>
              )
            })}
          </div>
        </div>
      </Page>

      <ActionBar>
        {itemIndex > 0 ? (
          <GhostButton onClick={() => setItemIndex((i) => i - 1)}>سؤال قبل</GhostButton>
        ) : (
          <span />
        )}
        {isLastItem ? (
          <PrimaryButton onClick={closeSubtest}>پایان این خرده‌آزمون</PrimaryButton>
        ) : (
          <PrimaryButton onClick={() => setItemIndex((i) => i + 1)}>سؤال بعد</PrimaryButton>
        )}
      </ActionBar>
    </>
  )
}
