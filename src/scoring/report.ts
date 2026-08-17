import type { Answers, IntakeAnswers, TrackKey } from '../types'
import { TRACK_BY_KEY, TRACK_LABEL } from '../data/tracks'
import { APTITUDE_LABEL } from '../data/aptitude'
import { scoreRiasec, RIASEC_LABEL, type RiasecResult } from './riasec'
import { scoreAptitude, aptitudeLevel, type AptitudeResult } from './aptitude'
import { scoreBigFive, BIGFIVE_LABEL, type BigFiveResult } from './bigfive'
import { scoreValues, VALUE_LABEL, type ValuesResult } from './values'
import { scoreCddq, CDDQ_SCALE_LABEL, type CddqResult } from './cddq'
import { rankTracks, fitOf, type TrackRanking } from './tracks'
import { matchOccupations, type OccupationAdvice } from './occupations'

// ─────────────────────────────────────────────────────────────────
// ترکیب همه‌ی نتایج در یک گزارش واحد
//
// اصل حاکم بر این ماژول: CDDQ دروازه‌بان است.
//   • فشار خانوادگی بالا  ⟵ گزارش با آن شروع می‌شود و توصیه‌ی
//     رشته به «شواهدی برای گفت‌وگو» تبدیل می‌شود، نه حکم.
//   • اضطراب و بلاتکلیفی بالا ⟵ توصیه با احتیاط بیان می‌شود و
//     پیشنهاد اول، کمک انسانی است.
//   • نیم‌رخ رغبت تمایزنیافته ⟵ کد سه‌حرفی اعلام نمی‌شود.
// ─────────────────────────────────────────────────────────────────

export type Framing = 'confident' | 'tentative' | 'family-first' | 'readiness-first'

export interface Conflict {
  title: string
  body: string
  severity: 'high' | 'medium'
}

export interface Highlight {
  label: string
  value: string
  note: string
}

export interface Report {
  intake: IntakeAnswers
  riasec: RiasecResult
  aptitude: AptitudeResult
  bigfive: BigFiveResult
  values: ValuesResult
  cddq: CddqResult
  ranking: TrackRanking
  occupations: OccupationAdvice
  /** قالب گزارش، تعیین‌شده توسط CDDQ */
  framing: Framing
  /** جمله‌ی سرصفحه‌ی گزارش */
  headline: string
  /** پاراگراف باز، متناسب با قالب */
  opening: string
  conflicts: Conflict[]
  highlights: Highlight[]
  /** کارهایی که همین هفته می‌تواند انجام دهد */
  nextSteps: string[]
  /** هشدارهای اعتبار داده */
  caveats: string[]
}

export function buildReport(intake: IntakeAnswers, answers: Answers): Report {
  const riasec = scoreRiasec(answers.riasec)
  const aptitude = scoreAptitude(answers.aptitude)
  const bigfive = scoreBigFive(answers.bigfive)
  const values = scoreValues(answers.values)
  const cddq = scoreCddq(answers.cddq)
  const ranking = rankTracks(riasec, aptitude, bigfive, values, intake)
  const occupations = matchOccupations(riasec, aptitude)

  const framing = decideFraming(cddq)
  const topTrack = ranking.top.track

  return {
    intake,
    riasec,
    aptitude,
    bigfive,
    values,
    cddq,
    ranking,
    occupations,
    framing,
    headline: buildHeadline(framing, ranking, riasec),
    opening: buildOpening(framing, intake, ranking, riasec, cddq),
    conflicts: findConflicts(intake, riasec, aptitude, values, cddq, ranking),
    highlights: buildHighlights(riasec, aptitude, bigfive, values),
    nextSteps: buildNextSteps(framing, cddq, riasec, aptitude, topTrack.key),
    caveats: buildCaveats(riasec, aptitude, cddq),
  }
}

// ── قالب‌بندی ────────────────────────────────────────────────────

function decideFraming(cddq: CddqResult): Framing {
  if (cddq.familyPressureSevere) return 'family-first'
  if (cddq.cluster.readiness >= 6.5 || cddq.anxiety) return 'readiness-first'
  if (cddq.familyPressure || cddq.overall >= 6) return 'tentative'
  return 'confident'
}

