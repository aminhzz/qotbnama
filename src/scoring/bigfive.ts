import { BIGFIVE_ITEMS } from '../data/bigfive'
import { BIGFIVE_ORDER, type BigFiveKey } from '../types'

// ─────────────────────────────────────────────────────────────────
// نمره‌دهی پنج عامل بزرگ + دو شاخص کاربردی برای مسیر تحصیلی
//
// در پژوهش‌های آموزشی، وجدان‌گرایی قوی‌ترین پیش‌بین شخصیتی
// موفقیت تحصیلی است و گشودگی با یادگیری عمیق و انتخاب رشته‌های
// انتزاعی رابطه دارد. روان‌رنجوری بالا در دوره‌های پرفشار مثل
// کنکور، ریسک فرسودگی را بالا می‌برد.
//
// این دو شاخص «سرنوشت» نیستند — عادت‌های مطالعه یادگرفتنی‌اند.
// در گزارش هم دقیقاً به همین شکل بیان می‌شوند.
// ─────────────────────────────────────────────────────────────────

export const BIGFIVE_LABEL: Record<BigFiveKey, string> = {
  O: 'گشودگی به تجربه',
  C: 'وجدان‌گرایی',
  E: 'برون‌گرایی',
  A: 'توافق‌پذیری',
  N: 'روان‌رنجوری',
}

export const BIGFIVE_POLES: Record<BigFiveKey, { low: string; high: string }> = {
  O: { low: 'عمل‌گرا و اهل روال آشنا', high: 'کنجکاو و اهل ایده‌ی تازه' },
  C: { low: 'انعطاف‌پذیر و بی‌برنامه', high: 'منظم و پیگیر' },
  E: { low: 'درون‌گرا و اهل تمرکز تنهایی', high: 'برون‌گرا و اهل جمع' },
  A: { low: 'رک و مستقل از نظر دیگران', high: 'همراه و همدل' },
  N: { low: 'آرام و مقاوم در فشار', high: 'حساس و زودرنج در فشار' },
}

export interface BigFiveResult {
  raw: Record<BigFiveKey, number>
  /** ۰ تا ۱۰۰ */
  pct: Record<BigFiveKey, number>
  /** پیش‌بین شخصیتی موفقیت تحصیلی، ۰ تا ۱۰۰ */
  academicDrive: number
  /** تاب‌آوری در دوره‌های پرفشار، ۰ تا ۱۰۰ */
  pressureResilience: number
}

const ITEMS_PER_FACTOR = 6
const MIN_RAW = ITEMS_PER_FACTOR * 1
const MAX_RAW = ITEMS_PER_FACTOR * 5

export function scoreBigFive(answers: Record<string, number>): BigFiveResult {
  const raw = Object.fromEntries(BIGFIVE_ORDER.map((k) => [k, 0])) as Record<BigFiveKey, number>

  for (const item of BIGFIVE_ITEMS) {
    const v = answers[item.id]
    if (typeof v !== 'number') continue
    raw[item.key as BigFiveKey] += item.reverse ? 6 - v : v
  }

  const pct = Object.fromEntries(
    BIGFIVE_ORDER.map((k) => [k, ((raw[k] - MIN_RAW) / (MAX_RAW - MIN_RAW)) * 100]),
  ) as Record<BigFiveKey, number>

  return {
    raw,
    pct,
    // وجدان‌گرایی سهم دوبرابر دارد؛ در ادبیات پژوهشی قوی‌ترین پیش‌بین است
    academicDrive: (pct.C * 2 + pct.O) / 3,
    pressureResilience: 100 - pct.N,
  }
}
