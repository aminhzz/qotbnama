import type { GradeSubject, IntakeAnswers, TrackKey } from '../types'

// ─────────────────────────────────────────────────────────────────
// ورودی اولیه — ۸ قلم اطلاعات
// نمرات درسی وزن کوچکی (۱۰٪) در امتیاز تطابق دارند، اما نقش
// مهم‌تری در واقع‌بینانه کردن گزارش بازی می‌کنند.
// دو سؤال آخر (خواسته‌ی خانواده و خواسته‌ی خودت) پایه‌ی تشخیص
// تعارض بیرونی‌اند.
// ─────────────────────────────────────────────────────────────────

export const SUBJECT_LABEL: Record<GradeSubject, string> = {
  math: 'ریاضی',
  science: 'علوم تجربی',
  literature: 'ادبیات فارسی',
  social: 'مطالعات اجتماعی',
  english: 'زبان انگلیسی',
  art: 'فرهنگ و هنر',
}

export const PREFERENCE_OPTIONS: Array<{ value: TrackKey | 'none' | 'unknown'; label: string }> = [
  { value: 'riazi', label: 'ریاضی و فیزیک' },
  { value: 'tajrobi', label: 'علوم تجربی' },
  { value: 'ensani', label: 'ادبیات و علوم انسانی' },
  { value: 'fanni', label: 'فنی و حرفه‌ای' },
  { value: 'kardanesh', label: 'کاردانش' },
  { value: 'honar', label: 'هنر' },
  { value: 'none', label: 'هیچ رشته‌ی خاصی' },
  { value: 'unknown', label: 'نمی‌دانم' },
]

export const GRADE_OPTIONS = ['پایه هشتم', 'پایه نهم', 'پایه دهم', 'غیر از این‌ها']

export const GENDER_OPTIONS = ['دختر', 'پسر', 'ترجیح می‌دهم نگویم']

export const EMPTY_INTAKE: IntakeAnswers = {
  name: '',
  grade: 'پایه نهم',
  gender: '',
  grades: { math: null, science: null, literature: null, social: null, english: null, art: null },
  familyPreference: 'unknown',
  ownPreference: 'unknown',
}

export function isIntakeComplete(v: IntakeAnswers): boolean {
  return v.name.trim().length > 0 && v.grade.length > 0
}