function buildHeadline(framing: Framing, ranking: TrackRanking, riasec: RiasecResult): string {
  const top = ranking.top.track.title
  const second = ranking.runnerUp.track.title

  if (framing === 'family-first')
    return 'پیش از هر توصیه‌ای درباره‌ی رشته، یک مسئله‌ی مهم‌تر روی میز است'

  if (framing === 'readiness-first')
    return 'داده‌ها یک مسیر را نشان می‌دهند، اما اول باید حال خودت را برای این تصمیم بهتر کنیم'

  if (!riasec.differentiated)
    return 'نیم‌رخ رغبت تو هنوز شکل مشخصی ندارد — و این خودش مهم‌ترین یافته‌ی این گزارش است'

  if (ranking.noStandout)
    return 'هیچ شاخه‌ای در داده‌های تو واقعاً برجسته نشد — و دلیلش را پایین‌تر می‌خوانی'

  if (ranking.tied) return `دو مسیر برای تو تقریباً هم‌ارزند: ${top} و ${second}`

  return `بر اساس هر پنج آزمون، ${top} بیشترین هم‌خوانی را با تو دارد`
}

function buildOpening(
  framing: Framing,
  intake: IntakeAnswers,
  ranking: TrackRanking,
  riasec: RiasecResult,
  cddq: CddqResult,
): string {
  const name = intake.name.trim() || 'دوست من'
  const top = ranking.top.track.title

  switch (framing) {
    case 'family-first':
      return `${name}، پاسخ‌های تو در پرسشنامه‌ی دشواری تصمیم‌گیری چیز روشنی می‌گویند: نمره‌ی «تعارض بیرونی» تو ${fmt(cddq.scale.externalConflict)} از ۹ است. یعنی مانع اصلی تو نداشتن اطلاعات یا نشناختن استعدادت نیست — فاصله‌ی میان چیزی است که تو می‌خواهی و چیزی که اطرافیانت می‌خواهند. تجربه‌ی این حوزه صریح است: تا وقتی این فاصله باز است، هیچ نتیجه‌ی آزمونی — از جمله همین گزارش — تصمیم را برایت آسان نمی‌کند. پس این گزارش را حکم نخوان. آن را پرونده‌ای بدان که با آن می‌توانی گفت‌وگویی را که تا حالا سخت بوده، این‌بار با شواهد شروع کنی.`

    case 'readiness-first':
      return `${name}، داده‌های تو یک مسیر روشن دارند و پایین‌تر آن را کامل می‌خوانی. اما یک نکته را نباید رد کرد: پاسخ‌هایت نشان می‌دهد فشار خودِ تصمیم‌گیری روی دوشت سنگین است. وقتی کسی از تصمیم گرفتن می‌ترسد، حتی درست‌ترین پیشنهاد هم روی زمین می‌ماند. بنابراین توصیه‌ی اول این گزارش، انتخاب رشته نیست؛ برداشتن این فشار است. بقیه‌ی گزارش بعد از آن، خیلی راحت‌تر عملی می‌شود.`

    case 'tentative':
      return `${name}، نتیجه‌های تو به سمت ${top} متمایل است، اما نه با اطمینان کامل. پاسخ‌های تو نشان می‌دهد هنوز چند چیز جا نیفتاده — و این کاملاً طبیعی است. این گزارش را به‌عنوان نقشه‌ی اولیه بخوان، نه خط پایان: نشان می‌دهد کجا محکم ایستاده‌ای و دقیقاً چه چیزهایی را باید بروی و از نزدیک ببینی تا تصمیم قطعی شود.`

    default:
      return riasec.differentiated
        ? `${name}، پنج آزمون این مجموعه از پنج زاویه‌ی متفاوت به تو نگاه کرده‌اند: چه چیزی را دوست داری، در چه چیزی توانمندی، چطور کار می‌کنی، از کار چه می‌خواهی، و اصلاً چه چیزی جلوی تصمیمت را گرفته. نتیجه‌ها یکدیگر را تأیید می‌کنند و به ${top} می‌رسند. در ادامه می‌بینی این نتیجه از کجا آمده، چه مشاغلی با آن می‌خواند، و از چه مسیرهایی بهتر است فاصله بگیری.`
        : `${name}، نتیجه‌ها به سمت ${top} متمایل‌اند، اما با یک نکته‌ی مهم: رغبت‌های تو هنوز از هم جدا نشده‌اند و تقریباً به همه‌چیز نمره‌ی نزدیک به هم داده‌ای. این نه ضعف است نه بی‌علاقگی؛ یعنی هنوز به‌اندازه‌ی کافی چیزهای مختلف را از نزدیک تجربه نکرده‌ای. مهم‌ترین کار تو در ماه‌های آینده، تجربه کردن است — نه تست دادن.`
  }
}

