import { RIASEC_ORDER, type RiasecKey } from '../types'
import { RIASEC_LABEL } from '../scoring/riasec'

// ─────────────────────────────────────────────────────────────────
// شش‌ضلعی هالند — عنصر امضای این اپلیکیشن.
//
// این شکل تزئین نیست: نمودار خودِ نظریه‌ی هالند است. ترتیب رأس‌ها
// (R-I-A-S-E-C) معنا دارد — تیپ‌های مجاور به هم شبیه‌اند و تیپ‌های
// روبه‌رو در تضادند. همین شکل در سه نقش ظاهر می‌شود:
//   نشان   → لوگوی کوچک سربرگ
//   پیشرفت → رأس‌ها با تکمیل هر بخش رنگ می‌گیرند
//   نتیجه  → نیم‌رخ واقعی رغبت، با کد سه‌حرفی در مرکز
// ─────────────────────────────────────────────────────────────────

const HEX_COLOR: Record<RiasecKey, string> = {
  R: 'var(--color-r)',
  I: 'var(--color-i)',
  A: 'var(--color-a)',
  S: 'var(--color-s)',
  E: 'var(--color-e)',
  C: 'var(--color-c)',
}

/** رأس n‌اُم شش‌ضلعی، با شعاع دلخواه. رأس ۰ بالا و بقیه ساعتگرد. */
function vertex(i: number, r: number, cx = 50, cy = 50): [number, number] {
  const a = ((i * 60 - 90) * Math.PI) / 180
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}

const path = (r: number) =>
  RIASEC_ORDER.map((_, i) => vertex(i, r))
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(' ') + ' Z'

// ── نشان کوچک ───────────────────────────────────────────────────

export function HexMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d={path(42)} fill="none" stroke="currentColor" strokeWidth={7} strokeLinejoin="round" />
      <path d={path(16)} fill="currentColor" />
    </svg>
  )
}

// ── حالت پیشرفت ─────────────────────────────────────────────────

export function HexProgress({
  filled,
  total,
  className = '',
}: {
  filled: number
  total: number
  className?: string
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d={path(42)} fill="none" stroke="currentColor" strokeWidth={5} strokeLinejoin="round" opacity={0.28} />
      {RIASEC_ORDER.map((k, i) => {
        const [x, y] = vertex(i, 42)
        const on = i < Math.round((filled / total) * 6)
        return (
          <circle
            key={k}
            cx={x}
            cy={y}
            r={on ? 11 : 7}
            fill={on ? HEX_COLOR[k] : 'currentColor'}
            opacity={on ? 1 : 0.3}
            style={{ transition: 'r 400ms cubic-bezier(.2,.8,.2,1), opacity 400ms' }}
          />
        )
      })}
    </svg>
  )
}

// ── حالت نتیجه ──────────────────────────────────────────────────

export function HexProfile({
  pct,
  code,
  showCode = true,
  className = '',
}: {
  pct: Record<RiasecKey, number>
  code?: string
  showCode?: boolean
  className?: string
}) {
  const R_MAX = 40
  const R_MIN = 9
  const radius = (k: RiasecKey) => R_MIN + (Math.max(0, Math.min(100, pct[k])) / 100) * (R_MAX - R_MIN)

  const profile =
    RIASEC_ORDER.map((k, i) => vertex(i, radius(k)))
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
      .join(' ') + ' Z'

  return (
    <svg viewBox="-8 -14 116 128" className={className} role="img" aria-label={`نیم‌رخ رغبت${code ? `، کد ${code}` : ''}`}>
      {/* حلقه‌های راهنما */}
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <path
          key={f}
          d={path(R_MIN + f * (R_MAX - R_MIN))}
          fill="none"
          stroke="currentColor"
          strokeWidth={0.7}
          opacity={0.16}
        />
      ))}
      {/* شعاع‌ها */}
      {RIASEC_ORDER.map((k, i) => {
        const [x, y] = vertex(i, R_MAX)
        return <line key={k} x1={50} y1={50} x2={x} y2={y} stroke="currentColor" strokeWidth={0.7} opacity={0.16} />
      })}

      {/* چندضلعی نیم‌رخ */}
      <path d={profile} fill="var(--color-saffron)" fillOpacity={0.2} stroke="var(--color-saffron)" strokeWidth={2.2} strokeLinejoin="round" />

      {/* رأس‌های رنگی و برچسب‌ها */}
      {RIASEC_ORDER.map((k, i) => {
        const [px, py] = vertex(i, radius(k))
        const [lx, ly] = vertex(i, R_MAX + 12)
        return (
          <g key={k}>
            <circle cx={px} cy={py} r={3.6} fill={HEX_COLOR[k]} />
            <text
              x={lx}
              y={ly}
              fontSize={9}
              fontWeight={800}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={HEX_COLOR[k]}
              style={{ fontFamily: 'var(--font-data)' }}
            >
              {k}
            </text>
            <title>{`${RIASEC_LABEL[k]} — ${Math.round(pct[k])}`}</title>
          </g>
        )
      })}

      {showCode && code && (
        <text
          x={50}
          y={50}
          fontSize={17}
          fontWeight={800}
          textAnchor="middle"
          dominantBaseline="central"
          fill="currentColor"
          style={{ fontFamily: 'var(--font-data)', letterSpacing: '0.06em' }}
        >
          {code}
        </text>
      )}
    </svg>
  )
}

export { HEX_COLOR }
