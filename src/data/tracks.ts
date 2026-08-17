import type { AptitudeKey, BigFiveKey, GradeSubject, RiasecKey, TrackKey, ValueKey } from '../types'

// ─────────────────────────────────────────────────────────────────
// شش شاخه‌ی دوره‌ی دوم متوسطه در نظام آموزشی ایران
//
// هر شاخه با پروفایل مورد انتظارش توصیف شده است: کدام تیپ‌های
// هالند، کدام استعدادها، کدام ارزش‌ها و کدام درس‌ها. موتور تطابق،
// نیم‌رخ دانش‌آموز را با همین پروفایل‌ها مقایسه می‌کند.
//
// وزن‌ها در بازه‌ی ۰ تا ۱ هستند و در گزارش نهایی به کاربر
// نشان داده می‌شوند تا تحلیل جعبه‌ی سیاه نباشد.
// ─────────────────────────────────────────────────────────────────

export interface Track {
  key: TrackKey
  title: string
  short: string
  /** یک جمله: در این شاخه واقعاً چه خبر است */
  reality: string
  /** درس‌های سنگین و تعیین‌کننده */
  heavySubjects: string[]
  riasec: Partial<Record<RiasecKey, number>>
  aptitude: Partial<Record<AptitudeKey, number>>
  values: Partial<Record<ValueKey, number>>
  personality: Partial<Record<BigFiveKey, number>>
  grades: Partial<Record<GradeSubject, number>>
  /** مسیرهای دانشگاهی و شغلی رایج */
  leadsTo: string[]
  /** هشدارهای واقع‌بینانه */
  caution: string
}