// ── تشخیص تعارض ────────────────────────────────────────────────

function findConflicts(
  intake: IntakeAnswers,
  riasec: RiasecResult,
  aptitude: AptitudeResult,
  values: ValuesResult,
  cddq: CddqResult,
  ranking: TrackRanking,
): Conflict[] {
  const out: Conflict[] = []
  const top = ranking.top.track

  // ۱) خانواده رشته‌ای می‌خواهد که با داده‌ها نمی‌خواند
  if (
    intake.familyPreference !== 'none' &&
    intake.familyPreference !== 'unknown' &&
    intake.familyPreference !== top.key
  ) {
    const wanted = fitOf(ranking, intake.familyPreference as TrackKey)
    const delta = ranking.top.score - wanted.score
    if (delta >= 6) {
      out.push({
        severity: cddq.familyPressure ? 'high' : 'medium',
        title: `خانواده‌ات ${TRACK_LABEL[intake.familyPreference as TrackKey]} می‌خواهد، داده‌ها ${top.title} را نشان می‌دهند`,
        body: `امتیاز تطابق ${top.title} برای تو ${fmt(ranking.top.score)} است و ${TRACK_LABEL[intake.familyPreference as TrackKey]} ${fmt(wanted.score)}. این فاصله آن‌قدر هست که نادیده گرفتنش هزینه داشته باشد. نکته این است که خانواده‌ات معمولاً نیت بدی ندارند؛ آن‌ها امنیت شغلی تو را می‌بینند و به داده‌ی داخل این گزارش دسترسی ندارند. راه درست، مقابله نیست: نشان دادن همین عددها و توضیح اینکه ${top.title} هم به کدام شغل‌های مشخص می‌رسد.`,
      })
    }
  }

  // ۲) رغبت بالا اما استعداد کلیدیِ همان رغبت پایین
  const topInterest = riasec.ranked[0]
  const trackOfInterest = ranking.fits.find((f) => (f.track.riasec[topInterest] ?? 0) >= 0.9)
  if (trackOfInterest) {
    const critical = Object.entries(trackOfInterest.track.aptitude)
      .filter(([, w]) => (w ?? 0) >= 0.8)
      .map(([k]) => k as keyof typeof APTITUDE_LABEL)
    const weak = critical.filter((k) => aptitudeLevel(aptitude.pct[k]) === 'weak')
    if (weak.length > 0) {
      out.push({
        severity: 'medium',
        title: `به «${RIASEC_LABEL[topInterest]}» علاقه‌ی زیادی داری، اما ${weak.map((k) => APTITUDE_LABEL[k]).join(' و ')} هنوز نقطه‌ی قوتت نیست`,
        body: `این تعارض شایع است و لزوماً به معنی «این مسیر برای تو نیست» نیست. استعداد در این سن هنوز در حال شکل‌گیری است و ${weak.map((k) => APTITUDE_LABEL[k]).join(' و ')} با تمرین هدفمند بهتر می‌شود. اما بی‌تفاوت هم نیست: اگر این مسیر را انتخاب می‌کنی، باید از همین تابستان روی همین توانایی مشخص کار کنی، نه اینکه امیدوار باشی خودش درست شود.`,
      })
    }
  }

  // ۳) ارزش غالب با واقعیت شاخه‌ی پیشنهادی نمی‌خواند
  if (values.top3[0] === 'conditions' && (top.key === 'honar' || top.key === 'ensani')) {
    out.push({
      severity: 'medium',
      title: 'مهم‌ترین ارزش تو «امنیت و درآمد» است، اما مسیر پیشنهادی در سال‌های اول نوسان دارد',
      body: `تو به ${VALUE_LABEL.conditions} بالاترین اهمیت را دادی. این ارزش کاملاً معتبر است و باید در تصمیم دیده شود. ${top.title} می‌تواند به درآمد خوب برسد، اما معمولاً دیرتر و با نوسان بیشتر از مسیرهای فنی یا پزشکی. اگر این مسیر را انتخاب می‌کنی، از همین حالا مهارت درآمدزای جانبی هم بساز تا ارزش امنیت را قربانی نکنی.`,
    })
  }

  // ۴) تعارض درونی بالا در CDDQ
  if (cddq.scale.internalConflict >= 6) {
    out.push({
      severity: 'medium',
      title: 'چند علاقه‌ی متفاوت هم‌زمان داری و نمی‌توانی یکی را کنار بگذاری',
      body: `نمره‌ی «تعارض درونی» تو ${fmt(cddq.scale.internalConflict)} از ۹ است. خبر خوب: در پایه‌ی نهم لازم نیست همه‌ی گزینه‌ها را ببندی. انتخاب شاخه یک در را باز می‌کند، نه اینکه بقیه را قفل کند. کاری که کمک می‌کند این است که برای هر گزینه بنویسی «اگر این را انتخاب کنم، چه چیزی را از دست می‌دهم» — تعارض معمولاً وقتی حل می‌شود که هزینه‌ها روی کاغذ بیایند، نه در ذهن.`,
    })
  }

  // ۵) نیم‌رخ استعداد تخت و پایین
  if (aptitude.overall < 40 && aptitude.unanswered <= 4) {
    out.push({
      severity: 'medium',
      title: 'نمره‌ی کلی باتری استعداد پایین آمده است',
      body: `این نتیجه را با احتیاط بخوان. آزمون‌های زمان‌دار به شدت تحت تأثیر خستگی، اضطراب و ناآشنایی با قالب سؤال قرار می‌گیرند، و این باتری کوتاه است (۳۰ سؤال). اگر احساس می‌کنی نتیجه با توانایی واقعی‌ات نمی‌خواند، احتمالاً حق داری. تصمیم رشته را روی این عدد بنا نکن؛ بخش رغبت و نمرات درسی‌ات وزن معتبرتری دارند.`,
    })
  }

  return out
}

