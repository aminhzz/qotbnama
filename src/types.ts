import type { FigureSpec } from './components/figures/spec'

// ─────────────────────────────────────────────────────────────────
// انواع مشترک کل اپلیکیشن
// ─────────────────────────────────────────────────────────────────

/** شش تیپ هالند */
export type RiasecKey = 'R' | 'I' | 'A' | 'S' | 'E' | 'C'
export const RIASEC_ORDER: RiasecKey[] = ['R', 'I', 'A', 'S', 'E', 'C']

/** پنج خرده‌آزمون استعداد (هم‌ارز خرده‌آزمون‌های DAT) */
export type AptitudeKey = 'verbal' | 'numerical' | 'abstract' | 'spatial' | 'mechanical'
export const APTITUDE_ORDER: AptitudeKey[] = [
  'verbal',
  'numerical',
  'abstract',
  'spatial',
  'mechanical',
]

/** پنج عامل بزرگ شخصیت */
export type BigFiveKey = 'O' | 'C' | 'E' | 'A' | 'N'
export const BIGFIVE_ORDER: BigFiveKey[] = ['O', 'C', 'E', 'A', 'N']

/** شش ارزش کاری (چارچوب سوپر) */
export type ValueKey =
  | 'achievement'
  | 'independence'
  | 'recognition'
  | 'relationships'
  | 'support'
  | 'conditions'
export const VALUE_ORDER: ValueKey[] = [
  'achievement',
  'independence',
  'recognition',
  'relationships',
  'support',
  'conditions',
]

/** ده زیرمقیاس CDDQ */
export type CddqScale =
  // خوشه ۱ — عدم آمادگی
  | 'motivation'
  | 'indecisiveness'
  | 'beliefs'
  // خوشه ۲ — کمبود اطلاعات
  | 'lackProcess'
  | 'lackSelf'
  | 'lackOccupations'
  | 'lackSources'
  // خوشه ۳ — اطلاعات ناسازگار
  | 'unreliable'
  | 'internalConflict'
  | 'externalConflict'

export type CddqCluster = 'readiness' | 'lackOfInformation' | 'inconsistentInformation'

/** شش شاخه‌ی دبیرستان */
export type TrackKey = 'riazi' | 'tajrobi' | 'ensani' | 'fanni' | 'kardanesh' | 'honar'

// ── آیتم‌ها ──────────────────────────────────────────────────────

/** آیتم لیکرتی — رغبت، شخصیت، ارزش‌ها، CDDQ */
export interface LikertItem {
  id: string
  text: string
  /** کلید سازه‌ای که این آیتم به آن نمره می‌دهد */
  key: string
  /** آیتم معکوس (نمره برعکس می‌شود) */
  reverse?: boolean
}

/** آیتم توانایی — چندگزینه‌ای با یک پاسخ درست */
export interface AbilityItem {
  id: string
  subtest: AptitudeKey
  /** صورت سؤال؛ برای آیتم‌های تصویری، متنِ راهنماست */
  prompt: string
  /** فریم‌های شکل صورت سؤال — برای سری‌های انتزاعی چند فریم پشت هم */
  stem?: FigureSpec[]
  /** آیا بعد از فریم‌های صورت سؤال، خانه‌ی «؟» نشان داده شود */
  stemQuery?: boolean
  /** برچسب متنی گزینه‌ها — همیشه لازم است (برای دسترس‌پذیری و صفحه‌خوان) */
  options: string[]
  /** شکل گزینه‌ها، وقتی گزینه‌ها تصویری‌اند */
  optionFigures?: FigureSpec[]
  answer: number
  /** توضیح پاسخ درست — برای بازبینی محتوا، به کاربر نشان داده نمی‌شود */
  rationale?: string
}

// ── پاسخ‌ها ──────────────────────────────────────────────────────

export interface IntakeAnswers {
  name: string
  grade: string
  gender: string
  /** نمره‌ی شش درس کلیدی، ۰ تا ۲۰ */
  grades: Record<GradeSubject, number | null>
  /** رشته‌ای که خانواده می‌خواهد */
  familyPreference: TrackKey | 'none' | 'unknown'
  /** رشته‌ای که خود دانش‌آموز فعلاً در ذهن دارد */
  ownPreference: TrackKey | 'none' | 'unknown'
}

export type GradeSubject = 'math' | 'science' | 'literature' | 'social' | 'english' | 'art'
export const GRADE_SUBJECTS: GradeSubject[] = [
  'math',
  'science',
  'literature',
  'social',
  'english',
  'art',
]

/** پاسخ‌ها به تفکیک بخش؛ کلید = شناسه‌ی آیتم */
export interface Answers {
  riasec: Record<string, number>
  bigfive: Record<string, number>
  values: Record<string, number>
  cddq: Record<string, number>
  /** ایندکس گزینه‌ی انتخابی؛ null یعنی بی‌پاسخ */
  aptitude: Record<string, number | null>
}

export type SectionId = 'intake' | 'riasec' | 'aptitude' | 'bigfive' | 'values' | 'cddq'

export interface SessionState {
  version: number
  startedAt: number
  intake: IntakeAnswers
  answers: Answers
  /** بخش‌هایی که کامل شده‌اند */
  completed: SectionId[]
  /** آخرین موقعیت کاربر برای ازسرگیری */
  cursor: { section: SectionId; page: number }
}
