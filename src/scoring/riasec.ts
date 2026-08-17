import { RIASEC_ITEMS } from '../data/riasec'
import { RIASEC_ORDER, type RiasecKey } from '../types'

// ─────────────────────────────────────────────────────────────────
// نمره‌دهی رغبت‌سنج + دو شاخص اصیل نظریه‌ی هالند
//
//  • تمایزیافتگی (Differentiation): فاصله‌ی بالاترین و پایین‌ترین
//    تیپ. اگر کم باشد، «کد سه‌حرفی» عملاً بی‌معناست و همین خودش
//    مهم‌ترین یافته درباره‌ی این دانش‌آموز است.
//
//  • همخوانی (Consistency): فاصله‌ی دو حرف اول روی شش‌ضلعی هالند.
//    مجاور = همخوان، روبه‌رو = ناهمخوان. کد ناهمخوان یعنی علاقه‌ها
//    از دو دنیای متفاوت می‌آیند و ترکیبشان شغل کمیابی می‌طلبد.
// ─────────────────────────────────────────────────────────────────

export const RIASEC_LABEL: Record<RiasecKey, string> = {
  R: 'واقع‌گرا',
  I: 'جستجوگر',
  A: 'هنری',
  S: 'اجتماعی',
  E: 'متهور',
  C: 'قراردادی',
}

export const RIASEC_TAGLINE: Record<RiasecKey, string> = {
  R: 'با دست و ابزار، با چیزهای واقعی',
  I: 'با فکر و داده، دنبال «چرا»',
  A: 'با خلاقیت و بیان، بدون قالب آماده',
  S: 'با آدم‌ها و برای آدم‌ها',
  E: 'با رهبری، متقاعدکردن و ریسک',
  C: 'با نظم، دقت و رویه‌ی مشخص',
}

export const RIASEC_DESCRIPTION: Record<RiasecKey, string> = {
  R: 'ترجیح می‌دهی با چیزهای ملموس کار کنی: ابزار، ماشین، گیاه، بدن. نتیجه‌ی کارت را می‌خواهی ببینی و لمس کنی، نه اینکه فقط درباره‌اش حرف بزنی.',
  I: 'دنبال فهمیدنی. سؤال کردن، آزمایش کردن و تحلیل کردن برایت پاداش‌دهنده است، حتی وقتی جواب فوری ندارد.',
  A: 'به بیان خودت اهمیت می‌دهی و از قالب‌های آماده فراری هستی. محیط بدون ساختار برایت آزاردهنده نیست، بلکه فرصت است.',
  S: 'انرژی‌ات را از آدم‌ها می‌گیری. کمک کردن، آموزش دادن و حل کردن مشکل دیگران برایت معنا دارد.',
  E: 'دوست داری اثر بگذاری، جمع را جلو ببری و متقاعد کنی. رقابت و ریسک به‌جای اینکه بترساندت، تحریکت می‌کند.',
  C: 'با نظم و قاعده راحتی. دقت، پیگیری و درست انجام دادن کارها برایت ارزش است، نه محدودیت.',
}

/** ترتیب شش‌ضلعی هالند؛ فاصله‌ی روی این حلقه، همخوانی را می‌سازد */
const HEXAGON: RiasecKey[] = ['R', 'I', 'A', 'S', 'E', 'C']

/** فاصله‌ی دو تیپ روی شش‌ضلعی: ۰ (یکی)، ۱ (مجاور)، ۲ (یکی‌درمیان)، ۳ (روبه‌رو) */
export function hexDistance(a: RiasecKey, b: RiasecKey): number {
  const d = Math.abs(HEXAGON.indexOf(a) - HEXAGON.indexOf(b))
  return Math.min(d, 6 - d)
}

export interface RiasecResult {
  /** نمره‌ی خام هر تیپ، ۸ تا ۴۰ */
  raw: Record<RiasecKey, number>
  /** نمره‌ی نرمال‌شده‌ی درون‌فردی، ۰ تا ۱۰۰ */
  pct: Record<RiasecKey, number>
  /** ترتیب تیپ‌ها از قوی به ضعیف */
  ranked: RiasecKey[]
  /** کد سه‌حرفی هالند */
  code: string
  /** تمایزیافتگی، ۰ تا ۱۰۰ */
  differentiation: number
  differentiated: boolean
  /** همخوانی دو حرف اول: ۳ = بالا، ۲ = متوسط، ۱ = پایین */
  consistency: 1 | 2 | 3
  consistencyNote: string
}

const ITEMS_PER_TYPE = 8
const MIN_RAW = ITEMS_PER_TYPE * 1 // ۸
const MAX_RAW = ITEMS_PER_TYPE * 5 // ۴۰

/**
 * آستانه‌ی تمایزیافتگی.
 * زیر این مقدار یعنی نیم‌رخ تخت است و کد سه‌حرفی نباید جدی گرفته شود.
 */
export const DIFFERENTIATION_FLOOR = 22

export function scoreRiasec(answers: Record<string, number>): RiasecResult {
  const raw = Object.fromEntries(RIASEC_ORDER.map((k) => [k, 0])) as Record<RiasecKey, number>

  for (const item of RIASEC_ITEMS) {
    const v = answers[item.id]
    if (typeof v === 'number') raw[item.key as RiasecKey] += v
  }

  const pct = Object.fromEntries(
    RIASEC_ORDER.map((k) => [k, ((raw[k] - MIN_RAW) / (MAX_RAW - MIN_RAW)) * 100]),
  ) as Record<RiasecKey, number>

  // در تساوی، ترتیب استاندارد شش‌ضلعی تعیین‌کننده است تا نتیجه پایدار بماند
  const ranked = [...RIASEC_ORDER].sort(
    (a, b) => pct[b] - pct[a] || HEXAGON.indexOf(a) - HEXAGON.indexOf(b),
  )

  const differentiation = pct[ranked[0]] - pct[ranked[5]]
  const dist = hexDistance(ranked[0], ranked[1])
  const consistency: 1 | 2 | 3 = dist === 1 ? 3 : dist === 2 ? 2 : 1

  const consistencyNote =
    consistency === 3
      ? 'دو رغبت اصلی‌ات کنار هم روی شش‌ضلعی هالند نشسته‌اند. یعنی از یک دنیا می‌آیند و پیدا کردن شغلی که هر دو را با هم داشته باشد ساده است.'
      : consistency === 2
        ? 'دو رغبت اصلی‌ات نه خیلی نزدیک‌اند نه خیلی دور. ترکیبشان شدنی است، اما باید کمی هدفمندتر دنبال شغلی بگردی که هر دو را بپوشاند.'
        : 'دو رغبت اصلی‌ات روی شش‌ضلعی هالند دقیقاً روبه‌روی هم هستند. این یعنی علاقه‌هایت از دو دنیای متفاوت می‌آیند؛ شغلی که هر دو را با هم بدهد کمیاب است و احتمالاً باید یکی را به شکل کار جدی و دیگری را به شکل مسیر اصلی نگه داری.'

  return {
    raw,
    pct,
    ranked,
    code: ranked.slice(0, 3).join(''),
    differentiation,
    differentiated: differentiation >= DIFFERENTIATION_FLOOR,
    consistency,
    consistencyNote,
  }
}