// ── برجسته‌ها ────────────────────────────────────────────────────

function buildHighlights(
  riasec: RiasecResult,
  aptitude: AptitudeResult,
  bigfive: BigFiveResult,
  values: ValuesResult,
): Highlight[] {
  const strongApt = aptitude.ranked[0]
  return [
    {
      label: 'قوی‌ترین رغبت',
      value: RIASEC_LABEL[riasec.ranked[0]],
      note: riasec.differentiated
        ? `با فاصله‌ی روشن از بقیه‌ی تیپ‌ها`
        : `اما فاصله‌اش با بقیه کم است`,
    },
    {
      label: 'قوی‌ترین استعداد',
      value: APTITUDE_LABEL[strongApt],
      // «درصد» به‌جای نشانه‌ی ٪: داخل جمله‌ی فارسی، الگوریتم دوجهته
      // نشانه را جابه‌جا می‌کند و «۱۰۰٪» به شکل «٪۱۰۰» دیده می‌شود.
      // نشانه فقط جایی می‌ماند که در عنصر ‎.num‎ ایزوله شده باشد.
      note: `${fmt(aptitude.pct[strongApt])} درصد پاسخ درست در این خرده‌آزمون`,
    },
    {
      label: 'مهم‌ترین ارزش',
      value: VALUE_LABEL[values.top3[0]],
      note: 'چیزی که اگر در شغلت نباشد، اذیت می‌شوی',
    },
    {
      label: 'پیش‌بین موفقیت تحصیلی',
      value: `${fmt(bigfive.academicDrive)} از ۱۰۰`,
      note: `بر پایه‌ی ${BIGFIVE_LABEL.C} و ${BIGFIVE_LABEL.O}`,
    },
  ]
}

// ── قدم‌های بعدی ────────────────────────────────────────────────

