import { OCCUPATIONS, type Occupation } from '../data/occupations'
import { hexDistance, RIASEC_LABEL } from './riasec'
import { APTITUDE_LABEL } from '../data/aptitude'
import type { AptitudeKey, RiasecKey } from '../types'
import type { RiasecResult } from './riasec'
import type { AptitudeResult } from './aptitude'

// ─────────────────────────────────────────────────────────────────
// تطابق شغلی
//
// دو خروجی تولید می‌شود:
//   • مشاغل هم‌جهت: کد هالندشان به کد فرد نزدیک است و استعداد
//     لازمشان با نیم‌رخ او می‌خواند.
//   • مشاغلی که برای این فرد گران تمام می‌شوند: هم رغبتش در نقطه‌ی
//     مقابل است، هم استعداد کلیدی‌شان از نیم‌رخ او فاصله دارد.
//
// نکته‌ی مهم: هیچ شغلی صرفاً به‌خاطر «استعداد پایین» کنار گذاشته
// نمی‌شود. شرط، هم‌زمانیِ بی‌علاقگی و شکاف استعدادی است — چون
// استعداد قابل تقویت است، اما بیزاری از ماهیت کار معمولاً نه.
// ─────────────────────────────────────────────────────────────────

/** هم‌خوانی کد سه‌حرفی شغل با نیم‌رخ فرد، ۰ تا ۱۰۰ */
function codeMatch(code: RiasecKey[], ranked: RiasecKey[]): number {
  // حروف شغل وزن نزولی دارند؛ حروف فرد هم همین‌طور
  const weights = [3, 2, 1]
  let score = 0
  let max = 0
  code.forEach((letter, i) => {
    const best = Math.min(...ranked.slice(0, 3).map((r) => hexDistance(letter, r)))
    // فاصله ۰ ⟵ ۱، فاصله ۳ ⟵ ۰
    score += weights[i] * (1 - best / 3)
    max += weights[i]
  })
  return (score / max) * 100
}

/** فاصله‌ی استعداد فرد تا کف لازم شغل. مثبت = کمبود */
function aptitudeGap(
  needs: Partial<Record<AptitudeKey, number>>,
  pct: Record<AptitudeKey, number>,
): { gap: number; worst: AptitudeKey | null } {
  let total = 0
  let n = 0
  let worst: AptitudeKey | null = null
  let worstGap = 0
  for (const [k, need] of Object.entries(needs) as Array<[AptitudeKey, number]>) {
    const d = need * 100 - pct[k]
    total += Math.max(0, d)
    n += 1
    if (d > worstGap) {
      worstGap = d
      worst = k
    }
  }
  return { gap: n ? total / n : 0, worst }
}

export interface OccupationMatch {
  occ: Occupation
  fit: number
  codeFit: number
  gap: number
  /** استعدادی که بیشترین فاصله را دارد — برای توضیح دلیل */
  weakest: AptitudeKey | null
}

export interface OccupationAdvice {
  /** ۱۲ شغل هم‌جهت با نیم‌رخ */
  suited: OccupationMatch[]
  /** ۶ شغلی که با این نیم‌رخ گران تمام می‌شوند، با دلیل */
  avoid: Array<OccupationMatch & { reason: string }>
}

const AVOID_CODE_CEILING = 42 // رغبت واقعاً در نقطه‌ی مقابل
const AVOID_GAP_FLOOR = 22 // شکاف استعدادی معنادار

export function matchOccupations(
  riasec: RiasecResult,
  aptitude: AptitudeResult,
): OccupationAdvice {
  const scored: OccupationMatch[] = OCCUPATIONS.map((occ) => {
    const codeFit = codeMatch(occ.code, riasec.ranked)
    const { gap, worst } = aptitudeGap(occ.needs, aptitude.pct)
    // رغبت وزن بیشتری دارد؛ استعداد جریمه‌ی نرم اعمال می‌کند
    const fit = Math.max(0, codeFit - gap * 0.55)
    return { occ, fit, codeFit, gap, weakest: worst }
  })

  const suited = [...scored].sort((a, b) => b.fit - a.fit).slice(0, 12)

  const avoid = scored
    .filter((m) => m.codeFit <= AVOID_CODE_CEILING && m.gap >= AVOID_GAP_FLOOR)
    .sort((a, b) => a.codeFit - b.codeFit || b.gap - a.gap)
    .slice(0, 6)
    .map((m) => ({
      ...m,
      reason: buildReason(m, riasec),
    }))

  return { suited, avoid }
}

function buildReason(m: OccupationMatch, riasec: RiasecResult): string {
  const primary = m.occ.code[0]
  const interest = `این شغل عمدتاً از جنس «${RIASEC_LABEL[primary]}» است، و همین تیپ در نیم‌رخ تو پایین‌ترین‌هاست`
  const skill = m.weakest
    ? ` و ${APTITUDE_LABEL[m.weakest]} که ستون اصلی این کار است، در آزمون تو نقطه‌ی قوت نبود`
    : ''
  const closing = `. رغبت اصلی تو «${RIASEC_LABEL[riasec.ranked[0]]}» است — یعنی اگر وارد این مسیر شوی، هر روز کاری می‌کنی که ماهیتش با ترجیح تو نمی‌خواند`
  return interest + skill + closing + '.'
}
