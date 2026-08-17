import { useId } from 'react'
import type { FigureSpec, Paint, Prim } from './spec'

// ─────────────────────────────────────────────────────────────────
// رندرکننده‌ی واحد همه‌ی شکل‌های آزمون استعداد.
// خط‌ها با currentColor کشیده می‌شوند تا شکل در هر زمینه‌ای بخواند.
// ─────────────────────────────────────────────────────────────────

const STROKE = 2.4

function paintOf(p: Paint | undefined, half: string, grid: string): string {
  switch (p) {
    case 'solid':
      return 'currentColor'
    case 'half':
      return `url(#${half})`
    case 'grid':
      return `url(#${grid})`
    default:
      return 'none'
  }
}

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}

function gearPath(cx: number, cy: number, r: number, teeth: number): string {
  const inner = r * 0.82
  const step = 360 / teeth
  let d = ''
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step
    const pts = [
      polar(cx, cy, inner, a0),
      polar(cx, cy, r, a0 + step * 0.18),
      polar(cx, cy, r, a0 + step * 0.42),
      polar(cx, cy, inner, a0 + step * 0.6),
      polar(cx, cy, inner, a0 + step),
    ]
    d += (i === 0 ? `M ${pts[0][0]} ${pts[0][1]}` : '') + pts.slice(1).map(([x, y]) => ` L ${x} ${y}`).join('')
  }
  return d + ' Z'
}

function arcPath(cx: number, cy: number, r: number, from: number, to: number): string {
  const [x1, y1] = polar(cx, cy, r, from)
  const [x2, y2] = polar(cx, cy, r, to)
  const large = Math.abs(to - from) > 180 ? 1 : 0
  const sweep = to > from ? 1 : 0
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} ${sweep} ${x2} ${y2}`
}

export function Figure({
  spec,
  className = '',
  title,
}: {
  spec: FigureSpec
  className?: string
  title?: string
}) {
  const uid = useId().replace(/:/g, '')
  const half = `h-${uid}`
  const grid = `g-${uid}`
  const head = `a-${uid}`
  const paint = (p?: Paint) => paintOf(p, half, grid)

  function render(p: Prim, i: number) {
    switch (p.t) {
      case 'circle':
        return (
          <circle
            key={i}
            cx={p.cx}
            cy={p.cy}
            r={p.r}
            fill={paint(p.fill)}
            stroke="currentColor"
            strokeWidth={p.w ?? STROKE}
            strokeDasharray={p.dash ? '5 4' : undefined}
          />
        )
      case 'rect':
        return (
          <rect
            key={i}
            x={p.x}
            y={p.y}
            width={p.w}
            height={p.h}
            rx={p.rx}
            fill={paint(p.fill)}
            stroke="currentColor"
            strokeWidth={p.sw ?? STROKE}
            strokeDasharray={p.dash ? '5 4' : undefined}
            transform={p.rot ? `rotate(${p.rot} ${p.x + p.w / 2} ${p.y + p.h / 2})` : undefined}
          />
        )
      case 'poly': {
        const d = p.pts.map(([x, y]) => `${x},${y}`).join(' ')
        const cx = p.ox ?? p.pts.reduce((s, q) => s + q[0], 0) / p.pts.length
        const cy = p.oy ?? p.pts.reduce((s, q) => s + q[1], 0) / p.pts.length
        const Tag = p.open ? 'polyline' : 'polygon'
        return (
          <Tag
            key={i}
            points={d}
            fill={p.open ? 'none' : paint(p.fill)}
            stroke="currentColor"
            strokeWidth={p.sw ?? STROKE}
            strokeLinejoin="round"
            transform={p.rot ? `rotate(${p.rot} ${cx} ${cy})` : undefined}
          />
        )
      }
      case 'line':
        return (
          <line
            key={i}
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            stroke="currentColor"
            strokeWidth={p.sw ?? STROKE}
            strokeLinecap="round"
            strokeDasharray={p.dash ? '5 4' : undefined}
          />
        )
      case 'arc':
        return (
          <path
            key={i}
            d={arcPath(p.cx, p.cy, p.r, p.from, p.to)}
            fill="none"
            stroke="currentColor"
            strokeWidth={p.sw ?? STROKE}
            strokeLinecap="round"
            markerEnd={p.arrow ? `url(#${head})` : undefined}
          />
        )
      case 'arrow':
        return (
          <line
            key={i}
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            stroke="currentColor"
            strokeWidth={p.sw ?? STROKE}
            strokeLinecap="round"
            markerEnd={`url(#${head})`}
          />
        )
      case 'gear':
        return (
          <g key={i}>
            <path
              d={gearPath(p.cx, p.cy, p.r, p.teeth ?? 12)}
              fill={paint(p.fill ?? 'none')}
              stroke="currentColor"
              strokeWidth={STROKE}
              strokeLinejoin="round"
            />
            <circle
              cx={p.cx}
              cy={p.cy}
              r={p.r * 0.26}
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE}
            />
          </g>
        )
      case 'ground': {
        const n = Math.max(3, Math.round(p.w / 7))
        return (
          <g key={i}>
            <line
              x1={p.x}
              y1={p.y}
              x2={p.x + p.w}
              y2={p.y}
              stroke="currentColor"
              strokeWidth={STROKE}
            />
            {Array.from({ length: n }, (_, k) => {
              const x = p.x + (k * p.w) / n + 2
              return (
                <line
                  key={k}
                  x1={x}
                  y1={p.y}
                  x2={x - 5}
                  y2={p.y + 6}
                  stroke="currentColor"
                  strokeWidth={1.6}
                />
              )
            })}
          </g>
        )
      }
      case 'group':
        return (
          <g key={i} transform={`rotate(${p.rot} 50 50)`}>
            {p.prims.map(render)}
          </g>
        )
      case 'text':
        return (
          <text
            key={i}
            x={p.x}
            y={p.y}
            fontSize={p.size ?? 13}
            fontWeight={700}
            textAnchor={p.anchor ?? 'middle'}
            fill="currentColor"
            dominantBaseline="middle"
            style={{ fontFamily: 'var(--font-data)' }}
          >
            {p.s}
          </text>
        )
    }
  }

  return (
    <svg
      viewBox={`0 0 100 ${spec.h ?? 100}`}
      className={className}
      role={title ? 'img' : 'presentation'}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <pattern id={half} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeWidth="2.6" />
        </pattern>
        <pattern id={grid} width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M 7 0 L 0 0 0 7" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </pattern>
        <marker id={head} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
        </marker>
      </defs>
      {spec.prims.map(render)}
    </svg>
  )
}
