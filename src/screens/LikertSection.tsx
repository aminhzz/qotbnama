import { useState } from 'react'
import type { LikertItem } from '../types'
import { LikertPage, type ScalePoint } from '../components/LikertPage'
import { ActionBar, GhostButton, Header, Page, PrimaryButton, SectionIntro } from '../components/Shell'
import { fa } from '../lib/fa'

// ─────────────────────────────────────────────────────────────────
// اجرای هر بخش لیکرتی: معرفی، سپس صفحه‌های چند‌آیتمی.
// رفتن به صفحه‌ی بعد فقط وقتی ممکن است که همه‌ی آیتم‌های صفحه
// جواب داشته باشند — نیم‌رخ ناقص، تحلیل را بی‌اعتبار می‌کند.
// ─────────────────────────────────────────────────────────────────

export function LikertSection({
  eyebrow,
  title,
  lead,
  note,
  prompt,
  items,
  scale,
  perPage,
  answers,
  onAnswer,
  onFinish,
  step,
  totalSteps,
  baseProgress,
  progressSpan,
  anchors,
}: {
  eyebrow: string
  title: string
  lead: string
  note?: string
  prompt: string
  items: LikertItem[]
  scale: ScalePoint[]
  perPage: number
  anchors?: { low: string; high: string }
  answers: Record<string, number>
  onAnswer: (id: string, value: number) => void
  onFinish: () => void
  step: number
  totalSteps: number
  /** پیشرفت کلی در ابتدای این بخش، ۰ تا ۱ */
  baseProgress: number
  /** سهم این بخش از پیشرفت کلی */
  progressSpan: number
}) {
  const [started, setStarted] = useState(false)
  const [page, setPage] = useState(0)

  const pageCount = Math.ceil(items.length / perPage)
  const start = page * perPage
  const slice = items.slice(start, start + perPage)
  const allAnswered = slice.every((i) => typeof answers[i.id] === 'number')
  const isLast = page === pageCount - 1

  if (!started) {
    return (
      <SectionIntro
        eyebrow={eyebrow}
        title={title}
        lead={lead}
        onStart={() => setStarted(true)}
        meta={
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-paper/12 bg-paper/12">
            <div className="bg-ink px-5 py-4">
              <dt className="eyebrow text-paper/45">تعداد سؤال</dt>
              <dd className="num mt-1.5 text-2xl font-bold">{fa(items.length)}</dd>
            </div>
            <div className="bg-ink px-5 py-4">
              <dt className="eyebrow text-paper/45">زمان تقریبی</dt>
              <dd className="num mt-1.5 text-2xl font-bold">
                {fa(Math.max(2, Math.round((items.length * 8) / 60)))} دقیقه
              </dd>
            </div>
          </dl>
        }
      >
        {note && <p className="mt-7 max-w-xl text-sm leading-[1.85] text-saffron/85">{note}</p>}
      </SectionIntro>
    )
  }

  const answeredCount = items.filter((i) => typeof answers[i.id] === 'number').length
  const progress = baseProgress + (answeredCount / items.length) * progressSpan

  return (
    <>
      <Header section={title} step={step} totalSteps={totalSteps} progress={progress} />

      <Page>
        <div className="mb-7">
          <p className="eyebrow text-saffron-deep">
            صفحه {fa(page + 1)} از {fa(pageCount)}
          </p>
          <h2 className="display mt-2.5 text-xl font-bold leading-snug sm:text-2xl">{prompt}</h2>
        </div>

        <LikertPage
          items={slice}
          scale={scale}
          answers={answers}
          onAnswer={onAnswer}
          startIndex={start}
          totalItems={items.length}
          anchors={anchors}
        />
      </Page>

      <ActionBar>
        {page > 0 ? (
          <GhostButton onClick={() => setPage((p) => p - 1)}>صفحه‌ی قبل</GhostButton>
        ) : (
          <span className="text-xs text-slate-2">
            {allAnswered ? '' : 'به همه‌ی سؤال‌های این صفحه جواب بده'}
          </span>
        )}
        <PrimaryButton
          disabled={!allAnswered}
          onClick={() => (isLast ? onFinish() : setPage((p) => p + 1))}
        >
          {isLast ? 'پایان این بخش' : 'ادامه'}
        </PrimaryButton>
      </ActionBar>
    </>
  )
}
