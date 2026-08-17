import { useMemo, useState } from 'react'
import type { SectionId } from './types'
import { useSession } from './hooks/useSession'
import { buildReport } from './scoring/report'

import { RIASEC_ITEMS, RIASEC_PROMPT, RIASEC_SCALE } from './data/riasec'
import { BIGFIVE_ITEMS, BIGFIVE_PROMPT, BIGFIVE_SCALE } from './data/bigfive'
import { VALUES_ITEMS, VALUES_PROMPT, VALUES_SCALE } from './data/values'
import { CDDQ_ANCHORS, CDDQ_ITEMS, CDDQ_MAX, CDDQ_MIN, CDDQ_PROMPT } from './data/cddq'

import { Landing } from './screens/Landing'
import { IntakeScreen } from './screens/IntakeScreen'
import { LikertSection } from './screens/LikertSection'
import { AptitudeScreen } from './screens/AptitudeScreen'
import { ReportScreen } from './screens/ReportScreen'
import { HexMark } from './components/Hexagon'

// ─────────────────────────────────────────────────────────────────
// ماشین حالت سفر کاربر.
//
// ترتیب بخش‌ها عمدی است:
//   ورودی → رغبت → استعداد → شخصیت → ارزش‌ها → CDDQ
// رغبت اول می‌آید چون آسان و جذاب است و کاربر را وارد کار می‌کند.
// استعداد (زمان‌دار و پرفشار) وقتی می‌آید که هنوز خسته نشده.
// CDDQ آخر می‌آید چون شخصی‌ترین بخش است و بعد از یک ساعت کار
// مشترک، صادقانه‌تر جواب داده می‌شود.
// ─────────────────────────────────────────────────────────────────

type Stage = 'landing' | SectionId | 'report'

const FLOW: SectionId[] = ['intake', 'riasec', 'aptitude', 'bigfive', 'values', 'cddq']
const TOTAL_STEPS = FLOW.length

/** سهم هر بخش از نوار پیشرفت کلی، متناسب با تعداد آیتم‌هایش */
const WEIGHTS: Record<SectionId, number> = {
  intake: 8,
  riasec: RIASEC_ITEMS.length,
  aptitude: 30,
  bigfive: BIGFIVE_ITEMS.length,
  values: VALUES_ITEMS.length,
  cddq: CDDQ_ITEMS.length,
}
const TOTAL_WEIGHT = FLOW.reduce((s, k) => s + WEIGHTS[k], 0)

function progressBefore(section: SectionId): number {
  const i = FLOW.indexOf(section)
  return FLOW.slice(0, i).reduce((s, k) => s + WEIGHTS[k], 0) / TOTAL_WEIGHT
}
const span = (section: SectionId) => WEIGHTS[section] / TOTAL_WEIGHT

const CDDQ_SCALE = Array.from({ length: CDDQ_MAX - CDDQ_MIN + 1 }, (_, i) => ({
  value: CDDQ_MIN + i,
  label: `${CDDQ_MIN + i}`,
}))

