import type { AbilityItem } from '../types'
import type { FigureSpec, Paint, Prim } from '../components/figures/spec'
import { circle, fig, flag, polyomino } from '../components/figures/spec'

// ─────────────────────────────────────────────────────────────────
// استدلال انتزاعی — ۶ سری شکلی
// هر سری ۳ فریم دارد و آزمودنی باید فریم چهارم را از میان ۴ گزینه
// انتخاب کند. قاعده‌ها از یک‌قاعده‌ای شروع و به دوقاعده‌ای می‌رسند.
// ─────────────────────────────────────────────────────────────────

/** قاب مربعی که همه‌ی فریم‌ها داخل آن کشیده می‌شوند */
const FRAME: Prim = { t: 'rect', x: 6, y: 6, w: 88, h: 88, rx: 6, sw: 2 }

/** n دایره در یک ردیف، وسط قاب */
function dots(n: number, fill: Paint = 'solid'): FigureSpec {
  const gap = 74 / (n + 1)
  return fig(FRAME, ...Array.from({ length: n }, (_, i) => circle(13 + gap * (i + 1), 50, 7, fill)))
}

/**
 * n دایره در شبکه‌ی حداکثر ۴تایی.
 * چیدن همه‌ی آن‌ها در یک ردیف باعث می‌شود از ۵ به بالا شکل‌ها به هم
 * بچسبند و شمردنشان ممکن نباشد — که آیتم را از کار می‌اندازد.
 */
function counted(n: number, fill: Paint): FigureSpec {
  const perRow = 4
  const rows = Math.ceil(n / perRow)
  const gap = 17
  const prims: Prim[] = [FRAME]
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / perRow)
    const c = i % perRow
    const inRow = Math.min(perRow, n - r * perRow)
    const x = 50 - (inRow * gap) / 2 + gap * (c + 0.5)
    const y = rows === 1 ? 50 : 50 + (r - (rows - 1) / 2) * 22
    prims.push(circle(x, y, 6.5, fill))
  }
  return { prims }
}

/** شکل «ال» سه‌خانه‌ای — بدون هیچ تقارن چرخشی، پس چرخش آن دیده می‌شود */
const L_TROMINO = ['#.', '#.', '##']
const lshape = (rot: number, cell: number): FigureSpec =>
  fig(FRAME, ...polyomino(L_TROMINO, rot, false, cell))

/** چندضلعی منتظم با n ضلع */
function ngon(n: number, fill: Paint = 'none'): FigureSpec {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = ((i * 360) / n - 90) * (Math.PI / 180)
    return [50 + 30 * Math.cos(a), 50 + 30 * Math.sin(a)] as [number, number]
  })
  return fig(FRAME, { t: 'poly', pts, fill })
}

/** دایره‌ی کوچک در یکی از چهار گوشه‌ی قاب */
function corner(pos: 0 | 1 | 2 | 3 | 4): FigureSpec {
  const spots: Array<[number, number]> = [
    [26, 26],
    [74, 26],
    [74, 74],
    [26, 74],
    [50, 50],
  ]
  const [cx, cy] = spots[pos]
  return fig(FRAME, { t: 'rect', x: 26, y: 26, w: 48, h: 48, sw: 2, dash: true }, circle(cx, cy, 9, 'solid'))
}

