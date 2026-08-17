import { useRef, useState } from 'react'
import type { Report } from '../scoring/report'
import { HexMark, HexProfile, HEX_COLOR } from '../components/Hexagon'
import { Bar, ScaleBar } from '../components/report/Bar'
import { RIASEC_DESCRIPTION, RIASEC_LABEL, RIASEC_TAGLINE } from '../scoring/riasec'
import { APTITUDE_LEVEL_LABEL, aptitudeLevel } from '../scoring/aptitude'
import { BIGFIVE_LABEL, BIGFIVE_POLES } from '../scoring/bigfive'
import { VALUE_LABEL, VALUE_MEANING } from '../scoring/values'
import { CDDQ_CLUSTER_LABEL, CDDQ_SCALE_LABEL } from '../scoring/cddq'
import { APTITUDE_LABEL } from '../data/aptitude'
import { FIT_WEIGHTS, FIT_WEIGHT_LABEL } from '../data/tracks'
import { APTITUDE_ORDER, BIGFIVE_ORDER } from '../types'
import type { CddqCluster, CddqScale } from '../types'
import { fa, fa1, pct } from '../lib/fa'

// ─────────────────────────────────────────────────────────────────
// گزارش نهایی.
//
// ترتیب بخش‌ها ثابت نیست: اگر CDDQ فشار خانوادگی یا اضطراب شدید
// نشان دهد، بخش «مانع اصلی» پیش از توصیه‌ی رشته می‌آید. این تنها
// تصمیم ساختاری این صفحه است و عمداً گرفته شده — توصیه‌ی رشته به
// کسی که مسئله‌اش تعارض است، بی‌فایده است.
// ─────────────────────────────────────────────────────────────────

type PdfState =
  | { status: 'idle' }
  | { status: 'working'; done: number; total: number }
  | { status: 'done' }
  | { status: 'error'; message: string }

const CLUSTER_ORDER: CddqCluster[] = ['readiness', 'lackOfInformation', 'inconsistentInformation']

const SCALES_BY_CLUSTER: Record<CddqCluster, CddqScale[]> = {
  readiness: ['motivation', 'indecisiveness', 'beliefs'],
  lackOfInformation: ['lackProcess', 'lackSelf', 'lackOccupations', 'lackSources'],
  inconsistentInformation: ['unreliable', 'internalConflict', 'externalConflict'],
}