export default function App() {
  const { session, restored, setIntake, answer, setCursor, complete, reset } = useSession()
  const [stage, setStage] = useState<Stage>('landing')

  const hasProgress =
    restored && (session.completed.length > 0 || session.intake.name.trim().length > 0)

  function go(next: Stage) {
    setStage(next)
    if (next !== 'landing' && next !== 'report') setCursor(next, 0)
    window.scrollTo({ top: 0 })
  }

  function finish(section: SectionId) {
    complete(section)
    const i = FLOW.indexOf(section)
    go(i === FLOW.length - 1 ? 'report' : FLOW[i + 1])
  }

  const stepOf = (s: SectionId) => FLOW.indexOf(s) + 1

  // گزارش فقط وقتی همه‌ی بخش‌ها تمام شده‌اند ساخته می‌شود
  const report = useMemo(
    () => (stage === 'report' ? buildReport(session.intake, session.answers) : null),
    [stage, session.intake, session.answers],
  )

  // ── ورود ────────────────────────────────────────────────────
  if (stage === 'landing') {
    return (
      <Landing
        hasSession={hasProgress}
        onStart={() => {
          if (!hasProgress) {
            go('intake')
            return
          }
          // جلسه‌ی نیمه‌تمام از اولین بخش ناتمام ادامه می‌یابد؛
          // جلسه‌ی کامل مستقیم به گزارش می‌رود
          const next = FLOW.find((s) => !session.completed.includes(s))
          go(next ?? 'report')
        }}
      />
    )
  }

  // ── ورودی اولیه ─────────────────────────────────────────────
  if (stage === 'intake') {
    return (
      <IntakeScreen
        value={session.intake}
        onChange={setIntake}
        onNext={() => finish('intake')}
        step={stepOf('intake')}
        totalSteps={TOTAL_STEPS}
        progress={progressBefore('intake') + span('intake') * 0.5}
      />
    )
  }

  // ── رغبت ────────────────────────────────────────────────────
  if (stage === 'riasec') {
    return (
      <LikertSection
        eyebrow="آزمون یک از پنج"
        title="رغبت‌سنج RIASEC"
        lead="۴۸ فعالیت می‌بینی. برای هرکدام فقط بگو چقدر دوست داری آن را انجام بدهی — نه اینکه چقدر در آن خوبی، و نه اینکه چقدر پولساز است. این دو سؤال جای دیگری پرسیده می‌شوند."
        note="سریع جواب بده. اولین حسی که به هر جمله داری، معمولاً دقیق‌ترین است."
        prompt={RIASEC_PROMPT}
        items={RIASEC_ITEMS}
        scale={RIASEC_SCALE}
        perPage={8}
        answers={session.answers.riasec}
        onAnswer={(id, v) => answer('riasec', id, v)}
        onFinish={() => finish('riasec')}
        step={stepOf('riasec')}
        totalSteps={TOTAL_STEPS}
        baseProgress={progressBefore('riasec')}
        progressSpan={span('riasec')}
      />
    )
  }

  // ── استعداد ─────────────────────────────────────────────────
  if (stage === 'aptitude') {
    return (
      <AptitudeScreen
        answers={session.answers.aptitude}
        onAnswer={(id, v) => answer('aptitude', id, v)}
        onFinish={() => finish('aptitude')}
        step={stepOf('aptitude')}
        totalSteps={TOTAL_STEPS}
        baseProgress={progressBefore('aptitude')}
        progressSpan={span('aptitude')}
      />
    )
  }

  // ── شخصیت ───────────────────────────────────────────────────
  if (stage === 'bigfive') {
    return (
      <LikertSection
        eyebrow="آزمون سه از پنج"
        title="پنج عامل بزرگ شخصیت"
        lead="۳۰ جمله درباره‌ی خودت. بگو هرکدام چقدر درباره‌ی تو درست است. پاسخ درست و غلط ندارد و هیچ‌کدام از این ویژگی‌ها «خوب» یا «بد» نیستند."
        note="جوری جواب بده که واقعاً هستی، نه جوری که دوست داری باشی. بعضی جمله‌ها عمداً برعکس نوشته شده‌اند، پس با دقت بخوان."
        prompt={BIGFIVE_PROMPT}
        items={BIGFIVE_ITEMS}
        scale={BIGFIVE_SCALE}
        perPage={8}
        answers={session.answers.bigfive}
        onAnswer={(id, v) => answer('bigfive', id, v)}
        onFinish={() => finish('bigfive')}
        step={stepOf('bigfive')}
        totalSteps={TOTAL_STEPS}
        baseProgress={progressBefore('bigfive')}
        progressSpan={span('bigfive')}
      />
    )
  }

  // ── ارزش‌ها ─────────────────────────────────────────────────
  if (stage === 'values') {
    return (
      <LikertSection
        eyebrow="آزمون چهار از پنج"
        title="ارزش‌های کاری"
        lead="۲۴ چیزی که یک شغل می‌تواند به آدم بدهد. بگو هرکدام برای شغل آینده‌ی تو چقدر مهم است."
        note="طبیعی است که همه‌شان به‌نظرت مهم بیایند. مهم نیست — تحلیل بر پایه‌ی ترتیب اولویت‌های تو انجام می‌شود، نه نمره‌ی خام."
        prompt={VALUES_PROMPT}
        items={VALUES_ITEMS}
        scale={VALUES_SCALE}
        perPage={8}
        answers={session.answers.values}
        onAnswer={(id, v) => answer('values', id, v)}
        onFinish={() => finish('values')}
        step={stepOf('values')}
        totalSteps={TOTAL_STEPS}
        baseProgress={progressBefore('values')}
        progressSpan={span('values')}
      />
    )
  }

  // ── CDDQ ────────────────────────────────────────────────────
  if (stage === 'cddq') {
    return (
      <LikertSection
        eyebrow="آزمون پنج از پنج — مهم‌ترین بخش"
        title="دشواری‌های تصمیم‌گیری"
        lead="چهار آزمون قبلی گفتند که هستی. این یکی می‌گوید چه چیزی جلوی تصمیمت را گرفته — و همین، قالب کل گزارش تو را تعیین می‌کند."
        note="این بخش فقط وقتی مفید است که صادقانه پر شود. هیچ‌کس جز خودت این پاسخ‌ها را نمی‌بیند؛ چیزی روی هیچ سروری ذخیره نمی‌شود."
        prompt={CDDQ_PROMPT}
        items={CDDQ_ITEMS}
        scale={CDDQ_SCALE}
        anchors={CDDQ_ANCHORS}
        perPage={6}
        answers={session.answers.cddq}
        onAnswer={(id, v) => answer('cddq', id, v)}
        onFinish={() => finish('cddq')}
        step={stepOf('cddq')}
        totalSteps={TOTAL_STEPS}
        baseProgress={progressBefore('cddq')}
        progressSpan={span('cddq')}
      />
    )
  }

  // ── گزارش ───────────────────────────────────────────────────
  if (stage === 'report' && report) {
    return (
      <ReportScreen
        report={report}
        onRestart={() => {
          reset()
          go('landing')
        }}
      />
    )
  }

  // ── حالت غیرمنتظره ─────────────────────────────────────────
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-ink px-6 text-center text-paper">
      <HexMark className="h-10 w-10 text-saffron" />
      <p className="text-lg">مسیر آزمون گم شد.</p>
      <button
        onClick={() => go('landing')}
        className="rounded-full bg-saffron px-7 py-3 font-bold text-ink"
      >
        بازگشت به ابتدا
      </button>
    </main>
  )
}