export const ABSTRACT_ITEMS: AbilityItem[] = [
  {
    id: 'ap_a1',
    subtest: 'abstract',
    prompt: 'شکل چهارم کدام است؟',
    stem: [dots(1), dots(2), dots(3)],
    stemQuery: true,
    options: ['چهار دایره‌ی توپر', 'سه دایره‌ی توپر', 'پنج دایره‌ی توپر', 'چهار دایره‌ی توخالی'],
    optionFigures: [dots(4), dots(3), dots(5), dots(4, 'none')],
    answer: 0,
    rationale: 'تعداد یکی‌یکی زیاد می‌شود و پرشدگی ثابت می‌ماند',
  },
  {
    id: 'ap_a2',
    subtest: 'abstract',
    prompt: 'شکل چهارم کدام است؟',
    stem: [fig(FRAME, flag(50, 50, 44, 0)), fig(FRAME, flag(50, 50, 44, 45)), fig(FRAME, flag(50, 50, 44, 90))],
    stemQuery: true,
    options: [
      'همان شکل، ۱۳۵ درجه چرخیده',
      'همان شکل، ۱۸۰ درجه چرخیده',
      'همان شکل، بدون چرخش تازه',
      'همان شکل، در جهت مخالف چرخیده',
    ],
    optionFigures: [
      fig(FRAME, flag(50, 50, 44, 135)),
      fig(FRAME, flag(50, 50, 44, 180)),
      fig(FRAME, flag(50, 50, 44, 90)),
      fig(FRAME, flag(50, 50, 44, 45)),
    ],
    answer: 0,
    rationale: 'هر گام ۴۵ درجه ساعتگرد',
  },
  {
    id: 'ap_a3',
    subtest: 'abstract',
    prompt: 'شکل چهارم کدام است؟',
    stem: [corner(0), corner(1), corner(2)],
    stemQuery: true,
    options: ['نقطه در گوشه‌ی پایین‌چپ', 'نقطه در گوشه‌ی بالا‌چپ', 'نقطه در گوشه‌ی پایین‌راست', 'نقطه در وسط'],
    optionFigures: [corner(3), corner(0), corner(2), corner(4)],
    answer: 0,
    rationale: 'نقطه در جهت ساعتگرد روی گوشه‌ها می‌چرخد',
  },
  {
    id: 'ap_a4',
    subtest: 'abstract',
    prompt: 'شکل چهارم کدام است؟',
    stem: [ngon(3), ngon(4), ngon(5)],
    stemQuery: true,
    options: ['شش‌ضلعی', 'پنج‌ضلعی', 'هفت‌ضلعی', 'دایره'],
    optionFigures: [ngon(6), ngon(5), ngon(7), fig(FRAME, circle(50, 50, 30))],
    answer: 0,
    rationale: 'تعداد ضلع‌ها یکی‌یکی زیاد می‌شود',
  },
  {
    id: 'ap_a5',
    subtest: 'abstract',
    prompt: 'شکل چهارم کدام است؟ (به چرخش و اندازه هم‌زمان دقت کن)',
    stem: [lshape(0, 16), lshape(90, 24), lshape(180, 16)],
    stemQuery: true,
    options: [
      'یک‌ربع دیگر چرخیده و بزرگ',
      'یک‌ربع دیگر چرخیده و کوچک',
      'بدون چرخش تازه و بزرگ',
      'برگشته به حالت دوم و بزرگ',
    ],
    optionFigures: [lshape(270, 24), lshape(270, 16), lshape(180, 24), lshape(90, 24)],
    answer: 0,
    rationale: 'دو قاعده هم‌زمان: چرخش ۹۰ درجه در هر گام، و اندازه‌ی یک‌درمیان کوچک و بزرگ',
  },
  {
    id: 'ap_a6',
    subtest: 'abstract',
    prompt: 'شکل چهارم کدام است؟ (تعداد و پرشدگی، هر دو قاعده دارند)',
    stem: [counted(1, 'solid'), counted(3, 'none'), counted(5, 'solid')],
    stemQuery: true,
    options: ['هفت دایره‌ی توخالی', 'هفت دایره‌ی توپر', 'شش دایره‌ی توخالی', 'پنج دایره‌ی توخالی'],
    optionFigures: [counted(7, 'none'), counted(7, 'solid'), counted(6, 'none'), counted(5, 'none')],
    answer: 0,
    rationale: 'تعداد دوتا‌دوتا زیاد می‌شود (۱، ۳، ۵، ۷) و پرشدگی یک‌درمیان عوض می‌شود',
  },
]
