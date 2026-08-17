import { useEffect } from 'react'
import type { LikertItem } from '../types'
import { fa } from '../lib/fa'

// ─────────────────────────────────────────────────────────────────
// صفحه‌ی آیتم‌های لیکرتی — چند آیتم در هر صفحه.
//
// چرا چند آیتم و نه یکی؟ این مجموعه حدود ۱۴۰ آیتم لیکرتی دارد.
// تک‌سؤالی نشان دادنشان، آزمون را بی‌پایان جلوه می‌دهد و نرخ رها
// کردن را بالا می‌برد. گروه‌های ۸تایی ریتم قابل تحمل می‌سازند.
// ─────────────────────────────────────────────────────────────────

export interface ScalePoint {
  value: number
  label: string
}

export function LikertPage({
  items,
  scale,
  answers,
  onAnswer,
  startIndex,
  totalItems,
  compact = false,
  anchors,
}: {
  items: LikertItem[]
  scale: ScalePoint[]
  answers: Record<string, number>
  onAnswer: (id: string, value: number) => void
  startIndex: number
  totalItems: number
  compact?: boolean
  /**
   * وقتی مقیاس بیش از ۵ درجه دارد (مثل CDDQ با ۹ درجه)، برچسب هر
   * درجه جا نمی‌شود. در این حالت فقط عدد نشان داده می‌شود و معنای
   * دو سر مقیاس بالای ردیف می‌آید.
   */
  anchors?: { low: string; high: string }
}) {
  // هر صفحه‌ی تازه از بالای خودِ صفحه شروع شود.
  // اسکرول به ابتدای فهرست آیتم‌ها کافی نیست: صورت سؤال بالای فهرست
  // است و زیر سربرگ چسبان پنهان می‌ماند.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [startIndex])

  return (
    <div>
      <ol className="space-y-3">
        {items.map((item, i) => {
          const n = startIndex + i + 1
          const picked = answers[item.id]
          return (
            <li
              key={item.id}
              className={`sheet rounded-2xl transition-colors ${
                picked === undefined ? '' : 'border-line/60 bg-paper-2/40'
              } ${compact ? 'px-5 py-4' : 'px-5 py-5 sm:px-7 sm:py-6'}`}
            >
              <div className="flex items-start gap-3">
                <span className="num mt-0.5 w-10 shrink-0 text-xs font-semibold text-slate-2">
                  {fa(n)}/{fa(totalItems)}
                </span>
                <p className="flex-1 text-[1.02rem] font-medium leading-[1.7] text-ink">
                  {item.text}
                </p>
              </div>

              <fieldset className="mt-4">
                <legend className="sr-only">{item.text}</legend>

                {anchors && (
                  <div className="mb-2 flex justify-between gap-4 text-[0.72rem] font-semibold text-slate-2">
                    <span>{anchors.low}</span>
                    <span className="text-left">{anchors.high}</span>
                  </div>
                )}

                <div className={anchors ? 'flex gap-1' : 'flex gap-1.5'}>
                  {scale.map((pt) => {
                    const on = picked === pt.value
                    return (
                      <label
                        key={pt.value}
                        title={pt.label}
                        className={`group flex flex-1 cursor-pointer flex-col items-center justify-end rounded-xl border text-center transition ${
                          anchors ? 'gap-0 px-0 py-2.5' : 'gap-1.5 px-1 py-2.5'
                        } ${
                          on
                            ? 'border-ink bg-ink text-paper'
                            : 'border-line bg-paper text-slate hover:border-slate-2 hover:bg-paper-2'
                        }`}
                      >
                        <input
                          type="radio"
                          name={item.id}
                          value={pt.value}
                          checked={on}
                          onChange={() => onAnswer(item.id, pt.value)}
                          className="sr-only"
                        />
                        {anchors ? (
                          <span className="num text-[0.85rem] font-bold">{fa(pt.value)}</span>
                        ) : (
                          <>
                            <span
                              className={`block h-1.5 w-1.5 rounded-full transition ${
                                on ? 'bg-saffron' : 'bg-line group-hover:bg-slate-2'
                              }`}
                            />
                            <span className="text-[0.72rem] font-semibold leading-tight sm:text-[0.78rem]">
                              {pt.label}
                            </span>
                          </>
                        )}
                        <span className="sr-only">{pt.label}</span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
