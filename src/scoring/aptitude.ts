import { SUBTESTS } from '../data/aptitude'
import { APTITUDE_ORDER, type AptitudeKey } from '../types'

// ─────────────────────────────────────────────────────────────────
// نمره‌دهی باتری استعداد
//
// هیچ هنجار جمعیتی ایرانی روی این آیتم‌ها وجود ندارد، بنابراین
// صدک جعلی گزارش نمی‌شود. آنچه گزارش می‌شود:
//   • درصد پاسخ درست هر خرده‌آزمون (نمره‌ی مطلق)
//   • رتبه‌ی همان خرده‌آزمون درون نیم‌رخ خود فرد (نمره‌ی نسبی)
// تفسیر مسیر تحصیلی روی «شکل نیم‌رخ» بنا می‌شود، نه روی نمره‌ی خام.
// ─────────────────────────────────────────────────────────────────

export interface AptitudeResult {
  correct: Record<AptitudeKey, number>
  total: Record<AptitudeKey, number>
  /** درصد پاسخ درست، ۰ تا ۱۰۰ */
  pct: Record<AptitudeKey, number>
  /** موقعیت نسبی درون نیم‌رخ خود فرد، ۰ تا ۱۰۰ */
  relative: Record<AptitudeKey, number>
  ranked: AptitudeKey[]
  overall: number
  /** ترکیب‌های معنادار برای انتخاب شاخه */
  composites: {
    technical: number
    scientific: number
    humanities: number
  }
  /** چند سؤال بی‌پاسخ مانده — نشانه‌ی کمبود وقت یا رهاکردن */
  unanswered: number
}

const LEVEL_STRONG = 70
const LEVEL_WEAK = 40

export function aptitudeLevel(pct: number): 'strong' | 'mid' | 'weak' {
  return pct >= LEVEL_STRONG ? 'strong' : pct >= LEVEL_WEAK ? 'mid' : 'weak'
}

export const APTITUDE_LEVEL_LABEL = {
  strong: 'قوی',
  mid: 'متوسط',
  weak: 'نیازمند تقویت',
} as const

export function scoreAptitude(answers: Record<string, number | null>): AptitudeResult {
  const correct = Object.fromEntries(APTITUDE_ORDER.map((k) => [k, 0])) as Record<AptitudeKey, number>
  const total = Object.fromEntries(APTITUDE_ORDER.map((k) => [k, 0])) as Record<AptitudeKey, number>
  let unanswered = 0

  for (const sub of SUBTESTS) {
    for (const item of sub.items) {
      total[sub.key] += 1
      const picked = answers[item.id]
      if (picked === null || picked === undefined) unanswered += 1
      else if (picked === item.answer) correct[sub.key] += 1
    }
  }

  const pct = Object.fromEntries(
    APTITUDE_ORDER.map((k) => [k, total[k] ? (correct[k] / total[k]) * 100 : 0]),
  ) as Record<AptitudeKey, number>

  // موقعیت نسبی: بالاترین خرده‌آزمون خودِ فرد = ۱۰۰
  const max = Math.max(...APTITUDE_ORDER.map((k) => pct[k]))
  const relative = Object.fromEntries(
    APTITUDE_ORDER.map((k) => [k, max > 0 ? (pct[k] / max) * 100 : 0]),
  ) as Record<AptitudeKey, number>

  const ranked = [...APTITUDE_ORDER].sort((a, b) => pct[b] - pct[a])
  const mean = (keys: AptitudeKey[]) => keys.reduce((s, k) => s + pct[k], 0) / keys.length

  return {
    correct,
    total,
    pct,
    relative,
    ranked,
    overall: mean(APTITUDE_ORDER),
    composites: {
      technical: mean(['numerical', 'abstract', 'spatial', 'mechanical']),
      scientific: mean(['verbal', 'numerical', 'abstract']),
      humanities: mean(['verbal', 'abstract']),
    },
    unanswered,
  }
}