export const TRACKS: Track[] = [
  {
    key: 'riazi',
    title: 'ریاضی و فیزیک',
    short: 'ریاضی',
    reality:
      'سه سال کار فشرده با ریاضی، فیزیک و حل مسئله‌ی انتزاعی. اگر از «چرا این فرمول این‌طور شد» لذت نمی‌بری، این سه سال طولانی می‌شود.',
    heavySubjects: ['حسابان', 'هندسه', 'فیزیک', 'گسسته'],
    riasec: { I: 1.0, R: 0.7, C: 0.4, A: 0.2, E: 0.2, S: 0.1 },
    aptitude: { numerical: 1.0, abstract: 0.9, spatial: 0.7, mechanical: 0.5, verbal: 0.4 },
    values: { achievement: 0.8, independence: 0.6, conditions: 0.5, recognition: 0.5 },
    personality: { C: 0.8, O: 0.7, N: -0.3 },
    grades: { math: 1.0, science: 0.6, english: 0.3 },
    leadsTo: [
      'مهندسی (کامپیوتر، برق، مکانیک، عمران، صنایع)',
      'علوم پایه (ریاضی، فیزیک، آمار)',
      'معماری',
      'هوش مصنوعی و علم داده',
    ],
    caution:
      'محبوب‌ترین انتخاب خانواده‌هاست، ولی سخت‌ترین شاخه از نظر حجم درس انتزاعی. نمره‌ی خوب ریاضی در نهم لزوماً یعنی توانایی حسابان نیست.',
  },
  {
    key: 'tajrobi',
    title: 'علوم تجربی',
    short: 'تجربی',
    reality:
      'زیست، شیمی و فیزیک با حجم حفظیات بالا در کنار استدلال. پرجمعیت‌ترین و رقابتی‌ترین شاخه‌ی کنکور.',
    heavySubjects: ['زیست‌شناسی', 'شیمی', 'فیزیک', 'ریاضی'],
    riasec: { I: 1.0, S: 0.6, R: 0.4, C: 0.4, A: 0.2, E: 0.2 },
    aptitude: { verbal: 0.7, numerical: 0.7, abstract: 0.8, spatial: 0.5, mechanical: 0.2 },
    values: { achievement: 0.8, recognition: 0.7, relationships: 0.6, conditions: 0.6 },
    personality: { C: 0.9, O: 0.5, N: -0.4 },
    grades: { science: 1.0, math: 0.6, literature: 0.3 },
    leadsTo: [
      'پزشکی، دندان‌پزشکی، داروسازی',
      'پرستاری، فیزیوتراپی، تغذیه، مامایی',
      'زیست‌فناوری، ژنتیک، علوم آزمایشگاهی',
      'دامپزشکی، کشاورزی، محیط زیست',
    ],
    caution:
      'انتخاب تجربی فقط برای «پزشک شدن» ریسک بزرگی است: سهم قبولی پزشکی از کل داوطلبان تجربی بسیار کوچک است. باید گزینه‌ی دوم و سوم هم برایت جذاب باشد.',
  },
  {
    key: 'ensani',
    title: 'ادبیات و علوم انسانی',
    short: 'انسانی',
    reality:
      'کار با متن، تاریخ، جامعه، اقتصاد و حقوق. حجم خواندن و نوشتن بالا و نیاز به تحلیل استدلالی، نه صرفاً حفظ کردن.',
    heavySubjects: ['ادبیات', 'عربی', 'فلسفه و منطق', 'اقتصاد', 'جامعه‌شناسی'],
    riasec: { S: 0.9, A: 0.7, E: 0.7, I: 0.6, C: 0.4, R: 0.1 },
    aptitude: { verbal: 1.0, abstract: 0.6, numerical: 0.3, spatial: 0.2, mechanical: 0.1 },
    values: { relationships: 0.8, recognition: 0.7, independence: 0.6, achievement: 0.6 },
    personality: { O: 0.8, E: 0.5, A: 0.5, C: 0.6 },
    grades: { literature: 1.0, social: 0.9, english: 0.5 },
    leadsTo: [
      'حقوق، علوم سیاسی، روابط بین‌الملل',
      'روان‌شناسی، مشاوره، علوم تربیتی',
      'مدیریت، حسابداری، اقتصاد',
      'مترجمی، ادبیات، روزنامه‌نگاری، علوم ارتباطات',
    ],
    caution:
      'برچسب «شاخه‌ی آسان» درباره‌ی انسانی نادرست است. رقابت رشته‌های پرطرفدارش (حقوق، روان‌شناسی) به‌اندازه‌ی تجربی سنگین است.',
  },
  {
    key: 'fanni',
    title: 'فنی و حرفه‌ای',
    short: 'فنی',
    reality:
      'یادگیری یک مهارت عملی مشخص در کارگاه، در کنار درس‌های نظری سبک‌تر. از همان سال دهم با ابزار و دستگاه کار می‌کنی.',
    heavySubjects: ['کارگاه تخصصی', 'ریاضی کاربردی', 'دانش فنی پایه'],
    riasec: { R: 1.0, C: 0.6, I: 0.5, E: 0.4, A: 0.3, S: 0.2 },
    aptitude: { mechanical: 1.0, spatial: 0.8, numerical: 0.6, abstract: 0.5, verbal: 0.3 },
    values: { conditions: 0.8, independence: 0.7, achievement: 0.7, support: 0.5 },
    personality: { C: 0.7, O: 0.4, N: -0.2 },
    leadsTo: [
      'کاردانی و کارشناسی فنی (برق، مکانیک، کامپیوتر، ساختمان)',
      'ورود زودهنگام به بازار کار با مدرک مهارتی',
      'کارآفرینی و کسب‌وکار فنی مستقل',
    ],
    grades: { math: 0.6, science: 0.5 },
    caution:
      'انگ اجتماعی «فنی برای درس‌نخوان‌ها» غلط است، اما راه ادامه‌ی تحصیل تا مقاطع بالا از این مسیر سخت‌تر و پیچیده‌تر است. آگاهانه انتخابش کن، نه از سر ناچاری.',
  },
  {
    key: 'kardanesh',
    title: 'کاردانش',
    short: 'کاردانش',
    reality:
      'کوتاه‌ترین مسیر تا یک مهارت درآمدزا. تمرکز روی یک حرفه‌ی مشخص و گرفتن مدرک مهارت در کنار دیپلم.',
    heavySubjects: ['کارگاه مهارتی', 'درس‌های عمومی'],
    riasec: { R: 0.9, C: 0.7, E: 0.6, A: 0.4, S: 0.3, I: 0.2 },
    aptitude: { mechanical: 0.8, spatial: 0.6, numerical: 0.4, verbal: 0.3, abstract: 0.3 },
    values: { conditions: 0.9, independence: 0.7, support: 0.6, achievement: 0.5 },
    personality: { C: 0.6, E: 0.4 },
    grades: {},
    leadsTo: [
      'اشتغال مستقیم با مدرک مهارتی',
      'کاردانی پیوسته در همان رشته‌ی مهارتی',
      'راه‌اندازی کسب‌وکار کوچک',
    ],
    caution:
      'اگر هدفت رسیدن به کارشناسی و بالاتر است، این مسیر بیشترین محدودیت را دارد. برای کسی مناسب است که می‌خواهد زودتر وارد بازار کار شود.',
  },
  {
    key: 'honar',
    title: 'هنر',
    short: 'هنر',
    reality:
      'کار عملی در یک رشته‌ی هنری مشخص (گرافیک، نقاشی، موسیقی، نمایش، معماری داخلی) به‌همراه درس‌های نظری هنر.',
    heavySubjects: ['کارگاه هنری', 'خلاقیت تصویری', 'تاریخ هنر'],
    riasec: { A: 1.0, I: 0.5, R: 0.5, S: 0.4, E: 0.4, C: 0.2 },
    aptitude: { spatial: 0.9, abstract: 0.7, verbal: 0.5, mechanical: 0.3, numerical: 0.2 },
    values: { independence: 0.9, achievement: 0.7, recognition: 0.6, relationships: 0.5 },
    personality: { O: 1.0, C: 0.4, E: 0.3 },
    grades: { art: 1.0, literature: 0.4 },
    leadsTo: [
      'گرافیک، نقاشی، مجسمه‌سازی، عکاسی',
      'معماری داخلی، طراحی صنعتی، طراحی لباس',
      'موسیقی، نمایش، سینما، انیمیشن',
    ],
    caution:
      'ورود به دانشگاه هنر به آزمون عملی نیاز دارد؛ علاقه به‌تنهایی کافی نیست و باید از همین حالا نمونه‌کار بسازی. درآمد در سال‌های اول معمولاً نامنظم است.',
  },
]

export const TRACK_BY_KEY: Record<TrackKey, Track> = Object.fromEntries(
  TRACKS.map((t) => [t.key, t]),
) as Record<TrackKey, Track>

export const TRACK_LABEL: Record<TrackKey, string> = Object.fromEntries(
  TRACKS.map((t) => [t.key, t.title]),
) as Record<TrackKey, string>

/** وزن هر منبع داده در امتیاز نهایی تطابق — در گزارش نمایش داده می‌شود */
export const FIT_WEIGHTS = {
  riasec: 0.3,
  aptitude: 0.35,
  values: 0.15,
  personality: 0.1,
  grades: 0.1,
} as const

export const FIT_WEIGHT_LABEL: Record<keyof typeof FIT_WEIGHTS, string> = {
  riasec: 'رغبت‌ها',
  aptitude: 'استعدادها',
  values: 'ارزش‌ها',
  personality: 'شخصیت',
  grades: 'نمرات درسی',
}
