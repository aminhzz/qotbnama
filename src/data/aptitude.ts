import type { AbilityItem, AptitudeKey } from '../types'
import { VERBAL_ITEMS } from './aptitude.verbal'
import { NUMERICAL_ITEMS } from './aptitude.numerical'
import { ABSTRACT_ITEMS } from './aptitude.abstract'
import { SPATIAL_ITEMS } from './aptitude.spatial'
import { MECHANICAL_ITEMS } from './aptitude.mechanical'

// ─────────────────────────────────────────────────────────────────
// باتری استعداد — ۵ خرده‌آزمون × ۶ آیتم = ۳۰ آیتم زمان‌دار
//
// همان پنج توانایی که DAT می‌سنجد، اما با آیتم‌های تألیفی.
// زمان هر خرده‌آزمون جداگانه است و پس از پایان آن، بازگشت ممکن نیست
// — این همان چیزی است که نمره را به «توانایی» نزدیک می‌کند نه «حوصله».
// ─────────────────────────────────────────────────────────────────

export interface Subtest {
  key: AptitudeKey
  title: string
  /** یک جمله درباره‌ی اینکه این خرده‌آزمون چه چیزی را می‌سنجد */
  measures: string
  /** دستور کار، پیش از شروع تایمر */
  instructions: string
  seconds: number
  items: AbilityItem[]
}

export const SUBTESTS: Subtest[] = [
  {
    key: 'verbal',
    title: 'استدلال کلامی',
    measures: 'درک رابطه‌ی بین مفهوم‌ها و نتیجه‌گیری از متن',
    instructions:
      'در هر سؤال، رابطه‌ی بین دو کلمه‌ی اول را پیدا کن و همان رابطه را در جفت دوم برقرار کن. سؤال آخر از جنس استنتاج منطقی است.',
    seconds: 300,
    items: VERBAL_ITEMS,
  },
  {
    key: 'numerical',
    title: 'استدلال عددی',
    measures: 'کار با عدد، نسبت و درصد در موقعیت‌های واقعی',
    instructions:
      'محاسبه‌ها سنگین نیستند؛ چیزی که سنجیده می‌شود پیدا کردن راه حل است، نه سرعت حساب کردن. کاغذ و مداد کنار دستت باشد.',
    seconds: 420,
    items: NUMERICAL_ITEMS,
  },
  {
    key: 'abstract',
    title: 'استدلال انتزاعی',
    measures: 'کشف قاعده در الگوهای شکلی، بدون کمک زبان و عدد',
    instructions:
      'در هر سؤال سه شکل پشت‌سرهم می‌بینی که از یک قاعده پیروی می‌کنند. قاعده را پیدا کن و شکل چهارم را انتخاب کن. بعضی سؤال‌ها بیش از یک قاعده دارند.',
    seconds: 300,
    items: ABSTRACT_ITEMS,
  },
  {
    key: 'spatial',
    title: 'استعداد فضایی',
    measures: 'چرخاندن و باز کردن شکل‌ها در ذهن',
    instructions:
      'در سه سؤال اول، شکل را در ذهنت بچرخان — حق نداری آن را قرینه کنی. در سه سؤال بعد، کاغذ تاشده را در ذهنت باز کن و ببین سوراخ‌ها کجا می‌افتند.',
    seconds: 360,
    items: SPATIAL_ITEMS,
  },
  {
    key: 'mechanical',
    title: 'استدلال مکانیکی',
    measures: 'درک کار کردن ابزارها و قانون‌های فیزیکی ساده',
    instructions:
      'به هیچ فرمولی نیاز نداری. فقط به نقشه نگاه کن و فکر کن اگر این وسیله واقعاً جلوی چشمت بود، چه اتفاقی می‌افتاد.',
    seconds: 300,
    items: MECHANICAL_ITEMS,
  },
]

export const APTITUDE_ITEMS: AbilityItem[] = SUBTESTS.flatMap((s) => s.items)

export const SUBTEST_BY_KEY: Record<AptitudeKey, Subtest> = Object.fromEntries(
  SUBTESTS.map((s) => [s.key, s]),
) as Record<AptitudeKey, Subtest>

export const APTITUDE_TOTAL_SECONDS = SUBTESTS.reduce((s, t) => s + t.seconds, 0)

export const APTITUDE_LABEL: Record<AptitudeKey, string> = {
  verbal: 'استدلال کلامی',
  numerical: 'استدلال عددی',
  abstract: 'استدلال انتزاعی',
  spatial: 'استعداد فضایی',
  mechanical: 'استدلال مکانیکی',
}
