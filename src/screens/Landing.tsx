import { HexMark, HexProfile } from '../components/Hexagon'
import { RIASEC_LABEL, RIASEC_TAGLINE } from '../scoring/riasec'
import { RIASEC_ORDER } from '../types'
import { APTITUDE_TOTAL_SECONDS } from '../data/aptitude'
import { fa } from '../lib/fa'

// ─────────────────────────────────────────────────────────────────
// صفحه‌ی ورود.
//
// تز صفحه: شش‌ضلعی هالند. به‌جای شعار و عدد بزرگ، همان نموداری که
// خروجی نهایی است، از اول روی میز می‌آید — بازدیدکننده می‌بیند
// دقیقاً چه چیزی قرار است بسازد.
// ─────────────────────────────────────────────────────────────────

const DEMO = { R: 62, I: 88, A: 44, S: 35, E: 30, C: 58 }

const SECTIONS = [
  {
    n: 'رغبت',
    title: 'رغبت‌سنج RIASEC',
    body: 'شش تیپ هالند. مشخص می‌کند به چه جنسی از کار کشیده می‌شوی — و کد سه‌حرفی‌ات را می‌سازد.',
    count: 48,
  },
  {
    n: 'استعداد',
    title: 'باتری استعداد',
    body: 'پنج توانایی: کلامی، عددی، انتزاعی، فضایی، مکانیکی. زمان‌دار، چون توانایی با سرعت هم سنجیده می‌شود.',
    count: 30,
  },
  {
    n: 'شخصیت',
    title: 'پنج عامل بزرگ',
    body: 'وجدان‌گرایی و گشودگی، قوی‌ترین پیش‌بین‌های شخصیتی موفقیت تحصیلی‌اند.',
    count: 30,
  },
  {
    n: 'ارزش',
    title: 'ارزش‌های کاری',
    body: 'از یک شغل چه می‌خواهی: استقلال؟ امنیت؟ خدمت؟ رشته‌ای که با ارزشت نخواند، دیر یا زود رهایت می‌کند.',
    count: 24,
  },
  {
    n: 'مانع',
    title: 'دشواری تصمیم‌گیری',
    body: 'مهم‌ترین بخش: مشکل تو «ندانستن استعداد» است یا اضطراب، یا فشار خانواده؟ جواب این، قالب کل گزارش را عوض می‌کند.',
    count: 36,
  },
]

