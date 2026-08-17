import type { AbilityItem } from '../types'
import type { FigureSpec, Prim } from '../components/figures/spec'
import { circle, fig, polyomino } from '../components/figures/spec'

// ─────────────────────────────────────────────────────────────────
// استعداد فضایی — ۶ آیتم
//   ۱–۳: تشخیص چرخش از قرینه
//   ۴–۶: تاکردن کاغذ و سوراخ‌کردن — باز کردن ذهنی کاغذ
//
// شکل‌های بخش اول از میان پنج‌خانه‌ای‌های «دست‌وار» انتخاب شده‌اند
// (F، Y، N). این شکل‌ها هیچ محور تقارنی ندارند، بنابراین تصویر
// آینه‌ای‌شان با هیچ چرخشی بر خودشان منطبق نمی‌شود — شرط لازم برای
// اینکه آیتم فقط یک پاسخ درست داشته باشد.
// ─────────────────────────────────────────────────────────────────

const FRAME: Prim = { t: 'rect', x: 6, y: 6, w: 88, h: 88, rx: 6, sw: 2 }

const F_PENT = ['.##', '##.', '.#.']
const Y_PENT = ['.#', '##', '.#', '.#']
const N_PENT = ['.#', '.#', '##', '#.']

const shape = (rows: string[], rot = 0, mirror = false, cell = 22): FigureSpec =>
  fig(FRAME, ...polyomino(rows, rot, mirror, cell))

// ── کاغذ تاشده ─────────────────────────────────────────────────
const SHEET: Prim = { t: 'rect', x: 14, y: 14, w: 72, h: 72, sw: 2 }

/**
 * کاغذ تاشده.
 * نیمه‌ی رویی با خط پیوسته و نیمه‌ای که زیر آن تا خورده با خط‌چین
 * کشیده می‌شود، تا معلوم باشد سوراخ از چند لایه رد شده است.
 */
function folded(fold: 'v' | 'h' | 'both', holes: Array<[number, number]>): FigureSpec {
  const hidden: Prim[] = []
  const creases: Prim[] = []
  if (fold === 'v' || fold === 'both') {
    hidden.push({ t: 'rect', x: 14, y: 14, w: 36, h: 72, sw: 1.6, dash: true })
    creases.push({ t: 'line', x1: 50, y1: 14, x2: 50, y2: 86, sw: 2.4 })
  }
  if (fold === 'h' || fold === 'both') {
    hidden.push({ t: 'rect', x: 14, y: 50, w: 72, h: 36, sw: 1.6, dash: true })
    creases.push({ t: 'line', x1: 14, y1: 50, x2: 86, y2: 50, sw: 2.4 })
  }
  // نیمه‌ی رویی: بخشی از ورق که تا نخورده
  const top: Prim =
    fold === 'v'
      ? { t: 'rect', x: 50, y: 14, w: 36, h: 72, sw: 2.4 }
      : fold === 'h'
        ? { t: 'rect', x: 14, y: 14, w: 72, h: 36, sw: 2.4 }
        : { t: 'rect', x: 50, y: 14, w: 36, h: 36, sw: 2.4 }
  return fig(...hidden, top, ...creases, ...holes.map(([x, y]) => circle(x, y, 6, 'solid')))
}

/** کاغذ بازشده با مجموعه‌ی سوراخ‌ها */
const opened = (holes: Array<[number, number]>): FigureSpec =>
  fig(SHEET, ...holes.map(([x, y]) => circle(x, y, 6, 'solid')))

const OPT4 = ['گزینه‌ی ۱', 'گزینه‌ی ۲', 'گزینه‌ی ۳', 'گزینه‌ی ۴']

