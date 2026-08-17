import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/index.css'

import type { Answers, IntakeAnswers, RiasecKey } from '../types'
import { RIASEC_ITEMS, RIASEC_PROMPT, RIASEC_SCALE } from '../data/riasec'
import { BIGFIVE_ITEMS } from '../data/bigfive'
import { VALUES_ITEMS } from '../data/values'
import { CDDQ_ANCHORS, CDDQ_ITEMS, CDDQ_PROMPT } from '../data/cddq'
import { SUBTESTS } from '../data/aptitude'
import { EMPTY_INTAKE } from '../data/intake'
import { buildReport } from '../scoring/report'

import { IntakeScreen } from '../screens/IntakeScreen'
import { ReportScreen } from '../screens/ReportScreen'
import { AptitudeScreen } from '../screens/AptitudeScreen'
import { LikertPage } from '../components/LikertPage'
import { Header, Page } from '../components/Shell'
import { Figure } from '../components/figures/Figure'
import { fa } from '../lib/fa'

// ─────────────────────────────────────────────────────────────────
// هارنس بازبینی بصری — فقط برای توسعه.
// هر صفحه‌ی اپ را با داده‌ی ساختگی و بدون طی کردن کل مسیر نشان
// می‌دهد. در build اصلی وارد نمی‌شود.
// آدرس: /preview.html?screen=report
// ─────────────────────────────────────────────────────────────────

interface Fixture {
  riasec: Partial<Record<RiasecKey, number>>
  bigfive?: Record<string, number>
  values?: Record<string, number>
  cddq?: Record<string, number>
  cddqDefault?: number
  strong: string[]
  intake?: Partial<IntakeAnswers>
}

function make(f: Fixture): { intake: IntakeAnswers; answers: Answers } {
  const answers: Answers = { riasec: {}, bigfive: {}, values: {}, cddq: {}, aptitude: {} }
  for (const it of RIASEC_ITEMS) answers.riasec[it.id] = f.riasec[it.key as RiasecKey] ?? 2
  for (const it of BIGFIVE_ITEMS) {
    const t = f.bigfive?.[it.key] ?? 3
    answers.bigfive[it.id] = it.reverse ? 6 - t : t
  }
  for (const it of VALUES_ITEMS) answers.values[it.id] = f.values?.[it.key] ?? 3
  for (const it of CDDQ_ITEMS)
    answers.cddq[it.id] = it.key === '_validity' ? 1 : (f.cddq?.[it.key] ?? f.cddqDefault ?? 3)
  for (const sub of SUBTESTS) {
    const ok = f.strong.includes(sub.key)
    sub.items.forEach((it, i) => {
      answers.aptitude[it.id] =
        ok || i < 2 ? it.answer : (it.answer + 1) % it.options.length
    })
  }
  return { intake: { ...EMPTY_INTAKE, name: 'سارا', ...f.intake }, answers }
}

const FIXTURES: Record<string, Fixture> = {
  // نیم‌رخ مطمئن: ریاضی، بدون مانع جدی
  confident: {
    riasec: { I: 5, R: 4, C: 4, A: 2, S: 2, E: 2 },
    bigfive: { O: 4, C: 4, E: 3, A: 3, N: 2 },
    values: { achievement: 5, independence: 4, recognition: 4, conditions: 3, relationships: 2, support: 3 },
    cddqDefault: 3,
    cddq: { lackOccupations: 6, lackSources: 5 },
    strong: ['numerical', 'abstract', 'spatial'],
    intake: {
      grades: { math: 19, science: 17.5, literature: 15, social: 14, english: 16, art: 12 },
      familyPreference: 'riazi',
      ownPreference: 'riazi',
    },
  },
  // نیم‌رخ فشار خانواده: رغبت هنری، خانواده تجربی می‌خواهد
  family: {
    riasec: { A: 5, I: 4, S: 3, E: 3, R: 2, C: 2 },
    bigfive: { O: 5, C: 3, E: 3, A: 4, N: 4 },
    values: { independence: 5, achievement: 4, relationships: 4, recognition: 3, conditions: 2, support: 3 },
    cddqDefault: 3,
    cddq: { externalConflict: 8, internalConflict: 7, unreliable: 5 },
    strong: ['spatial', 'abstract'],
    intake: {
      grades: { math: 14, science: 15, literature: 18, social: 17, english: 16, art: 20 },
      familyPreference: 'tajrobi',
      ownPreference: 'honar',
    },
  },
  // نیم‌رخ تمایزنیافته
  flat: {
    riasec: { R: 3, I: 3, A: 3, S: 3, E: 3, C: 3 },
    cddqDefault: 4,
    strong: [],
  },
}