function Section({
  eyebrow,
  title,
  children,
  breakBefore = false,
}: {
  eyebrow: string
  title: string
  children: React.ReactNode
  breakBefore?: boolean
}) {
  return (
    // data-pdf-block: واحد صفحه‌بندی در خروجی PDF — هر بخش یکپارچه
    // روی صفحه می‌نشیند و وسطش بریده نمی‌شود مگر از یک صفحه بلندتر باشد
    <section
      data-pdf-block
      className={`border-t border-line pt-12 ${breakBefore ? 'print-break' : ''}`}
    >
      <p className="eyebrow text-saffron-deep">{eyebrow}</p>
      <h2 className="display mt-3 text-2xl font-bold leading-snug sm:text-3xl">{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  )
}

export function ReportScreen({ report, onRestart }: { report: Report; onRestart: () => void }) {
  const { riasec, aptitude, bigfive, values, ranking, occupations, framing } = report
  const gateFirst = framing === 'family-first' || framing === 'readiness-first'

  const rootRef = useRef<HTMLElement>(null)
  const [pdf, setPdf] = useState<PdfState>({ status: 'idle' })

  async function savePdf() {
    if (!rootRef.current || pdf.status === 'working') return
    setPdf({ status: 'working', done: 0, total: 1 })
    try {
      const { downloadReportPdf } = await import('../lib/pdf')
      await downloadReportPdf(rootRef.current, report.intake.name, (done, total) =>
        setPdf({ status: 'working', done, total }),
      )
      setPdf({ status: 'done' })
    } catch (e) {
      setPdf({ status: 'error', message: e instanceof Error ? e.message : 'خطای ناشناخته' })
    }
  }

  return (
    <main className="min-h-dvh bg-paper" ref={rootRef}>
      {/* ── سربرگ ─────────────────────────────────────────────── */}
      <header data-pdf-block className="bg-ink text-paper">
        <div className="mx-auto max-w-4xl px-6 py-14 sm:px-10 sm:py-20">
          <div className="flex items-center gap-3">
            <HexMark className="h-6 w-6 text-saffron" />
            <span className="display text-base font-bold">قطب‌نما</span>
          </div>

          <p className="eyebrow mt-12 text-saffron">گزارش نهایی</p>
          <h1 className="display mt-4 max-w-3xl text-3xl font-bold leading-[1.3] sm:text-[2.6rem]">
            {report.headline}
          </h1>
          <p className="mt-7 max-w-2xl text-[1.02rem] leading-[1.95] text-paper/72">
            {report.opening}
          </p>

          <dl className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-paper/12 bg-paper/12 sm:grid-cols-2 lg:grid-cols-4">
            {report.highlights.map((h) => (
              <div key={h.label} className="bg-ink px-6 py-5">
                <dt className="eyebrow text-paper/40">{h.label}</dt>
                <dd className="display mt-2 text-lg font-bold leading-snug">{h.value}</dd>
                <p className="mt-1.5 text-[0.78rem] leading-relaxed text-paper/45">{h.note}</p>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-14 px-6 py-16 sm:px-10">
        {/* ── دروازه‌بان: مانع اصلی، اگر جدی باشد ─────────────── */}
        {gateFirst && <ObstacleSection report={report} lead />}

        {/* ── توصیه‌ی شاخه ──────────────────────────────────── */}
        <Section
          eyebrow="مسیر پیشنهادی"
          title={
            ranking.noStandout
              ? 'هیچ شاخه‌ای برجسته نشد'
              : ranking.tied
                ? `${ranking.top.track.title} و ${ranking.runnerUp.track.title} — عملاً هم‌ارز`
                : `${ranking.top.track.title}`
          }
        >
          {ranking.noStandout ? (
            <p className="mb-7 rounded-2xl bg-saffron/12 px-6 py-5 text-[0.95rem] leading-[1.85] text-ink">
              فاصله‌ی بالاترین و پایین‌ترین شاخه در نیم‌رخ تو کمتر از {fa(8)} واحد است — یعنی هر
              شش شاخه تقریباً یک‌اندازه با تو می‌خوانند. این نتیجه‌ی بی‌فایده‌ای نیست، یک هشدار
              است: پاسخ‌های تو به‌قدر کافی از هم جدا نشده‌اند تا موتور بتواند تفکیک کند. یا هنوز
              چیزهای مختلف را از نزدیک تجربه نکرده‌ای، یا در پاسخ‌دادن بیشتر گزینه‌های میانی را
              انتخاب کرده‌ای. ترتیب زیر را به‌عنوان توصیه نخوان.
            </p>
          ) : (
            ranking.tied && (
              <p className="mb-7 rounded-2xl bg-saffron/12 px-6 py-5 text-[0.95rem] leading-[1.85] text-ink">
                اختلاف امتیاز این دو شاخه کمتر از {fa(8)} واحد است. یعنی داده‌ها نمی‌توانند بین
                آن‌ها یکی را قاطعانه انتخاب کنند و انتخاب نهایی باید بر پایه‌ی چیزی خارج از این
                آزمون‌ها باشد: تجربه‌ی مستقیم، امکانات مدرسه‌ات، یا صحبت با کسانی که در هر دو
                مسیر هستند.
              </p>
            )
          )}

          {!ranking.noStandout && (
            <p className="text-[1rem] leading-[1.9] text-slate">{ranking.top.track.reality}</p>
          )}

          <div className="mt-9 space-y-4">
            {ranking.fits.map((f, i) => (
              <div
                key={f.track.key}
                className={`rounded-2xl border px-6 py-5 print-avoid-break ${
                  i === 0 ? 'border-ink bg-ink/[0.03]' : 'border-line'
                }`}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <div className="flex items-baseline gap-3">
                    <span className="num text-xs font-bold text-slate-2">{fa(i + 1)}</span>
                    <h3 className="display text-lg font-bold">{f.track.title}</h3>
                  </div>
                  <span className="num text-lg font-bold tabular-nums text-ink">
                    {fa(Math.round(f.score))}
                  </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper-2">
                  <div
                    className="h-full rounded-full transition-[width] duration-700"
                    style={{
                      width: `${f.score}%`,
                      background: i === 0 ? 'var(--color-saffron)' : 'var(--color-slate-2)',
                    }}
                  />
                </div>

                {i === 0 && (
                  <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-5">
                    {(Object.keys(FIT_WEIGHTS) as Array<keyof typeof FIT_WEIGHTS>).map((k) => (
                      <div key={k}>
                        <dt className="text-[0.72rem] font-semibold text-slate-2">
                          {FIT_WEIGHT_LABEL[k]}{' '}
                          <span className="num">({pct(FIT_WEIGHTS[k] * 100)})</span>
                        </dt>
                        <dd className="num mt-0.5 text-sm font-bold text-ink">
                          {fa(Math.round(f.parts[k]))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            ))}
          </div>

          <p className="mt-6 text-[0.82rem] leading-relaxed text-slate-2">
            امتیاز هر شاخه، میانگین وزن‌دار پنج منبع بالاست. وزن‌ها ثابت‌اند و همین‌جا نشان داده
            شده‌اند تا معلوم باشد این عدد از کجا آمده است.
          </p>

          <div className="mt-9 rounded-2xl bg-paper-2 px-6 py-6">
            <h4 className="text-[0.92rem] font-bold text-ink">
              چیزی که درباره‌ی {ranking.top.track.title} باید بدانی
            </h4>
            <p className="mt-2.5 text-[0.95rem] leading-[1.85] text-slate">
              {ranking.top.track.caution}
            </p>
            <h4 className="mt-6 text-[0.92rem] font-bold text-ink">این مسیر به کجا می‌رسد</h4>
            <ul className="mt-2.5 space-y-1.5">
              {ranking.top.track.leadsTo.map((x) => (
                <li key={x} className="flex gap-2.5 text-[0.95rem] leading-relaxed text-slate">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-saffron-deep" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {/* ── تعارض‌ها ──────────────────────────────────────── */}
        {report.conflicts.length > 0 && (
          <Section eyebrow="نکته‌های مهم" title="چیزهایی که در داده‌های تو با هم نمی‌خوانند">
            <div className="space-y-4">
              {report.conflicts.map((c) => (
                <article
                  key={c.title}
                  className={`rounded-2xl border-r-4 px-6 py-5 print-avoid-break ${
                    c.severity === 'high'
                      ? 'border-e bg-e/[0.06]'
                      : 'border-saffron bg-saffron/[0.08]'
                  }`}
                >
                  <h3 className="text-[1rem] font-bold leading-snug text-ink">{c.title}</h3>
                  <p className="mt-2.5 text-[0.95rem] leading-[1.85] text-slate">{c.body}</p>
                </article>
              ))}
            </div>
          </Section>
        )}

        {/* ── نیم‌رخ رغبت ───────────────────────────────────── */}
        <Section eyebrow="آزمون یک" title="رغبت‌ها — به چه جنسی از کار کشیده می‌شوی" breakBefore>
          <div className="grid gap-10 lg:grid-cols-[auto_1fr] lg:items-start lg:gap-14">
            <HexProfile
              pct={riasec.pct}
              code={riasec.differentiated ? riasec.code : undefined}
              className="mx-auto h-64 w-64 text-ink sm:h-72 sm:w-72"
            />

            <div>
              {riasec.differentiated ? (
                <>
                  <p className="eyebrow text-slate-2">کد سه‌حرفی هالند</p>
                  <p className="display num mt-1 text-5xl font-bold tracking-widest text-ink">
                    {riasec.code}
                  </p>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-slate">
                    {riasec.code
                      .split('')
                      .map((c) => RIASEC_LABEL[c as keyof typeof RIASEC_LABEL])
                      .join(' · ')}
                  </p>
                </>
              ) : (
                <div className="rounded-2xl border-r-4 border-saffron bg-saffron/[0.08] px-5 py-4">
                  <p className="text-[0.95rem] font-bold text-ink">نیم‌رخ تمایزنیافته</p>
                  <p className="mt-2 text-[0.9rem] leading-[1.8] text-slate">
                    فاصله‌ی بالاترین و پایین‌ترین رغبت تو فقط {fa(Math.round(riasec.differentiation))}{' '}
                    از {fa(100)} است. وقتی این فاصله کم باشد، کد سه‌حرفی عملاً بی‌معنا می‌شود، پس
                    اعلامش نمی‌کنیم. این ضعف نیست — یعنی هنوز به‌اندازه‌ی کافی چیزهای مختلف را از
                    نزدیک تجربه نکرده‌ای.
                  </p>
                </div>
              )}

              <div className="mt-8 space-y-3.5">
                {riasec.ranked.map((k) => (
                  <Bar
                    key={k}
                    label={`${RIASEC_LABEL[k]} (${k}) — ${RIASEC_TAGLINE[k]}`}
                    value={riasec.pct[k]}
                    color={HEX_COLOR[k]}
                    emphasis={riasec.ranked.slice(0, 3).includes(k)}
                  />
                ))}
              </div>

              <p className="mt-7 text-[0.95rem] leading-[1.85] text-slate">
                {RIASEC_DESCRIPTION[riasec.ranked[0]]}
              </p>
              <p className="mt-4 rounded-xl bg-paper-2 px-5 py-4 text-[0.9rem] leading-[1.8] text-slate">
                <strong className="font-bold text-ink">همخوانی نیم‌رخ: </strong>
                {riasec.consistencyNote}
              </p>
            </div>
          </div>
        </Section>

        {/* ── استعداد ──────────────────────────────────────── */}
        <Section eyebrow="آزمون دو" title="استعدادها — در چه چیزی توانمندی">
          <div className="space-y-4">
            {APTITUDE_ORDER.map((k) => {
              const lvl = aptitudeLevel(aptitude.pct[k])
              return (
                <Bar
                  key={k}
                  label={APTITUDE_LABEL[k]}
                  value={aptitude.pct[k]}
                  suffix="٪"
                  emphasis={lvl === 'strong'}
                  color={
                    lvl === 'strong'
                      ? 'var(--color-s)'
                      : lvl === 'mid'
                        ? 'var(--color-slate)'
                        : 'var(--color-line)'
                  }
                  note={`${fa(aptitude.correct[k])} از ${fa(aptitude.total[k])} پاسخ درست — ${APTITUDE_LEVEL_LABEL[lvl]}`}
                />
              )
            })}
          </div>

          <div className="mt-9 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
            {[
              ['ترکیب فنی‌مهندسی', aptitude.composites.technical, 'عددی + انتزاعی + فضایی + مکانیکی'],
              ['ترکیب علوم تجربی', aptitude.composites.scientific, 'کلامی + عددی + انتزاعی'],
              ['ترکیب علوم انسانی', aptitude.composites.humanities, 'کلامی + انتزاعی'],
            ].map(([label, v, sub]) => (
              <div key={label as string} className="bg-paper px-6 py-5">
                <p className="text-[0.82rem] font-bold text-ink">{label as string}</p>
                <p className="num mt-1.5 text-2xl font-bold text-ink">
                  {fa(Math.round(v as number))}٪
                </p>
                <p className="mt-1 text-[0.72rem] leading-relaxed text-slate-2">{sub as string}</p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-[0.82rem] leading-relaxed text-slate-2">
            این باتری کوتاه است ({fa(30)} سؤال) و هنجار جمعیتی ایرانی ندارد. عددها را به‌عنوان
            «شکل نیم‌رخ» بخوان — یعنی کدام توانایی نسبت به بقیه‌ی توانایی‌های خودت جلوتر است — نه
            به‌عنوان رتبه در مقایسه با دیگران.
          </p>
        </Section>

        {/* ── شخصیت ───────────────────────────────────────── */}
        <Section eyebrow="آزمون سه" title="شخصیت — چطور کار می‌کنی" breakBefore>
          <div className="space-y-5">
            {BIGFIVE_ORDER.map((k) => (
              <div key={k}>
                <Bar label={BIGFIVE_LABEL[k]} value={bigfive.pct[k]} color="var(--color-i)" />
                <div className="mt-1 flex justify-between text-[0.75rem] text-slate-2">
                  <span>{BIGFIVE_POLES[k].low}</span>
                  <span>{BIGFIVE_POLES[k].high}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            <div className="bg-paper px-6 py-6">
              <p className="text-[0.85rem] font-bold text-ink">پیش‌بین موفقیت تحصیلی</p>
              <p className="num mt-2 text-3xl font-bold text-ink">
                {fa(Math.round(bigfive.academicDrive))}
              </p>
              <p className="mt-2.5 text-[0.85rem] leading-[1.8] text-slate">
                ترکیب وجدان‌گرایی و گشودگی. در پژوهش‌های آموزشی، وجدان‌گرایی قوی‌ترین پیش‌بین
                شخصیتی نمره‌ی تحصیلی است — مهم‌تر از هوش در بازه‌های طولانی. خبر خوب: برخلاف
                استعداد، این یکی تقریباً تماماً عادت است و ساختنی است.
              </p>
            </div>
            <div className="bg-paper px-6 py-6">
              <p className="text-[0.85rem] font-bold text-ink">تاب‌آوری در فشار</p>
              <p className="num mt-2 text-3xl font-bold text-ink">
                {fa(Math.round(bigfive.pressureResilience))}
              </p>
              <p className="mt-2.5 text-[0.85rem] leading-[1.8] text-slate">
                {bigfive.pressureResilience < 45
                  ? 'در شرایط پرفشار زود درگیر نگرانی می‌شوی. اگر مسیری با فشار بالا (مثل کنکور تجربی) را انتخاب می‌کنی، از همین حالا برای مدیریت استرس برنامه داشته باش — این عامل، بیش از استعداد، آدم‌ها را از مسیر خارج می‌کند.'
                  : 'در شرایط پرفشار نسبتاً آرام می‌مانی. این یک مزیت واقعی در دوره‌های رقابتی است.'}
              </p>
            </div>
          </div>
        </Section>

        {/* ── ارزش‌ها ─────────────────────────────────────── */}
        <Section eyebrow="آزمون چهار" title="ارزش‌ها — از کار چه می‌خواهی">
          <p className="text-[0.95rem] leading-[1.85] text-slate">
            تقریباً همه به همه‌ی این ارزش‌ها نمره‌ی بالا می‌دهند، پس نمره‌ی خام گمراه‌کننده است.
            آنچه می‌بینی فاصله‌ی هر ارزش از میانگین خودِ توست — یعنی ترتیب واقعی اولویت‌هایت.
          </p>

          <div className="mt-8 space-y-3.5">
            {values.ranked.map((k, i) => (
              <Bar
                key={k}
                label={VALUE_LABEL[k]}
                value={values.pct[k]}
                color={i < 3 ? 'var(--color-a)' : 'var(--color-slate-2)'}
                emphasis={i < 3}
                note={i < 3 ? VALUE_MEANING[k] : undefined}
              />
            ))}
          </div>

          <p className="mt-7 rounded-xl bg-paper-2 px-5 py-4 text-[0.9rem] leading-[1.8] text-slate">
            کم‌اهمیت‌ترین ارزش تو «{VALUE_LABEL[values.bottom]}» است. این هم اطلاعات مفیدی است:
            شغلی که فقط همین را به تو بدهد، احتمالاً راضی‌ات نمی‌کند.
          </p>
        </Section>

        {/* ── مانع، اگر هنوز نیامده ──────────────────────── */}
        {!gateFirst && <ObstacleSection report={report} />}

        {/* ── مشاغل ──────────────────────────────────────── */}
        <Section eyebrow="اتصال به بازار کار" title="مشاغلی که با نیم‌رخ تو می‌خوانند" breakBefore>
          <div className="grid gap-3 sm:grid-cols-2">
            {occupations.suited.map((m) => (
              <article
                key={m.occ.title}
                className="rounded-2xl border border-line px-5 py-4 print-avoid-break"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[0.98rem] font-bold text-ink">{m.occ.title}</h3>
                  <span className="num shrink-0 text-[0.72rem] font-bold tracking-wider text-slate-2">
                    {m.occ.code.join('')}
                  </span>
                </div>
                <p className="mt-1.5 text-[0.85rem] leading-relaxed text-slate">{m.occ.path}</p>
              </article>
            ))}
          </div>

          {occupations.avoid.length > 0 && (
            <>
              <h3 className="display mt-14 text-xl font-bold">
                و مسیرهایی که برای تو گران تمام می‌شوند
              </h3>
              <p className="mt-3 text-[0.95rem] leading-[1.85] text-slate">
                این‌ها «شغل بد» نیستند. برای تو گران‌اند، چون هم ماهیتشان با رغبت اصلی‌ات فاصله
                دارد و هم توانایی کلیدی‌شان در نیم‌رخ تو نقطه‌ی قوت نبود. اگر یکی از این‌ها را
                واقعاً می‌خواهی، با چشم باز وارد شو و بدان از همان روز اول باید روی چه چیزی کار
                کنی.
              </p>
              <div className="mt-6 space-y-3">
                {occupations.avoid.map((m) => (
                  <article
                    key={m.occ.title}
                    className="rounded-2xl border border-line bg-paper-2/50 px-5 py-4 print-avoid-break"
                  >
                    <h4 className="text-[0.95rem] font-bold text-ink">{m.occ.title}</h4>
                    <p className="mt-1.5 text-[0.88rem] leading-[1.8] text-slate">{m.reason}</p>
                  </article>
                ))}
              </div>
            </>
          )}
        </Section>

        {/* ── قدم‌های بعدی ──────────────────────────────── */}
        <Section eyebrow="از این‌جا به بعد" title="کارهایی که همین هفته می‌توانی انجام بدهی">
          <ol className="space-y-4">
            {report.nextSteps.map((s, i) => (
              <li key={i} className="flex gap-4 print-avoid-break">
                <span className="num mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-paper">
                  {fa(i + 1)}
                </span>
                <p className="flex-1 text-[0.98rem] leading-[1.85] text-slate">{s}</p>
              </li>
            ))}
          </ol>
        </Section>

        {/* ── محدودیت‌ها ───────────────────────────────── */}
        <Section eyebrow="صداقت روش‌شناختی" title="این گزارش چه چیزی نیست">
          <ul className="space-y-3">
            {[
              'این ابزار جای مشاور انسانی را نمی‌گیرد. نتیجه‌ها را با مشاور مدرسه‌ات مرور کن.',
              'آزمون‌های به‌کاررفته معادل‌های باز DAT و NEO-PI-R هستند، نه خودشان. همان سازه‌ها را می‌سنجند اما هنجار ایرانی ندارند.',
              'هیچ صدک جمعیتی گزارش نشده است. همه‌ی نمره‌ها درون‌فردی‌اند: مقایسه‌ی تو با خودت، نه با دیگران.',
              'انتخاب شاخه در پایه‌ی نهم برگشت‌ناپذیر نیست. مسیرهای انتقالی وجود دارند و مقطع دانشگاه دوباره در را باز می‌کند.',
              ...report.caveats,
            ].map((c) => (
              <li key={c} className="flex gap-3 text-[0.92rem] leading-[1.8] text-slate">
                <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-slate-2" />
                {c}
              </li>
            ))}
          </ul>
        </Section>

        {/* ── کنش‌ها ──────────────────────────────────── */}
        <div className="no-print border-t border-line pt-12">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={savePdf}
              disabled={pdf.status === 'working'}
              className="flex items-center gap-2.5 rounded-full bg-ink px-7 py-3.5 text-[0.92rem] font-bold text-paper transition enabled:hover:bg-ink-3 disabled:cursor-wait disabled:bg-slate"
            >
              {pdf.status === 'working' && (
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper"
                  aria-hidden="true"
                />
              )}
              {pdf.status === 'working' ? 'در حال ساخت PDF…' : 'دانلود گزارش (PDF)'}
            </button>

            <button
              onClick={() => window.print()}
              className="rounded-full border border-line px-7 py-3.5 text-[0.92rem] font-semibold text-slate transition hover:border-slate-2 hover:text-ink"
            >
              چاپ
            </button>

            <button
              onClick={onRestart}
              className="rounded-full px-5 py-3.5 text-[0.92rem] font-semibold text-slate-2 transition hover:text-ink"
            >
              پاک کردن و شروع دوباره
            </button>
          </div>

          <p
            className="mt-4 min-h-6 text-[0.85rem] leading-relaxed text-slate"
            role="status"
            aria-live="polite"
          >
            {pdf.status === 'working' &&
              `بخش ${fa(pdf.done)} از ${fa(pdf.total)} آماده شد. این کار چند ثانیه طول می‌کشد؛ صفحه را نبند.`}
            {pdf.status === 'done' &&
              'فایل PDF دانلود شد. می‌توانی چاپش کنی و سر میز با خانواده‌ات بازش کنی.'}
            {pdf.status === 'error' &&
              `ساخت PDF انجام نشد: ${pdf.message}. می‌توانی از دکمه‌ی «چاپ» استفاده کنی و در پنجره‌ی چاپ، «ذخیره به‌صورت PDF» را انتخاب کنی.`}
            {pdf.status === 'idle' &&
              'گزارش کامل در یک فایل A4، آماده‌ی چاپ و نشان دادن به مشاور یا خانواده.'}
          </p>
        </div>
      </div>
    </main>
  )
}

// ─────────────────────────────────────────────────────────────────
// بخش CDDQ — بسته به قالب گزارش، اول یا آخر می‌آید
// ─────────────────────────────────────────────────────────────────

function ObstacleSection({ report, lead = false }: { report: Report; lead?: boolean }) {
  const { cddq } = report

  return (
    <Section
      eyebrow={lead ? 'مهم‌ترین یافته' : 'آزمون پنج'}
      title={
        lead ? 'مانع اصلی تو، ندانستن نیست' : 'دشواری تصمیم‌گیری — چه چیزی جلوی تصمیمت را گرفته'
      }
      breakBefore={!lead}
    >
      {cddq.familyPressure && (
        <article className="mb-8 rounded-2xl border-r-4 border-e bg-e/[0.06] px-6 py-6 print-avoid-break">
          <h3 className="text-[1.05rem] font-bold text-ink">
            تعارض بیرونی: {fa1(cddq.scale.externalConflict)} از {fa(9)}
          </h3>
          <p className="mt-3 text-[0.97rem] leading-[1.9] text-slate">
            این بالاترین‌ نوع دشواری در نیم‌رخ توست و از جنس اطلاعات نیست — از جنس تعارض است.
            یعنی مسئله‌ی تو این نیست که نمی‌دانی به چه چیزی علاقه داری؛ مسئله این است که آنچه تو
            می‌خواهی با آنچه اطرافیانت می‌خواهند یکی نیست.
          </p>
          <p className="mt-3 text-[0.97rem] leading-[1.9] text-slate">
            چرا این مهم است؟ چون هیچ آزمونی این را حل نمی‌کند. اگر ده آزمون دیگر هم بدهی و همه به
            یک نتیجه برسند، تا وقتی این گفت‌وگو در خانه انجام نشده، تصمیم روی زمین می‌ماند — و
            بدتر: احتمال اینکه در نهایت رشته‌ای را انتخاب کنی که نه خودت خواسته‌ای نه واقعاً به آن
            متقاعد شده‌ای، بالا می‌رود.
          </p>
          <div className="mt-5 rounded-xl bg-paper px-5 py-4">
            <p className="text-[0.88rem] font-bold text-ink">برای والدین</p>
            <p className="mt-2 text-[0.9rem] leading-[1.85] text-slate">
              اگر این گزارش را می‌خوانید: اصرار شما تقریباً همیشه از نگرانی می‌آید، نه از
              بی‌توجهی. اما داده‌ی این صفحه یک چیز را نشان می‌دهد — فرزند شما در حال حاضر بیش از
              آنکه با «نمی‌دانم» دست‌وپنجه نرم کند، با «نمی‌توانم بگویم» درگیر است. مفیدترین کاری
              که می‌توانید بکنید این است که یک‌بار، بدون قضاوت، بپرسید خودش چه می‌خواهد و چرا —
              و تا آخر گوش بدهید.
            </p>
          </div>
        </article>
      )}

      {report.framing === 'readiness-first' && !cddq.familyPressure && (
        <article className="mb-8 rounded-2xl border-r-4 border-saffron bg-saffron/[0.08] px-6 py-6 print-avoid-break">
          <h3 className="text-[1.05rem] font-bold text-ink">آمادگی برای تصمیم‌گیری</h3>
          <p className="mt-3 text-[0.97rem] leading-[1.9] text-slate">
            نمره‌ی خوشه‌ی «عدم آمادگی» تو {fa1(cddq.cluster.readiness)} از {fa(9)} است. این یعنی
            مانع اصلی، کمبود اطلاعات نیست — سختیِ خودِ تصمیم گرفتن است: ترس از اشتباه، دودلی
            همیشگی، یا انتظار اینکه یک گزینه‌ی بی‌نقص وجود داشته باشد. هیچ‌کدام نشانه‌ی ضعف نیست،
            اما تا وقتی هست، هر توصیه‌ای روی زمین می‌ماند. اول این را با مشاور مدرسه‌ات در میان
            بگذار.
          </p>
        </article>
      )}

      <div className="grid gap-8 sm:grid-cols-3">
        {CLUSTER_ORDER.map((c) => (
          <div key={c} className="print-avoid-break">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[0.92rem] font-bold text-ink">{CDDQ_CLUSTER_LABEL[c]}</h3>
              <span className="num text-sm font-bold text-slate">{fa1(cddq.cluster[c])}</span>
            </div>
            <div className="mt-4 space-y-3">
              {SCALES_BY_CLUSTER[c].map((s) => (
                <ScaleBar
                  key={s}
                  label={CDDQ_SCALE_LABEL[s]}
                  value={cddq.scale[s]}
                  flag={cddq.flagged.includes(s)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-[0.82rem] leading-relaxed text-slate-2">
        مقیاس {fa(1)} تا {fa(9)}. خط عمودی روی هر نوار، آستانه‌ی {fa1(5.5)} است؛ بالاتر از آن
        یعنی این دشواری واقعاً روی تصمیم تو اثر می‌گذارد.
      </p>

      {cddq.primarilyInformational && (
        <p className="mt-7 rounded-2xl bg-paper-2 px-6 py-5 text-[0.95rem] leading-[1.85] text-ink">
          <strong className="font-bold">خبر خوب: </strong>
          دشواری غالب تو از جنس «کمبود اطلاعات» است، نه تعارض یا اضطراب. این ساده‌ترین نوع مشکل
          است — با اطلاعات درست حل می‌شود، و همین گزارش بخش بزرگی از آن را همین حالا به تو داده
          است.
        </p>
      )}
    </Section>
  )
}
