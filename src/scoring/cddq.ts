import {
  CDDQ_CLUSTER_LABEL,
  CDDQ_CLUSTER_OF,
  CDDQ_ITEMS,
  CDDQ_SCALE_LABEL,
  CDDQ_VALIDITY_IDS,
} from '../data/cddq'
import type { CddqCluster, CddqScale } from '../types'

// ─────────────────────────────────────────────────────────────────
// نمره‌دهی CDDQ — تعیین‌کننده‌ی قالب کل گزارش
//
// این ماژول به سه سؤال جواب می‌دهد:
//   ۱. آیا اصلاً دشواری جدی وجود دارد؟
//   ۲. ریشه‌اش کجاست: انگیزه، اطلاعات، یا تعارض؟
//   ۳. آیا ریشه بیرونی است (فشار خانواده) یا درونی؟
//
// اگر پاسخ سوم مثبت باشد، توصیه‌ی رشته دیگر «حکم» نیست؛
// شواهدی است برای یک گفت‌وگوی خانوادگی. ساخت گزارش بر همین
// اساس تغییر می‌کند.
// ─────────────────────────────────────────────────────────────────

const SCALES = Object.keys(CDDQ_CLUSTER_OF) as CddqScale[]
const CLUSTERS: CddqCluster[] = ['readiness', 'lackOfInformation', 'inconsistentInformation']

/** میانگین ۵٫۵ و بالاتر روی مقیاس ۱–۹ = دشواری قابل توجه */
export const CDDQ_FLAG = 5.5
/** ۷ و بالاتر = دشواری شدید که باید در صدر گزارش بیاید */
export const CDDQ_SEVERE = 7

export interface CddqResult {
  scale: Record<CddqScale, number>
  cluster: Record<CddqCluster, number>
  overall: number
  /** زیرمقیاس‌های پرچم‌خورده، از شدید به خفیف */
  flagged: CddqScale[]
  /** پاسخ‌دهی بی‌دقت تشخیص داده شد؟ */
  validityConcern: boolean
  /** فشار بیرونی (خانواده و اطرافیان) در سطح قابل توجه است؟ */
  familyPressure: boolean
  familyPressureSevere: boolean
  /** اضطراب و بلاتکلیفی کلی در سطح قابل توجه است؟ */
  anxiety: boolean
  /** مشکل اصلی صرفاً ندانستن است، نه تعارض یا اضطراب؟ */
  primarilyInformational: boolean
  /** خوشه‌ی غالب */
  dominantCluster: CddqCluster
}

export function scoreCddq(answers: Record<string, number>): CddqResult {
  const sums = Object.fromEntries(SCALES.map((s) => [s, 0])) as Record<CddqScale, number>
  const counts = Object.fromEntries(SCALES.map((s) => [s, 0])) as Record<CddqScale, number>

  for (const item of CDDQ_ITEMS) {
    if (item.key === '_validity') continue
    const v = answers[item.id]
    if (typeof v !== 'number') continue
    sums[item.key as CddqScale] += v
    counts[item.key as CddqScale] += 1
  }

  const scale = Object.fromEntries(
    SCALES.map((s) => [s, counts[s] ? sums[s] / counts[s] : 0]),
  ) as Record<CddqScale, number>

  const cluster = Object.fromEntries(
    CLUSTERS.map((c) => {
      const members = SCALES.filter((s) => CDDQ_CLUSTER_OF[s] === c)
      return [c, members.reduce((t, s) => t + scale[s], 0) / members.length]
    }),
  ) as Record<CddqCluster, number>

  // نمره‌ی کلی استاندارد CDDQ خوشه‌ی «عدم آمادگی» را وارد نمی‌کند،
  // چون ماهیتاً پیش از تصمیم است نه درونِ آن.
  const overall = (cluster.lackOfInformation + cluster.inconsistentInformation) / 2

  const flagged = SCALES.filter((s) => scale[s] >= CDDQ_FLAG).sort((a, b) => scale[b] - scale[a])

  // اعتبارسنجی: آیتم اول باید ۱ باشد، آیتم دوم ادعای غیرواقعی است
  const v1 = answers['cd_v1']
  const v2 = answers['cd_v2']
  const validityConcern =
    (typeof v1 === 'number' && v1 > 3) || (typeof v2 === 'number' && v2 >= 8)

  const dominantCluster = [...CLUSTERS].sort((a, b) => cluster[b] - cluster[a])[0]

  return {
    scale,
    cluster,
    overall,
    flagged,
    validityConcern,
    familyPressure: scale.externalConflict >= CDDQ_FLAG,
    familyPressureSevere: scale.externalConflict >= CDDQ_SEVERE,
    anxiety: scale.indecisiveness >= CDDQ_FLAG || scale.beliefs >= CDDQ_FLAG,
    primarilyInformational:
      dominantCluster === 'lackOfInformation' &&
      cluster.lackOfInformation - cluster.inconsistentInformation >= 1 &&
      scale.externalConflict < CDDQ_FLAG,
    dominantCluster,
  }
}

export { CDDQ_CLUSTER_LABEL, CDDQ_SCALE_LABEL, CDDQ_VALIDITY_IDS }
