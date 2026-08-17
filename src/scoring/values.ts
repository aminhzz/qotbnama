import { VALUES_ITEMS } from '../data/values'
import { VALUE_ORDER, type ValueKey } from '../types'

// ─────────────────────────────────────────────────────────────────
// نمره‌دهی ارزش‌های کاری
//
// نکته‌ی روش‌شناختی: تقریباً همه‌ی نوجوان‌ها به همه‌ی این ارزش‌ها
// نمره‌ی بالا می‌دهند. بنابراین نمره‌ی خام تقریباً بی‌معناست و
// آنچه گزارش می‌شود «نمره‌ی مرکززدایی‌شده» است: هر ارزش نسبت به
// میانگین خودِ همان فرد. این کار ترتیب واقعی اولویت‌ها را بیرون
// می‌کشد، نه سخاوت کلی فرد در نمره‌دادن را.
// ─────────────────────────────────────────────────────────────────

export const VALUE_LABEL: Record<ValueKey, string> = {
  achievement: 'پیشرفت و به‌کارگیری توانایی',
  independence: 'استقلال و آزادی عمل',
  recognition: 'منزلت و دیده‌شدن',
  relationships: 'روابط انسانی و خدمت',
  support: 'حمایت و پشتیبانی',
  conditions: 'شرایط و امنیت شغلی',
}

export const VALUE_MEANING: Record<ValueKey, string> = {
  achievement: 'می‌خواهی در کاری که می‌کنی واقعاً خوب باشی و نتیجه‌اش را ببینی.',
  independence: 'می‌خواهی خودت تصمیم بگیری و کسی هر لحظه بالای سرت نباشد.',
  recognition: 'می‌خواهی شغلت احترام داشته باشد و زحمتت دیده شود.',
  relationships: 'می‌خواهی کارت با آدم‌ها باشد و به‌درد کسی بخورد.',
  support: 'می‌خواهی سرپرست منصف و مجموعه‌ی پشتیبان داشته باشی.',
  conditions: 'می‌خواهی درآمد، امنیت شغلی و تعادل زندگی‌ات تأمین باشد.',
}

export interface ValuesResult {
  raw: Record<ValueKey, number>
  pct: Record<ValueKey, number>
  /** فاصله از میانگین خود فرد؛ منفی یعنی اولویت پایین‌تر */
  centered: Record<ValueKey, number>
  ranked: ValueKey[]
  top3: ValueKey[]
  bottom: ValueKey
}

const ITEMS_PER_VALUE = 4
const MIN_RAW = ITEMS_PER_VALUE * 1
const MAX_RAW = ITEMS_PER_VALUE * 5

export function scoreValues(answers: Record<string, number>): ValuesResult {
  const raw = Object.fromEntries(VALUE_ORDER.map((k) => [k, 0])) as Record<ValueKey, number>

  for (const item of VALUES_ITEMS) {
    const v = answers[item.id]
    if (typeof v === 'number') raw[item.key as ValueKey] += v
  }

  const pct = Object.fromEntries(
    VALUE_ORDER.map((k) => [k, ((raw[k] - MIN_RAW) / (MAX_RAW - MIN_RAW)) * 100]),
  ) as Record<ValueKey, number>

  const mean = VALUE_ORDER.reduce((s, k) => s + pct[k], 0) / VALUE_ORDER.length
  const centered = Object.fromEntries(VALUE_ORDER.map((k) => [k, pct[k] - mean])) as Record<
    ValueKey,
    number
  >

  const ranked = [...VALUE_ORDER].sort((a, b) => centered[b] - centered[a])

  return { raw, pct, centered, ranked, top3: ranked.slice(0, 3), bottom: ranked[5] }
}