export function Landing({ onStart, hasSession }: { onStart: () => void; hasSession: boolean }) {
  const total = SECTIONS.reduce((s, x) => s + x.count, 0)

  return (
    <main className="min-h-dvh bg-ink text-paper">
      {/* ── هیرو ───────────────────────────────────────────────── */}
      <section className="mx-auto grid max-w-6xl gap-14 px-6 pb-20 pt-14 sm:px-10 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-20 lg:pb-28 lg:pt-20">
        <div>
          <div className="flex items-center gap-3">
            <HexMark className="h-7 w-7 text-saffron" />
            <span className="display text-lg font-bold tracking-tight">قطب‌نما</span>
          </div>

          <h1 className="display mt-10 text-[2.6rem] font-bold leading-[1.18] sm:text-6xl">
            انتخاب رشته را
            <br />
            با <span className="text-saffron">داده</span> تصمیم بگیر،
            <br />
            نه با حدس.
          </h1>

          <p className="mt-7 max-w-xl text-[1.08rem] leading-[1.9] text-paper/72">
            پنج آزمون استاندارد، از پنج زاویه‌ی متفاوت به تو نگاه می‌کنند: چه چیزی را دوست داری، در
            چه چیزی توانمندی، چطور کار می‌کنی، از کار چه می‌خواهی — و مهم‌تر از همه، اصلاً چه چیزی
            جلوی تصمیمت را گرفته است.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              onClick={onStart}
              className="rounded-full bg-saffron px-9 py-4 text-[0.98rem] font-bold text-ink transition hover:bg-saffron-deep focus-visible:outline-paper"
            >
              {hasSession ? 'ادامه‌ی آزمون' : 'شروع آزمون'}
            </button>
            <p className="num text-sm text-paper/50">
              {fa(total)} سؤال · حدود {fa(55)} دقیقه · رایگان و بدون ثبت‌نام
            </p>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-paper/45">
            پاسخ‌هایت فقط روی همین دستگاه ذخیره می‌شوند و هیچ‌جا ارسال نمی‌شوند. اگر وسط کار ببندی،
            از همان‌جا ادامه می‌دهی.
          </p>
        </div>

        {/* شش‌ضلعی — تز صفحه */}
        <div className="relative">
          <div className="rounded-[2rem] border border-paper/12 bg-ink-2 p-8 sm:p-11">
            <p className="eyebrow text-paper/40">خروجی نهایی</p>
            <HexProfile pct={DEMO} code="IRC" className="mx-auto mt-5 h-64 w-64 text-paper sm:h-72 sm:w-72" />
            <div className="mt-7 space-y-2 border-t border-paper/10 pt-6">
              {RIASEC_ORDER.map((k) => (
                <div key={k} className="flex items-baseline gap-3 text-sm">
                  <span
                    className="num inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[0.65rem] font-bold text-ink"
                    style={{ background: `var(--color-${k.toLowerCase()})` }}
                  >
                    {k}
                  </span>
                  <span className="font-semibold text-paper/85">{RIASEC_LABEL[k]}</span>
                  <span className="truncate text-paper/40">{RIASEC_TAGLINE[k]}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 px-2 text-xs leading-relaxed text-paper/35">
            نمونه‌ی خروجی. کد سه‌حرفی هالند، پایه‌ی اتصال نیم‌رخ تو به خوشه‌های شغلی و رشته‌ای است.
          </p>
        </div>
      </section>

      {/* ── پنج بخش ───────────────────────────────────────────── */}
      <section className="border-t border-paper/10 bg-paper text-ink">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10 lg:py-28">
          <p className="eyebrow text-saffron-deep">مسیر آزمون</p>
          <h2 className="display mt-3 max-w-2xl text-3xl font-bold sm:text-4xl">
            پنج آزمون، پنج سؤال متفاوت. هیچ‌کدام به‌تنهایی کافی نیست.
          </h2>

          <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
            {SECTIONS.map((s) => (
              <li key={s.title} className="flex flex-col bg-paper p-7">
                <p className="eyebrow text-saffron-deep">{s.n}</p>
                <h3 className="display mt-3 text-lg font-bold leading-snug">{s.title}</h3>
                <p className="mt-3 flex-1 text-[0.9rem] leading-[1.75] text-slate">{s.body}</p>
                <p className="num mt-6 text-xs font-semibold text-slate-2">{fa(s.count)} سؤال</p>
              </li>
            ))}
          </ol>

          {/* ── نکته‌ی صداقت ────────────────────────────────── */}
          <div className="mt-20 grid gap-10 rounded-3xl bg-paper-2 p-9 sm:p-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h3 className="display text-2xl font-bold">این آزمون‌ها دقیقاً چه هستند</h3>
              <p className="mt-4 leading-[1.85] text-slate">
                <strong className="font-bold text-ink">DAT</strong> و{' '}
                <strong className="font-bold text-ink">NEO-PI-R</strong> ابزارهای تجاری دارای
                کپی‌رایت‌اند و متن سؤال‌هایشان قابل بازتولید نیست. این‌جا از معادل‌های باز و
                معتبری استفاده شده که <em>همان سازه‌ها</em> را می‌سنجند: بانک آیتم
                O*NET/IPIP برای رغبت، ساختار BFI-2 برای شخصیت، و یک باتری تألیفی با همان پنج
                خرده‌آزمون DAT.
              </p>
            </div>
            <div>
              <h3 className="display text-2xl font-bold">و چه نیستند</h3>
              <p className="mt-4 leading-[1.85] text-slate">
                هنجار جمعیتی ایرانی روی این نسخه‌ها اعمال نشده، پس هیچ «صدک» جعلی به تو گزارش
                نمی‌شود؛ نمره‌ها نسبی و درون‌فردی‌اند. این ابزار جای مشاور انسانی را نمی‌گیرد —
                یک نقشه‌ی خوب برای شروع گفت‌وگو است، نه حکم نهایی.
              </p>
            </div>
          </div>

          <div className="mt-16 flex flex-wrap items-center gap-6">
            <button
              onClick={onStart}
              className="rounded-full bg-ink px-9 py-4 text-[0.98rem] font-bold text-paper transition hover:bg-ink-3"
            >
              {hasSession ? 'ادامه‌ی آزمون' : 'شروع کن'}
            </button>
            <p className="num text-sm text-slate">
              بخش استعداد {fa(Math.round(APTITUDE_TOTAL_SECONDS / 60))} دقیقه‌ی آن است و زمان‌دار
              است — جایی شروعش کن که حواست پرت نشود.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