function ReportPreview({ which }: { which: string }) {
  const { intake, answers } = make(FIXTURES[which] ?? FIXTURES.confident)
  return <ReportScreen report={buildReport(intake, answers)} onRestart={() => {}} />
}

/**
 * همان مسیر رستر شدنی که PDF از آن ساخته می‌شود، اما نتیجه روی صفحه
 * نشان داده می‌شود. برای بازبینی اینکه فونت فارسی و رنگ‌های Tailwind
 * درست به تصویر تبدیل شده‌اند.
 */
function PdfRasterPreview({ which }: { which: string }) {
  const { intake, answers } = make(FIXTURES[which] ?? FIXTURES.confident)
  const hostRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState('در حال آماده‌سازی…')
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true
    ;(async () => {
      const main = hostRef.current?.querySelector('main')
      if (!main) return setState('ریشه‌ی گزارش پیدا نشد')
      try {
        const { renderReportBlocks } = await import('../lib/pdf')
        const canvases = await renderReportBlocks(main as HTMLElement, (d, t) =>
          setState(`${d} از ${t}`),
        )
        const out = document.getElementById('raster-out')!
        canvases.forEach((c, i) => {
          const wrap = document.createElement('div')
          wrap.style.cssText = 'margin:0 0 14px;border:1px solid #d8d2c6;background:#fff'
          const tag = document.createElement('div')
          tag.textContent = `block ${i + 1} — ${c.width}×${c.height}`
          tag.style.cssText = 'font:12px monospace;padding:4px 8px;background:#efeae0'
          c.style.cssText = 'width:100%;display:block'
          wrap.append(tag, c)
          out.append(wrap)
        })

        // ترکیب همه‌ی بخش‌ها در یک تصویر، تا بتوان از بیرون مرورگر
        // (اسکریپت بازبینی) آن را استخراج و نگاه کرد
        const W = 760
        const heights = canvases.map((c) => Math.round((c.height / c.width) * W))
        const strip = document.createElement('canvas')
        strip.width = W
        strip.height = heights.reduce((s, h) => s + h + 8, 0)
        const g = strip.getContext('2d')!
        g.fillStyle = '#cdc7ba' // نوار جداکننده بین بخش‌ها
        g.fillRect(0, 0, strip.width, strip.height)
        let ty = 0
        canvases.forEach((c, i) => {
          // مثل PDF: زیر هر بخش زمینه‌ی کاغذی، چون بوم‌ها شفافیت دارند
          g.fillStyle = '#fbfaf7'
          g.fillRect(0, ty, W, heights[i])
          g.drawImage(c, 0, ty, W, heights[i])
          ty += heights[i] + 8
        })
        const dataUrl = strip.toDataURL('image/jpeg', 0.85)
        const holder = document.createElement('script')
        holder.type = 'text/plain'
        holder.id = 'raster-data'
        holder.textContent = dataUrl
        document.body.append(holder)

        // اسکریپت بازبینی بیرونی منتظر همین درخواست می‌ماند؛ بدون آن،
        // مرورگرِ بی‌سر پیش از پایان کارِ واقعی، صفحه را تخلیه می‌کند
        if (params.get('post') === '1') {
          // فایل PDF واقعی را هم بساز تا بشود بیرون از مرورگر بازش کرد
          const { buildReportPdf } = await import('../lib/pdf')
          const pdf = await buildReportPdf(main as HTMLElement)
          await fetch('/__raster', {
            method: 'POST',
            body: JSON.stringify({
              dataUrl,
              blocks: canvases.map((c) => `${c.width}×${c.height}`),
              pages: pdf.getNumberOfPages(),
              pdf: pdf.output('datauristring'),
            }),
          })
        }

        setState(`تمام — ${canvases.length} بخش`)
      } catch (e) {
        setState('خطا: ' + (e instanceof Error ? e.message : String(e)))
      }
    })()
  }, [])

  return (
    <div>
      <p id="raster-status" style={{ font: '14px monospace', padding: 10, background: '#111', color: '#0f0' }}>
        {state}
      </p>
      {/* منبع، پنهان از دید اما در جریان چیدمان تا اندازه‌ها واقعی باشند */}
      <div ref={hostRef} style={{ position: 'absolute', left: -20000, top: 0, width: 900 }}>
        <ReportScreen report={buildReport(intake, answers)} onRestart={() => {}} />
      </div>
      <div id="raster-out" style={{ maxWidth: 900, margin: '0 auto', padding: 10 }} />
    </div>
  )
}

