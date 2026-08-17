import { useEffect, useRef, useState } from 'react'
import { clock } from '../lib/fa'

// ─────────────────────────────────────────────────────────────────
// تایمر خرده‌آزمون.
// از زمان مطلق پایان استفاده می‌کند نه شمارش تیک‌ها، تا اگر تب
// در پس‌زمینه برود و مرورگر تایمر را کند کند، زمان واقعی حفظ شود.
// ─────────────────────────────────────────────────────────────────

/**
 * شمارش معکوس.
 *
 * @param seconds  کل زمان
 * @param active   تا وقتی false باشد، ساعت اصلاً راه نمی‌افتد — تایمر
 *                 نباید هنگام خواندن دستورالعمل بسوزد
 * @param resetKey با تغییر این مقدار، تایمر از نو شروع می‌شود. لازم است
 *                 چون دو خرده‌آزمون می‌توانند زمان یکسان داشته باشند و
 *                 وابستگی به `seconds` به‌تنهایی آن‌ها را از هم تشخیص نمی‌دهد.
 */
export function useCountdown(
  seconds: number,
  active: boolean,
  resetKey: string | number,
  onExpire: () => void,
) {
  const [left, setLeft] = useState(seconds)
  const endAt = useRef(Date.now() + seconds * 1000)
  const fired = useRef(false)
  const expire = useRef(onExpire)
  expire.current = onExpire

  useEffect(() => {
    if (!active) {
      setLeft(seconds)
      fired.current = false
      return
    }

    endAt.current = Date.now() + seconds * 1000
    fired.current = false
    setLeft(seconds)

    const id = window.setInterval(() => {
      const remaining = Math.max(0, (endAt.current - Date.now()) / 1000)
      setLeft(remaining)
      if (remaining <= 0 && !fired.current) {
        fired.current = true
        window.clearInterval(id)
        expire.current()
      }
    }, 250)

    return () => window.clearInterval(id)
  }, [seconds, active, resetKey])

  return left
}

export function TimerPill({ left, total }: { left: number; total: number }) {
  const ratio = total > 0 ? left / total : 0
  const urgent = left <= 30
  const warn = left <= 60

  return (
    <div
      className={`flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 transition-colors ${
        urgent
          ? 'border-e/40 bg-e/10 text-e'
          : warn
            ? 'border-saffron-deep/40 bg-saffron/12 text-saffron-deep'
            : 'border-line bg-paper text-slate'
      }`}
      role="timer"
      aria-live={urgent ? 'assertive' : 'off'}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 -scale-x-100" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.22" />
        <circle
          cx="12"
          cy="12"
          r="10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 10}
          strokeDashoffset={2 * Math.PI * 10 * (1 - ratio)}
          transform="rotate(-90 12 12)"
          style={{ transition: 'stroke-dashoffset 250ms linear' }}
        />
      </svg>
      <span className="num text-sm font-bold tabular-nums">{clock(left)}</span>
    </div>
  )
}