function buildNextSteps(
  framing: Framing,
  cddq: CddqResult,
  riasec: RiasecResult,
  aptitude: AptitudeResult,
  topTrack: TrackKey,
): string[] {
  const steps: string[] = []

  if (framing === 'family-first') {
    steps.push(
      'همین گزارش را چاپ کن و با خانواده‌ات بنشین. به‌جای بحث درباره‌ی «دلم می‌خواهد»، از صفحه‌ی امتیاز تطابق شروع کن.',
      'از خانواده‌ات بپرس نگرانی اصلی‌شان دقیقاً چیست: درآمد؟ آبرو؟ امنیت شغلی؟ معمولاً نگرانی مشخصی پشت اصرارشان هست که با اطلاعات قابل رفع است.',
      'یک مشاور مدرسه یا فرد سومی که هر دو طرف قبولش دارند وارد گفت‌وگو کن. تعارض خانوادگی معمولاً با میانجی حل می‌شود، نه با اصرار.',
    )
  }

  if (framing === 'readiness-first' || cddq.anxiety) {
    steps.push(
      'با مشاور مدرسه درباره‌ی خودِ اضطراب تصمیم‌گیری صحبت کن، نه فقط درباره‌ی انتخاب رشته.',
      'به خودت یادآوری کن که انتخاب شاخه در نهم برگشت‌پذیر است: تغییر رشته سخت است اما ممکن، و مسیر دانشگاهی هم بعداً دوباره باز می‌شود.',
    )
  }

  if (!riasec.differentiated) {
    steps.push(
      'در سه ماه آینده حداقل سه تجربه‌ی واقعی بساز: یک روز همراه کسی که شغلش برایت جالب است، یک کارگاه عملی، و یک دوره‌ی کوتاه آنلاین. رغبت با تجربه شکل می‌گیرد، نه با فکر کردن.',
    )
  }

  const weakest = aptitude.ranked[aptitude.ranked.length - 1]
  const trackNeeds = TRACK_BY_KEY[topTrack].aptitude
  if ((trackNeeds[weakest] ?? 0) >= 0.7) {
    steps.push(
      `${APTITUDE_LABEL[weakest]} برای ${TRACK_BY_KEY[topTrack].title} مهم است و در آزمون تو پایین‌ترین بود. تا شروع سال تحصیلی، هفته‌ای دو جلسه‌ی کوتاه روی همین یک مهارت کار کن.`,
    )
  }

  steps.push(
    `با دو نفر که همین حالا در ${TRACK_BY_KEY[topTrack].title} درس می‌خوانند حرف بزن و بپرس یک روز عادی‌شان چطور می‌گذرد. این کار از هر توصیفی دقیق‌تر است.`,
    'فهرست مشاغل پیشنهادی این گزارش را بردار و برای سه موردش جست‌وجو کن که واقعاً روزانه چه کاری انجام می‌دهند و بازار کارشان چطور است.',
  )

  return steps
}

// ── هشدارهای اعتبار ────────────────────────────────────────────

function buildCaveats(
  riasec: RiasecResult,
  aptitude: AptitudeResult,
  cddq: CddqResult,
): string[] {
  const out: string[] = []

  if (cddq.validityConcern)
    out.push(
      'پاسخ‌های تو به سؤال‌های اعتبارسنجی نشان می‌دهد بخشی از پرسشنامه شاید با دقت کامل پر نشده باشد. اگر عجله داشتی، نتیجه‌ی بخش CDDQ را با احتیاط بخوان.',
    )

  if (aptitude.unanswered >= 5)
    out.push(
      `${aptitude.unanswered} سؤال از باتری استعداد بی‌پاسخ ماند. نمره‌ی این بخش کف توانایی توست، نه سقف آن.`,
    )

  if (!riasec.differentiated)
    out.push(
      `فاصله‌ی بالاترین و پایین‌ترین رغبت تو ${fmt(riasec.differentiation)} از ۱۰۰ است. زیر ۲۲ یعنی نیم‌رخ تخت؛ به همین دلیل کد سه‌حرفی هالند در گزارش تو با قطعیت اعلام نشده است.`,
    )

  return out
}

// ── کمکی ────────────────────────────────────────────────────────

const fmt = (n: number) => new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(n)

export { CDDQ_SCALE_LABEL }
