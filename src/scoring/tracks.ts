import { FIT_WEIGHTS, TRACKS, type Track } from '../data/tracks'
import { APTITUDE_ORDER, BIGFIVE_ORDER, GRADE_SUBJECTS, RIASEC_ORDER, VALUE_ORDER } from '../types'
import type { GradeSubject, IntakeAnswers, TrackKey } from '../types'
import type { RiasecResult } from './riasec'
import type { AptitudeResult } from './aptitude'
import type { BigFiveResult } from './bigfive'
import type { ValuesResult } from './values'

// ─────────────────────────────────────────────────────────────────
// موتور تطابق شاخه
//
// هر شاخه یک بردار انتظار دارد (در data/tracks.ts) و نیم‌رخ
// دانش‌آموز هم یک بردار است. امتیاز تطابق = میانگین وزن‌دار
// همبستگی این بردارها در پنج حوزه.
//
// وزن‌ها ثابت و قابل نمایش‌اند؛ در گزارش به کاربر نشان داده
// می‌شوند تا معلوم باشد نتیجه از کجا آمده است.
// ─────────────────────────────────────────────────────────────────

/**
 * تطابق بردار نیم‌رخ با بردار انتظار شاخه.
 * وزن هر بُعد از تعریف شاخه می‌آید و امتیاز آن بُعد از نیم‌رخ فرد.
 * خروجی ۰ تا ۱۰۰.
 */
function weightedFit<K extends string>(
  keys: readonly K[],
  profile: Record<K, number>,
  expect: Partial<Record<K, number>>,
): number {
  let num = 0
  let den = 0
  for (const k of keys) {
    const w = expect[k]
    if (w === undefined || w <= 0) continue
    num += w * Math.max(0, Math.min(100, profile[k]))
    den += w * 100
  }
  return den > 0 ? (num / den) * 100 : 50
}

/** نمرات درسی به مقیاس ۰ تا ۱۰۰؛ درس‌های بی‌پاسخ کنار گذاشته می‌شوند */
function gradeProfile(intake: IntakeAnswers): { profile: Record<GradeSubject, number>; any: boolean } {
  const profile = Object.fromEntries(GRADE_SUBJECTS.map((s) => [s, 50])) as Record<GradeSubject, number>
  let any = false
  for (const s of GRADE_SUBJECTS) {
    const g = intake.grades[s]
    if (typeof g === 'number') {
      profile[s] = (g / 20) * 100
      any = true
    }
  }
  return { profile, any }
}

export interface TrackFit {
  track: Track
  score: number
  parts: Record<keyof typeof FIT_WEIGHTS, number>
  /** قوی‌ترین دلیل موافق و قوی‌ترین دلیل مخالف */
  strongest: keyof typeof FIT_WEIGHTS
  weakest: keyof typeof FIT_WEIGHTS
}

export interface TrackRanking {
  fits: TrackFit[]
  top: TrackFit
  runnerUp: TrackFit
  /** فاصله‌ی کمتر از این مقدار یعنی دو گزینه عملاً هم‌ارزند */
  tied: boolean
  /** پراکندگی امتیازها؛ کم بودنش یعنی هیچ شاخه‌ای واقعاً برجسته نیست */
  spread: number
  /**
   * هیچ شاخه‌ای برجسته نیست — فاصله‌ی اول تا آخر هم کمتر از آستانه است.
   * در این حالت نام بردن از «دو گزینه‌ی هم‌ارز» گمراه‌کننده است، چون
   * در واقع هر شش شاخه هم‌ارزند.
   */
  noStandout: boolean
}

export const TIE_THRESHOLD = 8

export function rankTracks(
  riasec: RiasecResult,
  aptitude: AptitudeResult,
  bigfive: BigFiveResult,
  values: ValuesResult,
  intake: IntakeAnswers,
): TrackRanking {
  const { profile: grades, any: hasGrades } = gradeProfile(intake)

  // شخصیت: بعضی انتظارها منفی‌اند (مثلاً روان‌رنجوری پایین). برای
  // این‌ها قطب معکوس نیم‌رخ سنجیده می‌شود.
  const personalityFit = (t: Track): number => {
    let num = 0
    let den = 0
    for (const k of BIGFIVE_ORDER) {
      const w = t.personality[k]
      if (w === undefined || w === 0) continue
      const score = w > 0 ? bigfive.pct[k] : 100 - bigfive.pct[k]
      num += Math.abs(w) * score
      den += Math.abs(w) * 100
    }
    return den > 0 ? (num / den) * 100 : 50
  }

  const fits: TrackFit[] = TRACKS.map((track) => {
    const parts = {
      riasec: weightedFit(RIASEC_ORDER, riasec.pct, track.riasec),
      aptitude: weightedFit(APTITUDE_ORDER, aptitude.pct, track.aptitude),
      values: weightedFit(VALUE_ORDER, values.pct, track.values),
      personality: personalityFit(track),
      // اگر هیچ نمره‌ای وارد نشده یا شاخه به نمره‌ی خاصی حساس نیست، خنثی
      grades:
        hasGrades && Object.keys(track.grades).length > 0
          ? weightedFit(GRADE_SUBJECTS, grades, track.grades)
          : 50,
    }

    const score =
      parts.riasec * FIT_WEIGHTS.riasec +
      parts.aptitude * FIT_WEIGHTS.aptitude +
      parts.values * FIT_WEIGHTS.values +
      parts.personality * FIT_WEIGHTS.personality +
      parts.grades * FIT_WEIGHTS.grades

    const entries = Object.entries(parts) as Array<[keyof typeof FIT_WEIGHTS, number]>
    const sorted = [...entries].sort((a, b) => b[1] - a[1])

    return { track, score, parts, strongest: sorted[0][0], weakest: sorted[sorted.length - 1][0] }
  }).sort((a, b) => b.score - a.score)

  const spread = fits[0].score - fits[fits.length - 1].score

  return {
    fits,
    top: fits[0],
    runnerUp: fits[1],
    tied: fits[0].score - fits[1].score < TIE_THRESHOLD,
    spread,
    noStandout: spread < TIE_THRESHOLD,
  }
}

export function fitOf(ranking: TrackRanking, key: TrackKey): TrackFit {
  return ranking.fits.find((f) => f.track.key === key)!
}
