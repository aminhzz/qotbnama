import type { CddqCluster, CddqScale, LikertItem } from '../types'

// ─────────────────────────────────────────────────────────────────
// CDDQ — پرسشنامه‌ی دشواری‌های تصمیم‌گیری شغلی
// (Gati, Krausz & Osipow, 1996) — ساختار نظری آزادانه منتشر شده است.
//
// ۳۴ آیتم سنجشی + ۲ آیتم اعتبارسنجی، در ۳ خوشه و ۱۰ زیرمقیاس.
// مقیاس ۱ تا ۹: ۱ = اصلاً درباره‌ی من صدق نمی‌کند، ۹ = کاملاً صدق می‌کند.
//
// این تنها آزمون مجموعه است که «مشکل چیست» را می‌سنجد، نه «که هستی».
// خروجی آن، قالب کل گزارش نهایی را تعیین می‌کند.
// ─────────────────────────────────────────────────────────────────

export const CDDQ_PROMPT =
  'هر جمله را بخوان و بگو چقدر درباره‌ی تو در همین روزها صدق می‌کند. پاسخ درست و غلط ندارد.'

export const CDDQ_MIN = 1
export const CDDQ_MAX = 9
export const CDDQ_ANCHORS = {
  low: 'اصلاً درباره‌ی من صدق نمی‌کند',
  high: 'کاملاً درباره‌ی من صدق می‌کند',
}

export const CDDQ_CLUSTER_OF: Record<CddqScale, CddqCluster> = {
  motivation: 'readiness',
  indecisiveness: 'readiness',
  beliefs: 'readiness',
  lackProcess: 'lackOfInformation',
  lackSelf: 'lackOfInformation',
  lackOccupations: 'lackOfInformation',
  lackSources: 'lackOfInformation',
  unreliable: 'inconsistentInformation',
  internalConflict: 'inconsistentInformation',
  externalConflict: 'inconsistentInformation',
}

export const CDDQ_SCALE_LABEL: Record<CddqScale, string> = {
  motivation: 'نبود انگیزه',
  indecisiveness: 'دودلی کلی',
  beliefs: 'باورهای غیرمنطقی',
  lackProcess: 'ندانستن فرآیند تصمیم‌گیری',
  lackSelf: 'نشناختن خود',
  lackOccupations: 'نشناختن رشته‌ها و مشاغل',
  lackSources: 'ندانستن منابع اطلاعاتی',
  unreliable: 'اطلاعات غیرقابل‌اعتماد',
  internalConflict: 'تعارض درونی',
  externalConflict: 'تعارض بیرونی (فشار اطرافیان)',
}

export const CDDQ_CLUSTER_LABEL: Record<CddqCluster, string> = {
  readiness: 'عدم آمادگی برای تصمیم‌گیری',
  lackOfInformation: 'کمبود اطلاعات',
  inconsistentInformation: 'اطلاعات ناسازگار',
}

type Row = [scale: CddqScale, text: string]