function LikertPreview() {
  const [a, setA] = useState<Record<string, number>>({ [RIASEC_ITEMS[0].id]: 4, [RIASEC_ITEMS[2].id]: 2 })
  return (
    <>
      <Header section="رغبت‌سنج RIASEC" step={2} totalSteps={6} progress={0.22} />
      <Page>
        <div className="mb-7">
          <p className="eyebrow text-saffron-deep">صفحه ۱ از ۶</p>
          <h2 className="display mt-2.5 text-xl font-bold sm:text-2xl">{RIASEC_PROMPT}</h2>
        </div>
        <LikertPage
          items={RIASEC_ITEMS.slice(0, 5)}
          scale={RIASEC_SCALE}
          answers={a}
          onAnswer={(id, v) => setA((s) => ({ ...s, [id]: v }))}
          startIndex={0}
          totalItems={48}
        />
      </Page>
    </>
  )
}

function CddqPreview() {
  const [a, setA] = useState<Record<string, number>>({ [CDDQ_ITEMS[0].id]: 7 })
  return (
    <>
      <Header section="دشواری‌های تصمیم‌گیری" step={6} totalSteps={6} progress={0.9} />
      <Page>
        <div className="mb-7">
          <p className="eyebrow text-saffron-deep">صفحه ۱ از ۶</p>
          <h2 className="display mt-2.5 text-xl font-bold sm:text-2xl">{CDDQ_PROMPT}</h2>
        </div>
        <LikertPage
          items={CDDQ_ITEMS.slice(0, 4)}
          scale={Array.from({ length: 9 }, (_, i) => ({ value: i + 1, label: `${i + 1}` }))}
          anchors={CDDQ_ANCHORS}
          answers={a}
          onAnswer={(id, v) => setA((s) => ({ ...s, [id]: v }))}
          startIndex={0}
          totalItems={36}
        />
      </Page>
    </>
  )
}