export const SPATIAL_ITEMS: AbilityItem[] = [
  {
    id: 'ap_s1',
    subtest: 'spatial',
    prompt:
      'شکل بالا را در ذهنت بچرخان — اما آن را برنگردان و در آینه نبین. کدام گزینه دقیقاً همان شکل است؟',
    stem: [shape(F_PENT)],
    options: OPT4,
    optionFigures: [
      shape(F_PENT, 0, true),
      shape(F_PENT, 90),
      shape(F_PENT, 90, true),
      shape(F_PENT, 180, true),
    ],
    answer: 1,
    rationale: 'تنها گزینه‌ی ۲ چرخش خالص است؛ سه گزینه‌ی دیگر قرینه (آینه‌ای) شده‌اند',
  },
  {
    id: 'ap_s2',
    subtest: 'spatial',
    prompt: 'کدام گزینه همان شکل بالا است که فقط چرخیده — نه قرینه‌شده؟',
    stem: [shape(Y_PENT)],
    options: OPT4,
    optionFigures: [
      shape(Y_PENT, 90, true),
      shape(Y_PENT, 180, true),
      shape(Y_PENT, 270),
      shape(Y_PENT, 0, true),
    ],
    answer: 2,
    rationale: 'گزینه‌ی ۳ چرخش ۲۷۰ درجه‌ی همان شکل است',
  },
  {
    id: 'ap_s3',
    subtest: 'spatial',
    prompt: 'کدام گزینه همان شکل بالا است که فقط چرخیده — نه قرینه‌شده؟',
    stem: [shape(N_PENT)],
    options: OPT4,
    optionFigures: [
      shape(N_PENT, 0, true),
      shape(N_PENT, 90, true),
      shape(N_PENT, 180),
      shape(N_PENT, 270, true),
    ],
    answer: 2,
    rationale: 'گزینه‌ی ۳ چرخش ۱۸۰ درجه است؛ بقیه آینه‌ای‌اند',
  },
  {
    id: 'ap_s4',
    subtest: 'spatial',
    prompt:
      'کاغذی را از روی خط‌چین تا کرده‌ایم و بعد یک سوراخ در آن زده‌ایم. اگر کاغذ را باز کنیم، کدام شکل به دست می‌آید؟',
    stem: [folded('v', [[70, 38]])],
    options: OPT4,
    optionFigures: [
      opened([
        [70, 38],
        [30, 38],
      ]),
      opened([[70, 38]]),
      opened([
        [70, 38],
        [70, 62],
      ]),
      opened([
        [70, 38],
        [30, 38],
        [70, 62],
        [30, 62],
      ]),
    ],
    answer: 0,
    rationale: 'یک تای عمودی ⟵ سوراخ نسبت به خط تا قرینه می‌شود: ۲ سوراخ',
  },
  {
    id: 'ap_s5',
    subtest: 'spatial',
    prompt: 'کاغذ از روی خط‌چین تا شده و دو سوراخ خورده است. بعد از باز کردن، کدام شکل درست است؟',
    stem: [
      folded('h', [
        [34, 30],
        [66, 30],
      ]),
    ],
    options: OPT4,
    optionFigures: [
      opened([
        [34, 30],
        [66, 30],
      ]),
      opened([
        [34, 30],
        [66, 30],
        [34, 70],
        [66, 70],
      ]),
      opened([
        [34, 30],
        [66, 30],
        [50, 70],
      ]),
      opened([
        [34, 30],
        [66, 30],
        [66, 70],
      ]),
    ],
    answer: 1,
    rationale: 'یک تای افقی ⟵ هر سوراخ دو تا می‌شود: ۲ × ۲ = ۴ سوراخ',
  },
  {
    id: 'ap_s6',
    subtest: 'spatial',
    prompt:
      'کاغذ اول از خط‌چین عمودی و بعد از خط‌چین افقی تا شده، سپس یک سوراخ خورده است. بعد از باز کردن کامل، کدام شکل درست است؟',
    stem: [folded('both', [[70, 30]])],
    options: OPT4,
    optionFigures: [
      opened([
        [70, 30],
        [30, 30],
      ]),
      opened([
        [70, 30],
        [70, 70],
      ]),
      opened([
        [70, 30],
        [30, 30],
        [70, 70],
        [30, 70],
      ]),
      opened([
        [70, 30],
        [30, 70],
      ]),
    ],
    answer: 2,
    rationale: 'دو تا ⟵ سوراخ در هر دو محور قرینه می‌شود: ۴ سوراخ در چهار ربع',
  },
]
