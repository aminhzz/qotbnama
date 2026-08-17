import { describe, expect, it } from 'vitest'
import type { Answers, IntakeAnswers, RiasecKey } from '../types'
import { RIASEC_ITEMS } from '../data/riasec'
import { BIGFIVE_ITEMS } from '../data/bigfive'
import { VALUES_ITEMS } from '../data/values'
import { CDDQ_ITEMS } from '../data/cddq'
import { SUBTESTS } from '../data/aptitude'
import { EMPTY_INTAKE } from '../data/intake'
import { buildReport } from './report'
import { scoreRiasec } from './riasec'

// ─────────────────────────────────────────────────────────────────
// پروفایل‌های آزمون ساختگی.
//
// هدف این تست‌ها بررسی «درست بودن» توصیه‌ها نیست — چنین چیزی را
// فقط پژوهش میدانی مشخص می‌کند. هدف این است که موتور، ورودی‌های
// روشن و بدون ابهام را به همان نتیجه‌ای برساند که مدل نظری
// پیش‌بینی می‌کند، و در موارد مرزی سکوت کند به‌جای اینکه حدس بزند.
// ─────────────────────────────────────────────────────────────────

interface Profile {
  riasec: Partial<Record<RiasecKey, number>>
  riasecDefault?: number
  bigfive?: Partial<Record<string, number>>
  values?: Partial<Record<string, number>>
  cddq?: Partial<Record<string, number>>
  cddqDefault?: number
  /** کدام خرده‌آزمون‌ها را درست جواب بدهد */
  strongSubtests: string[]
  intake?: Partial<IntakeAnswers>
}

function makeAnswers(p: Profile): { intake: IntakeAnswers; answers: Answers } {
  const answers: Answers = { riasec: {}, bigfive: {}, values: {}, cddq: {}, aptitude: {} }

  for (const item of RIASEC_ITEMS) {
    answers.riasec[item.id] = p.riasec[item.key as RiasecKey] ?? p.riasecDefault ?? 3
  }
  for (const item of BIGFIVE_ITEMS) {
    const target = p.bigfive?.[item.key] ?? 3
    // آیتم معکوس باید طوری پاسخ بگیرد که نمره‌ی نهایی همان target شود
    answers.bigfive[item.id] = item.reverse ? 6 - target : target
  }
  for (const item of VALUES_ITEMS) {
    answers.values[item.id] = p.values?.[item.key] ?? 3
  }
  for (const item of CDDQ_ITEMS) {
    answers.cddq[item.id] =
      item.key === '_validity' ? 1 : (p.cddq?.[item.key] ?? p.cddqDefault ?? 2)
  }
  for (const sub of SUBTESTS) {
    const strong = p.strongSubtests.includes(sub.key)
    sub.items.forEach((item, i) => {
      // در خرده‌آزمون قوی همه درست؛ در ضعیف فقط یکی درست
      answers.aptitude[item.id] =
        strong || i === 0 ? item.answer : (item.answer + 1) % item.options.length
    })
  }

  return { intake: { ...EMPTY_INTAKE, name: 'آزمون', ...p.intake }, answers }
}

const run = (p: Profile) => {
  const { intake, answers } = makeAnswers(p)
  return buildReport(intake, answers)
}

// ── نیم‌رخ‌ها ────────────────────────────────────────────────────

