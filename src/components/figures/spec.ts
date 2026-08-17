// ─────────────────────────────────────────────────────────────────
// زبان توصیف شکل — همه‌ی شکل‌های آزمون استعداد با همین چند اولیه
// ساخته می‌شوند تا کل باتری یک زبان بصری واحد داشته باشد.
// مختصات در فضای ۱۰۰×۱۰۰ تعریف می‌شوند.
// ─────────────────────────────────────────────────────────────────

export type Paint = 'none' | 'solid' | 'half' | 'grid'

export type Prim =
  | { t: 'circle'; cx: number; cy: number; r: number; fill?: Paint; w?: number; dash?: boolean }
  | {
      t: 'rect'
      x: number
      y: number
      w: number
      h: number
      rx?: number
      rot?: number
      fill?: Paint
      sw?: number
      dash?: boolean
    }
  | { t: 'poly'; pts: Array<[number, number]>; fill?: Paint; sw?: number; open?: boolean; rot?: number; ox?: number; oy?: number }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; sw?: number; dash?: boolean }
  | { t: 'arc'; cx: number; cy: number; r: number; from: number; to: number; sw?: number; arrow?: boolean }
  | { t: 'arrow'; x1: number; y1: number; x2: number; y2: number; sw?: number }
  | { t: 'gear'; cx: number; cy: number; r: number; teeth?: number; fill?: Paint }
  | { t: 'ground'; x: number; y: number; w: number }
  | { t: 'text'; x: number; y: number; s: string; size?: number; anchor?: 'start' | 'middle' | 'end' }
  /** چند اولیه که با هم، حول مرکز قاب (۵۰،۵۰) می‌چرخند */
  | { t: 'group'; rot: number; prims: Prim[] }

export interface FigureSpec {
  prims: Prim[]
  /** نسبت ابعاد؛ پیش‌فرض مربع */
  h?: number
}

// ── سازنده‌های کمکی ──────────────────────────────────────────────

export const circle = (cx: number, cy: number, r: number, fill: Paint = 'none'): Prim => ({
  t: 'circle',
  cx,
  cy,
  r,
  fill,
})

export const square = (cx: number, cy: number, s: number, fill: Paint = 'none', rot = 0): Prim => ({
  t: 'rect',
  x: cx - s / 2,
  y: cy - s / 2,
  w: s,
  h: s,
  rot,
  fill,
})

export const triangle = (cx: number, cy: number, s: number, fill: Paint = 'none', rot = 0): Prim => ({
  t: 'poly',
  pts: [
    [cx, cy - s / 2],
    [cx + s / 2, cy + s / 2],
    [cx - s / 2, cy + s / 2],
  ],
  fill,
  rot,
  ox: cx,
  oy: cy,
})

export const diamond = (cx: number, cy: number, s: number, fill: Paint = 'none', rot = 0): Prim => ({
  t: 'poly',
  pts: [
    [cx, cy - s / 2],
    [cx + s / 2, cy],
    [cx, cy + s / 2],
    [cx - s / 2, cy],
  ],
  fill,
  rot,
  ox: cx,
  oy: cy,
})

/** پیکان دم‌دار — برای آیتم‌های چرخش */
export const flag = (cx: number, cy: number, s: number, rot = 0, fill: Paint = 'solid'): Prim => ({
  t: 'poly',
  pts: [
    [cx - s * 0.4, cy - s * 0.5],
    [cx + s * 0.5, cy - s * 0.5],
    [cx + s * 0.15, cy],
    [cx + s * 0.5, cy + s * 0.5],
    [cx - s * 0.4, cy + s * 0.5],
    [cx - s * 0.4, cy + s * 0.15],
    [cx - s * 0.1, cy],
    [cx - s * 0.4, cy - s * 0.15],
  ],
  fill,
  rot,
  ox: cx,
  oy: cy,
})

/**
 * شکل مرکب از خانه‌های یک شبکه — برای آیتم‌های «چرخش یا قرینه؟».
 *
 * مهم: الگویی که به این تابع می‌دهید باید *دست‌وار* (chiral) باشد،
 * یعنی هیچ محور تقارنی نداشته باشد. اگر شکل حتی یک محور تقارن
 * (افقی، عمودی یا قطری) داشته باشد، «قرینه» با یکی از چرخش‌ها
 * یکی می‌شود و آیتم دو پاسخ درست پیدا می‌کند.
 */
export const polyomino = (
  rows: string[],
  rot = 0,
  mirror = false,
  cell = 20,
): Prim[] => {
  const h = rows.length
  const w = Math.max(...rows.map((r) => r.length))
  const ox = 50 - (w * cell) / 2
  const oy = 50 - (h * cell) / 2
  const out: Prim[] = []
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (rows[r][c] !== '#') continue
      const col = mirror ? w - 1 - c : c
      out.push({
        t: 'rect',
        x: ox + col * cell,
        y: oy + r * cell,
        w: cell,
        h: cell,
        fill: 'solid',
        sw: 0,
        rot: 0,
      })
    }
  }
  // چرخش کل شکل حول مرکز قاب
  return rot ? [{ t: 'group', rot, prims: out }] : out
}

export const fig = (...prims: Prim[]): FigureSpec => ({ prims })