const ROWS: Row[] = [
  // ── خوشه ۱: عدم آمادگی ────────────────────────────────────────
  ['motivation', 'می‌دانم باید رشته‌ام را انتخاب کنم، ولی حوصله‌ی فکرکردن به آن را ندارم'],
  ['motivation', 'هنوز خیلی زود است؛ ترجیح می‌دهم این تصمیم را به بعد موکول کنم'],
  ['motivation', 'کار کردن برایم مهم نیست، پس انتخاب رشته هم چندان اهمیتی ندارد'],

  ['indecisiveness', 'معمولاً در هر تصمیمی — حتی تصمیم‌های کوچک — سخت به نتیجه می‌رسم'],
  ['indecisiveness', 'می‌ترسم تصمیم بگیرم، چون ممکن است بعداً پشیمان شوم'],
  ['indecisiveness', 'حتی وقتی تصمیمی می‌گیرم، مدام آن را زیر سؤال می‌برم'],

  ['beliefs', 'انتظار دارم رشته‌ای پیدا کنم که همه‌ی خواسته‌هایم را با هم برآورده کند'],
  ['beliefs', 'فکر می‌کنم یک آزمون یا یک مشاور باید دقیقاً به من بگوید چه رشته‌ای بروم'],
  ['beliefs', 'باور دارم برای هر آدم فقط یک رشته‌ی درست وجود دارد و بقیه اشتباه‌اند'],

  // ── خوشه ۲: کمبود اطلاعات ────────────────────────────────────
  ['lackProcess', 'نمی‌دانم برای انتخاب رشته باید از کجا شروع کنم'],
  ['lackProcess', 'نمی‌دانم برای رسیدن به یک تصمیم خوب، چه مراحلی را باید طی کنم'],
  ['lackProcess', 'نمی‌دانم وقتی چند گزینه دارم، چطور باید بینشان انتخاب کنم'],

  ['lackSelf', 'نمی‌دانم واقعاً به چه چیزی علاقه دارم'],
  ['lackSelf', 'نمی‌دانم در چه کاری استعداد دارم'],
  ['lackSelf', 'نمی‌دانم از یک شغل چه انتظاری دارم و چه چیزی برایم مهم است'],
  ['lackSelf', 'علاقه‌هایم مدام عوض می‌شود و نمی‌دانم کدامشان جدی است'],

  ['lackOccupations', 'نمی‌دانم هر شاخه‌ی دبیرستان دقیقاً به چه رشته‌های دانشگاهی می‌رسد'],
  ['lackOccupations', 'اطلاع دقیقی ندارم که در هر شغل، آدم روزانه واقعاً چه کار می‌کند'],
  ['lackOccupations', 'نمی‌دانم چه مشاغلی اصلاً وجود دارد؛ فقط چند شغل معروف را می‌شناسم'],
  ['lackOccupations', 'نمی‌دانم بازار کار هر رشته در آینده چطور خواهد بود'],

  ['lackSources', 'نمی‌دانم برای گرفتن اطلاعات درست، باید سراغ چه کسی یا کجا بروم'],
  ['lackSources', 'نمی‌دانم چطور اطلاعات معتبر درباره‌ی رشته‌ها را از اطلاعات نادرست جدا کنم'],
  ['lackSources', 'به منابع و مشاوره‌ی درست‌وحسابی دسترسی ندارم'],

  // ── خوشه ۳: اطلاعات ناسازگار ─────────────────────────────────
  ['unreliable', 'درباره‌ی توانایی‌های خودم اطلاعات ضدونقیض دارم؛ یکی می‌گوید خوبم، یکی می‌گوید نه'],
  ['unreliable', 'چیزهایی که درباره‌ی رشته‌ها شنیده‌ام با هم جور درنمی‌آید'],
  ['unreliable', 'نظر خودم درباره‌ی علاقه‌هایم هر چند وقت یک‌بار عوض می‌شود'],

  ['internalConflict', 'به رشته‌ای علاقه دارم که فکر می‌کنم توانایی‌اش را ندارم'],
  ['internalConflict', 'رشته‌ای که دوستش دارم با چیزی که از زندگی می‌خواهم (درآمد، آرامش) جور نیست'],
  ['internalConflict', 'به چند رشته‌ی خیلی متفاوت هم‌زمان علاقه دارم و نمی‌توانم یکی را انتخاب کنم'],
  ['internalConflict', 'هیچ‌کدام از گزینه‌هایی که دارم آن چیزی نیست که واقعاً می‌خواهم'],

  ['externalConflict', 'خانواده‌ام رشته‌ای را می‌خواهند که با خواسته‌ی من فرق دارد'],
  ['externalConflict', 'می‌ترسم اگر رشته‌ی دلخواهم را انتخاب کنم، خانواده‌ام ناراحت یا ناامید شوند'],
  ['externalConflict', 'اطرافیانم هرکدام یک رشته‌ی متفاوت را به من پیشنهاد می‌دهند'],
  ['externalConflict', 'نظر دوستان و اطرافیانم آن‌قدر برایم مهم است که نمی‌گذارد تصمیم خودم را بگیرم'],
]

/** آیتم‌های اعتبارسنجی: پاسخ‌دهنده‌ی بی‌دقت را لو می‌دهند */
export const CDDQ_VALIDITY_IDS = ['cd_v1', 'cd_v2']

const VALIDITY: LikertItem[] = [
  { id: 'cd_v1', key: '_validity', text: 'برای این سؤال، لطفاً گزینه‌ی «۱» را انتخاب کن' },
  { id: 'cd_v2', key: '_validity', text: 'من همیشه، بدون هیچ استثنایی، دقیقاً درست تصمیم می‌گیرم' },
]

export const CDDQ_ITEMS: LikertItem[] = (() => {
  const scored = ROWS.map<LikertItem>(([scale, text], i) => ({
    id: `cd_${i + 1}`,
    key: scale,
    text,
  }))
  // آیتم اعتبارسنجی اول در میانه، دومی نزدیک انتها
  const out = [...scored]
  out.splice(12, 0, VALIDITY[0])
  out.splice(29, 0, VALIDITY[1])
  return out
})()

export const CDDQ_SCORED_COUNT = ROWS.length // ۳۴