describe('تطابق شاخه', () => {
  it('نیم‌رخ IRC با استعداد عددی/انتزاعی/فضایی بالا ⟵ ریاضی و فیزیک', () => {
    const r = run({
      riasec: { I: 5, R: 4, C: 4, A: 2, S: 1, E: 2 },
      strongSubtests: ['numerical', 'abstract', 'spatial'],
      bigfive: { C: 4, O: 4, N: 2 },
      values: { achievement: 5, independence: 4 },
      intake: { grades: { math: 19, science: 17, literature: 14, social: 13, english: 15, art: 12 } },
    })
    expect(r.ranking.top.track.key).toBe('riazi')
  })

  it('نیم‌رخ SIA با استعداد کلامی بالا و مکانیکی پایین ⟵ تجربی یا انسانی', () => {
    const r = run({
      riasec: { S: 5, I: 4, A: 4, C: 3, E: 3, R: 1 },
      strongSubtests: ['verbal', 'abstract'],
      bigfive: { C: 4, O: 4, A: 4 },
      values: { relationships: 5, recognition: 4 },
      intake: { grades: { math: 14, science: 17, literature: 19, social: 18, english: 17, art: 15 } },
    })
    expect(['tajrobi', 'ensani']).toContain(r.ranking.top.track.key)
  })

  it('نیم‌رخ RC با استعداد مکانیکی/فضایی بالا ⟵ فنی و حرفه‌ای یا کاردانش', () => {
    const r = run({
      riasec: { R: 5, C: 4, E: 3, I: 3, A: 2, S: 2 },
      strongSubtests: ['mechanical', 'spatial'],
      bigfive: { C: 4 },
      values: { conditions: 5, independence: 4 },
      intake: { grades: { math: 13, science: 13, literature: 11, social: 12, english: 11, art: 13 } },
    })
    expect(['fanni', 'kardanesh']).toContain(r.ranking.top.track.key)
  })

  it('نیم‌رخ کاملاً یکنواخت ⟵ هیچ شاخه‌ای برجسته اعلام نمی‌شود', () => {
    const r = run({ riasec: {}, riasecDefault: 3, strongSubtests: [] })
    expect(r.ranking.noStandout).toBe(true)
    expect(r.ranking.spread).toBeLessThan(8)
    expect(r.headline).not.toContain(r.ranking.top.track.title)
  })

  it('نیم‌رخ قطبی ⟵ یک شاخه واقعاً جلو می‌افتد', () => {
    const r = run({
      riasec: { I: 5, R: 5, C: 4, A: 1, S: 1, E: 1 },
      strongSubtests: ['numerical', 'abstract', 'spatial', 'mechanical'],
      bigfive: { C: 5, O: 5, N: 1 },
      values: { achievement: 5, independence: 5, conditions: 4, recognition: 2, relationships: 1, support: 2 },
      intake: { grades: { math: 20, science: 18, literature: 12, social: 11, english: 14, art: 10 } },
    })
    expect(r.ranking.noStandout).toBe(false)
    expect(r.ranking.spread).toBeGreaterThan(8)
  })

  it('وزن‌های تطابق روی هم ۱ می‌شوند', async () => {
    const { FIT_WEIGHTS } = await import('../data/tracks')
    const sum = Object.values(FIT_WEIGHTS).reduce((a, b) => a + b, 0)
    expect(sum).toBeCloseTo(1, 10)
  })
})

describe('دروازه‌بانی CDDQ', () => {
  it('فشار خانوادگی شدید ⟵ گزارش با همان بخش شروع می‌شود', () => {
    const r = run({
      riasec: { A: 5, I: 4, S: 3, R: 2, E: 3, C: 2 },
      strongSubtests: ['spatial', 'abstract'],
      cddq: { externalConflict: 8 },
      cddqDefault: 2,
      intake: { familyPreference: 'tajrobi', ownPreference: 'honar' },
    })
    expect(r.framing).toBe('family-first')
    expect(r.cddq.familyPressureSevere).toBe(true)
    expect(r.headline).toContain('مهم‌تر')
    // تعارض خانوادگی باید به‌عنوان یافته‌ی پرشدت ثبت شده باشد
    expect(r.conflicts.some((c) => c.severity === 'high')).toBe(true)
  })

  it('اضطراب و دودلی بالا ⟵ قالب «اول آمادگی»', () => {
    const r = run({
      riasec: { I: 5, R: 4, C: 3, A: 2, S: 2, E: 2 },
      strongSubtests: ['numerical', 'abstract'],
      cddq: { indecisiveness: 8, beliefs: 7, motivation: 6 },
      cddqDefault: 2,
    })
    expect(r.framing).toBe('readiness-first')
  })

  it('فقط کمبود اطلاعات ⟵ قالب مطمئن و پرچم «مشکل از جنس اطلاعات»', () => {
    const r = run({
      riasec: { I: 5, R: 4, C: 4, A: 2, S: 1, E: 2 },
      strongSubtests: ['numerical', 'abstract', 'spatial'],
      cddq: {
        lackProcess: 7,
        lackSelf: 6,
        lackOccupations: 7,
        lackSources: 6,
      },
      cddqDefault: 2,
    })
    expect(r.cddq.primarilyInformational).toBe(true)
    expect(r.framing).toBe('confident')
  })

  it('آیتم اعتبارسنجی نقض‌شده ⟵ هشدار اعتبار در گزارش می‌آید', () => {
    const { intake, answers } = makeAnswers({
      riasec: { I: 4 },
      riasecDefault: 3,
      strongSubtests: ['numerical'],
    })
    answers.cddq['cd_v1'] = 9
    const r = buildReport(intake, answers)
    expect(r.cddq.validityConcern).toBe(true)
    expect(r.caveats.join(' ')).toContain('اعتبارسنجی')
  })
})