/** همه‌ی آیتم‌های تصویری باتری استعداد، برای بازبینی درستی شکل‌ها */
function FiguresPreview() {
  const only = new URLSearchParams(location.search).get('only')
  const visual = SUBTESTS.flatMap((s) => s.items).filter(
    (i) => i.stem && (!only || i.id === only),
  )
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="display text-3xl font-bold">بازبینی شکل‌های آزمون استعداد</h1>
      <p className="mt-2 text-slate">پاسخ درست با کادر تیره مشخص شده است.</p>
      <div className="mt-10 space-y-10">
        {visual.map((item) => (
          <div key={item.id} className="sheet rounded-2xl px-6 py-6">
            <p className="num text-xs font-bold text-slate-2">{item.id}</p>
            <p className="mt-1.5 font-semibold text-ink">{item.prompt}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3" dir="ltr">
              {item.stem!.map((f, i) => (
                <Figure key={i} spec={f} className={item.stem!.length > 1 ? 'h-24 w-24 text-ink' : 'h-40 w-40 text-ink'} />
              ))}
              {item.stemQuery && (
                <div className="flex h-24 w-24 items-center justify-center rounded-xl border-2 border-dashed border-slate-2 text-3xl font-bold text-slate-2">
                  ؟
                </div>
              )}
            </div>
            {item.optionFigures && (
              <div className="mt-6 flex flex-wrap gap-3" dir="ltr">
                {item.optionFigures.map((f, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border-2 p-2 ${i === item.answer ? 'border-ink bg-ink/5' : 'border-line'}`}
                  >
                    <Figure spec={f} className="h-24 w-24 text-ink" />
                    <p className="num mt-1 text-center text-xs text-slate">{fa(i + 1)}</p>
                  </div>
                ))}
              </div>
            )}
            {!item.optionFigures && (
              <ol className="mt-4 space-y-1">
                {item.options.map((o, i) => (
                  <li
                    key={i}
                    className={`text-sm ${i === item.answer ? 'font-bold text-ink' : 'text-slate'}`}
                  >
                    {fa(i + 1)}. {o}
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-3 text-xs text-slate-2">{item.rationale}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function AptitudePreview() {
  const [a, setA] = useState<Record<string, number | null>>({})
  return (
    <AptitudeScreen
      answers={a}
      onAnswer={(id, v) => setA((s) => ({ ...s, [id]: v }))}
      onFinish={() => {}}
      step={3}
      totalSteps={6}
      baseProgress={0.32}
      progressSpan={0.18}
    />
  )
}

function IntakePreview() {
  const [v, setV] = useState<IntakeAnswers>({ ...EMPTY_INTAKE, name: 'سارا' })
  return (
    <IntakeScreen
      value={v}
      onChange={setV}
      onNext={() => {}}
      step={1}
      totalSteps={6}
      progress={0.04}
    />
  )
}

const params = new URLSearchParams(location.search)
const screen = params.get('screen') ?? 'report'

const VIEWS: Record<string, React.ReactNode> = {
  report: <ReportPreview which="confident" />,
  'report-family': <ReportPreview which="family" />,
  'report-flat': <ReportPreview which="flat" />,
  intake: <IntakePreview />,
  likert: <LikertPreview />,
  cddq: <CddqPreview />,
  figures: <FiguresPreview />,
  aptitude: <AptitudePreview />,
  'pdf-raster': <PdfRasterPreview which="confident" />,
  'pdf-raster-family': <PdfRasterPreview which="family" />,
}

/**
 * قاب دستگاه — صفحه را داخل یک iframe با عرض دقیق باز می‌کند.
 * کروم روی ویندوز پنجره را باریک‌تر از حدود ۴۹۴ پیکسل نمی‌سازد، پس
 * بدون این قاب، آزمودن چیدمان موبایلِ واقعی ممکن نیست.
 */
const frameWidth = params.get('frame')

if (frameWidth) {
  const inner = new URLSearchParams(params)
  inner.delete('frame')
  // قاب باید به لبه‌ی چپ بچسبد تا اسکرین‌شات کل عرضش را بگیرد؛
  // در سند RTL، iframe به راست می‌چسبد و از کادر بیرون می‌زند.
  document.documentElement.dir = 'ltr'
  document.body.style.margin = '0'
  const f = document.createElement('iframe')
  f.src = `?${inner}`
  f.setAttribute('style', `width:${frameWidth}px;height:2600px;border:0;display:block`)
  document.body.append(f)
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>{VIEWS[screen] ?? <p className="p-10">صفحه‌ی ناشناخته: {screen}</p>}</StrictMode>,
  )

  // تشخیص سرریز افقی؛ نتیجه در سند بالادست نوشته می‌شود تا از داخل قاب هم خوانده شود
  if (params.get('diag') === '1') {
    setTimeout(() => {
      const vw = document.documentElement.clientWidth
      const hits: string[] = []
      for (const el of Array.from(document.querySelectorAll<HTMLElement>('*'))) {
        const r = el.getBoundingClientRect()
        if (r.width === 0) continue
        if (r.right > vw + 1 || r.left < -1) {
          const cls = String(el.className ?? '').slice(0, 80)
          hits.push(`${el.tagName}.${cls} | L=${r.left.toFixed(0)} R=${r.right.toFixed(0)} W=${r.width.toFixed(0)}`)
        }
      }
      const box = document.createElement('pre')
      box.id = 'diag'
      box.textContent =
        `viewport=${vw} scrollWidth=${document.documentElement.scrollWidth}\n` +
        (hits.length ? hits.slice(0, 20).join('\n') : 'no overflow')
      ;(window.parent ?? window).document.body.prepend(box)
    }, 700)
  }
}
