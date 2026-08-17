import type { ReactNode } from 'react'
import { HexMark, HexProgress } from './Hexagon'
import { fa } from '../lib/fa'

// ─────────────────────────────────────────────────────────────────
// پوسته‌ی مشترک صفحات آزمون: سربرگ چسبان با نشان، عنوان بخش و
// نوار پیشرفت. شش‌ضلعی سربرگ با پیشرفت کاربر پر می‌شود.
// ─────────────────────────────────────────────────────────────────

export function Header({
  section,
  step,
  totalSteps,
  progress,
}: {
  section: string
  step: number
  totalSteps: number
  progress: number
}) {
  const pct = Math.round(progress * 100)
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center gap-4 px-5 py-3 sm:px-8">
        <HexProgress filled={step} total={totalSteps} className="h-9 w-9 shrink-0 text-ink" />

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <p className="truncate text-[0.9rem] font-semibold text-ink">{section}</p>
            <p className="num shrink-0 text-xs text-slate">
              گام {fa(step)} از {fa(totalSteps)}
            </p>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <div
              className="h-1 flex-1 overflow-hidden rounded-full bg-paper-2"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="پیشرفت آزمون"
            >
              <div
                className="h-full rounded-full bg-saffron transition-[width] duration-500 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="num w-9 shrink-0 text-left text-[0.7rem] tabular-nums text-slate">
              {fa(pct)}٪
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}

export function Page({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-3xl px-5 pb-28 pt-8 sm:px-8 sm:pt-12">{children}</div>
}

export function SectionIntro({
  eyebrow,
  title,
  lead,
  meta,
  children,
  onStart,
  startLabel = 'شروع این بخش',
}: {
  eyebrow: string
  title: string
  lead: string
  meta?: ReactNode
  children?: ReactNode
  onStart: () => void
  startLabel?: string
}) {
  return (
    <div className="min-h-dvh bg-ink text-paper">
      <div className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-16 sm:px-8">
        <HexMark className="mb-9 h-9 w-9 text-saffron" />
        <p className="eyebrow text-saffron">{eyebrow}</p>
        <h1 className="display mt-3 text-4xl font-bold sm:text-[2.75rem]">{title}</h1>
        <p className="mt-5 max-w-xl text-[1.05rem] leading-[1.85] text-paper/75">{lead}</p>
        {meta && <div className="mt-8">{meta}</div>}
        {children}
        <div className="mt-10">
          <button
            onClick={onStart}
            className="rounded-full bg-saffron px-8 py-3.5 text-[0.95rem] font-bold text-ink transition hover:bg-saffron-deep focus-visible:outline-paper"
          >
            {startLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

/** نوار پایینی ثابت برای دکمه‌های ناوبری */
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        {children}
      </div>
    </div>
  )
}

export function PrimaryButton({
  children,
  disabled,
  onClick,
}: {
  children: ReactNode
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="rounded-full bg-ink px-7 py-3 text-[0.92rem] font-bold text-paper transition enabled:hover:bg-ink-3 disabled:cursor-not-allowed disabled:bg-line disabled:text-slate-2"
    >
      {children}
    </button>
  )
}

export function GhostButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="rounded-full px-4 py-3 text-[0.9rem] font-semibold text-slate transition hover:text-ink"
    >
      {children}
    </button>
  )
}