describe('تمایزیافتگی رغبت', () => {
  it('پاسخ یکنواخت ⟵ نیم‌رخ تمایزنیافته و بدون اعلام کد سه‌حرفی', () => {
    const r = run({ riasec: {}, riasecDefault: 3, strongSubtests: [] })
    expect(r.riasec.differentiated).toBe(false)
    expect(r.riasec.differentiation).toBe(0)
    expect(r.headline).toContain('شکل مشخصی ندارد')
    expect(r.caveats.join(' ')).toContain('نیم‌رخ تخت')
  })

  it('نیم‌رخ قطبی ⟵ تمایزیافته با کد سه‌حرفی', () => {
    const r = run({
      riasec: { R: 5, I: 5, C: 4, A: 1, S: 1, E: 1 },
      strongSubtests: ['mechanical'],
    })
    expect(r.riasec.differentiated).toBe(true)
    expect(r.riasec.code).toBe('RIC')
  })

  it('همخوانی: دو حرف مجاور روی شش‌ضلعی ⟵ سطح ۳', () => {
    const s = scoreRiasec(
      Object.fromEntries(
        RIASEC_ITEMS.map((i) => [i.id, ({ R: 5, I: 4, A: 2, S: 1, E: 1, C: 2 } as never)[i.key]]),
      ),
    )
    expect(s.ranked.slice(0, 2)).toEqual(['R', 'I'])
    expect(s.consistency).toBe(3)
  })

  it('همخوانی: دو حرف روبه‌رو روی شش‌ضلعی ⟵ سطح ۱', () => {
    const s = scoreRiasec(
      Object.fromEntries(
        RIASEC_ITEMS.map((i) => [i.id, ({ R: 5, I: 1, A: 1, S: 4, E: 2, C: 2 } as never)[i.key]]),
      ),
    )
    expect(s.ranked.slice(0, 2)).toEqual(['R', 'S'])
    expect(s.consistency).toBe(1)
  })
})

describe('نمره‌دهی استعداد', () => {
  it('همه‌ی پاسخ‌ها درست ⟵ ۱۰۰٪ در هر خرده‌آزمون', () => {
    const r = run({
      riasec: { I: 4 },
      riasecDefault: 3,
      strongSubtests: ['verbal', 'numerical', 'abstract', 'spatial', 'mechanical'],
    })
    expect(r.aptitude.overall).toBe(100)
    expect(r.aptitude.unanswered).toBe(0)
  })

  it('سؤال بی‌پاسخ به‌عنوان بی‌پاسخ شمرده می‌شود، نه نادرست', () => {
    const { intake, answers } = makeAnswers({
      riasec: { I: 4 },
      riasecDefault: 3,
      strongSubtests: ['verbal'],
    })
    for (const item of SUBTESTS[4].items) answers.aptitude[item.id] = null
    const r = buildReport(intake, answers)
    expect(r.aptitude.unanswered).toBe(6)
    expect(r.aptitude.pct.mechanical).toBe(0)
    expect(r.caveats.join(' ')).toContain('بی‌پاسخ')
  })
})

describe('یکپارچگی بانک آیتم', () => {
  it('شناسه‌ی آیتم‌ها تکراری نیست', () => {
    const all = [
      ...RIASEC_ITEMS,
      ...BIGFIVE_ITEMS,
      ...VALUES_ITEMS,
      ...CDDQ_ITEMS,
      ...SUBTESTS.flatMap((s) => s.items),
    ].map((i) => i.id)
    expect(new Set(all).size).toBe(all.length)
  })

  it('هر تیپ هالند دقیقاً ۸ آیتم دارد', () => {
    for (const k of ['R', 'I', 'A', 'S', 'E', 'C']) {
      expect(RIASEC_ITEMS.filter((i) => i.key === k)).toHaveLength(8)
    }
  })

  it('هر عامل شخصیت ۶ آیتم دارد، نیمی معکوس', () => {
    for (const k of ['O', 'C', 'E', 'A', 'N']) {
      const items = BIGFIVE_ITEMS.filter((i) => i.key === k)
      expect(items).toHaveLength(6)
      expect(items.filter((i) => i.reverse)).toHaveLength(3)
    }
  })

  it('هر آیتم استعداد پاسخ درست معتبری دارد', () => {
    for (const sub of SUBTESTS) {
      for (const item of sub.items) {
        expect(item.answer).toBeGreaterThanOrEqual(0)
        expect(item.answer).toBeLessThan(item.options.length)
        if (item.optionFigures) {
          expect(item.optionFigures).toHaveLength(item.options.length)
        }
      }
    }
  })

  it('آیتم‌های CDDQ: ۳۴ نمره‌ای + ۲ اعتبارسنجی', () => {
    expect(CDDQ_ITEMS.filter((i) => i.key !== '_validity')).toHaveLength(34)
    expect(CDDQ_ITEMS.filter((i) => i.key === '_validity')).toHaveLength(2)
  })
})
