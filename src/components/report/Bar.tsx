import { fa } from '../../lib/fa'

// ─────────────────────────────────────────────────────────────────
// نوارهای مقایسه‌ای گزارش.
// همه‌ی نمودارهای گزارش از همین دو شکل ساخته می‌شوند تا صفحه یک
// زبان بصری واحد داشته باشد و شش رنگ RIASEC تنها تأکید رنگی بمانند.
// ─────────────────────────────────────────────────────────────────

export function Bar({
  label,
  value,
  max = 100,
  color = 'var(--color-ink)',
  suffix = '',
  note,
  emphasis = false,
}: {
  label: string
  value: number
  max?: number
  color?: string
  suffix?: string
  note?: string
  emphasis?: boolean
}) {
  const w = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className="print-avoid-break">
      <div className="flex items-baseline justify-between gap-3">
        <span className={`text-[0.92rem] ${emphasis ? 'font-bold text-ink' : 'font-semibold text-ink/85'}`}>
          {label}
        </span>
        <span className="num shrink-0 text-[0.82rem] font-bold tabular-nums text-slate">
          {fa(Math.round(value))}
          {suffix}
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper-2">
        <div
          className="h-full rounded-full transition-[width] duration-700 ease-out"
          style={{ width: `${w}%`, background: color }}
        />
      </div>
      {note && <p className="mt-1.5 text-[0.8rem] leading-relaxed text-slate">{note}</p>}
    </div>
  )
}

/** نوار افقی با محور نه‌درجه‌ای CDDQ و آستانه‌ی پرچم */
export function ScaleBar({
  label,
  value,
  flag,
  threshold = 5.5,
}: {
  label: string
  value: number
  flag: boolean
  threshold?: number
}) {
  const w = (value / 9) * 100
  return (
    <div className="print-avoid-break">
      <div className="flex items-baseline justify-between gap-3">
        <span className={`text-[0.9rem] ${flag ? 'font-bold text-ink' : 'font-medium text-slate'}`}>
          {label}
        </span>
        <span
          className={`num shrink-0 text-[0.82rem] font-bold tabular-nums ${flag ? 'text-e' : 'text-slate-2'}`}
        >
          {fa(Math.round(value * 10) / 10)}
        </span>
      </div>
      <div className="relative mt-1.5 h-2 overflow-hidden rounded-full bg-paper-2">
        <div
          className="h-full rounded-full transition-[width] duration-700 ease-out"
          style={{ width: `${w}%`, background: flag ? 'var(--color-e)' : 'var(--color-slate)' }}
        />
        <div
          className="absolute inset-y-0 w-px bg-ink/25"
          style={{ insetInlineStart: `${(threshold / 9) * 100}%` }}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}
