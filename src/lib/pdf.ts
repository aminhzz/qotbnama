// ─────────────────────────────────────────────────────────────────
// ساخت PDF از گزارش.
//
// چرا تصویری و نه متنی؟ کتابخانه‌های PDF متن‌محور در جاوااسکریپت،
// شکل‌دهی حروف عربی/فارسی (اتصال حروف) و الگوریتم دوجهته را
// پشتیبانی نمی‌کنند؛ خروجی‌شان حروف جدا و برعکس است. بنابراین
// همان چیزی که مرورگر رندر کرده به تصویر تبدیل و روی صفحه‌های A4
// چیده می‌شود. متن قابل انتخاب نیست، اما دقیقاً همان گزارشی است
// که کاربر روی صفحه دیده.
//
// کتابخانه‌ها با import پویا بارگذاری می‌شوند تا حجم بسته‌ی اولیه
// دست‌نخورده بماند؛ کسی که PDF نمی‌خواهد هزینه‌اش را نمی‌دهد.
// ─────────────────────────────────────────────────────────────────

/** میلی‌متر */
const A4 = { w: 210, h: 297 }
const MARGIN = { x: 9, top: 10, bottom: 14 }
const CONTENT_W = A4.w - MARGIN.x * 2
const CONTENT_H = A4.h - MARGIN.top - MARGIN.bottom

/** عرض ثابت رندر، مستقل از اندازه‌ی پنجره‌ی کاربر */
const RENDER_W = 900
const SCALE = 2
/** فاصله‌ی عمودی بین دو بخش روی یک صفحه، میلی‌متر */
const BLOCK_GAP = 4
const JPEG_QUALITY = 0.92

const PAPER = '#fbfaf7'

export type PdfProgress = (done: number, total: number) => void

/**
 * نسخه‌ی خارج از دید صفحه می‌سازد تا چیدمان PDF همیشه یکسان باشد
 * و کاربر موبایل هم خروجی دسکتاپ بگیرد. DOM قابل مشاهده دست نمی‌خورد.
 */
function buildOffscreen(source: HTMLElement): { host: HTMLElement; root: HTMLElement } {
  const host = document.createElement('div')
  host.setAttribute('aria-hidden', 'true')
  host.style.cssText = [
    'position:fixed',
    'top:0',
    'left:-20000px',
    `width:${RENDER_W}px`,
    'z-index:-1',
    'pointer-events:none',
    `background:${PAPER}`,
  ].join(';')
  host.dir = 'rtl'

  const root = source.cloneNode(true) as HTMLElement
  root.style.width = `${RENDER_W}px`
  root.style.minHeight = 'auto'

  // چیزهایی که فقط روی صفحه معنا دارند در PDF نمی‌آیند
  root.querySelectorAll('.no-print').forEach((el) => el.remove())

  host.append(root)
  document.body.append(host)
  return { host, root }
}

/** منتظر می‌ماند تا فونت‌ها و یک فریم رندر آماده شوند */
async function settle(): Promise<void> {
  if (document.fonts?.ready) await document.fonts.ready
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
}

/**
 * هر بخش گزارش را جداگانه به بوم تصویر تبدیل می‌کند.
 *
 * روش کار: عنصر داخل یک <foreignObject> در SVG قرار می‌گیرد و
 * مرورگر خودش آن را رسم می‌کند. این نکته حیاتی است — کتابخانه‌هایی
 * مثل html2canvas متن را خودشان از نو می‌چینند و در فارسی، اتصال
 * حروف و ترتیب دوجهته را خراب می‌کنند. با foreignObject، همان موتور
 * متنیِ مرورگر کار را انجام می‌دهد و خروجی دقیقاً مثل صفحه است.
 *
 * جدا نگه داشتن این مرحله باعث می‌شود بتوان درستی رستر شدن را مستقل
 * از ساخت PDF بازبینی کرد — پرریسک‌ترین بخش همین‌جاست.
 */
export async function renderReportBlocks(
  source: HTMLElement,
  onProgress?: PdfProgress,
): Promise<HTMLCanvasElement[]> {
  const { toCanvas } = await import('html-to-image')
  const { host, root } = buildOffscreen(source)

  try {
    await settle()
    const blocks = Array.from(root.querySelectorAll<HTMLElement>('[data-pdf-block]'))
    if (blocks.length === 0) throw new Error('هیچ بخشی برای خروجی PDF پیدا نشد')

    const out: HTMLCanvasElement[] = []
    for (const [i, block] of blocks.entries()) {
      out.push(
        // گزینه‌ی backgroundColor عمداً داده نمی‌شود: کتابخانه آن را
        // روی خودِ عنصر ریشه می‌نشاند و پس‌زمینه‌ی تیره‌ی سربرگ را
        // پاک می‌کند. زمینه‌ی کاغذی بعداً هنگام تبدیل به JPEG می‌آید.
        await toCanvas(block, { pixelRatio: SCALE, cacheBust: false }),
      )
      onProgress?.(i + 1, blocks.length)
    }
    return out
  } finally {
    host.remove()
  }
}

export async function downloadReportPdf(
  source: HTMLElement,
  studentName: string,
  onProgress?: PdfProgress,
): Promise<void> {
  const pdf = await buildReportPdf(source, onProgress)
  const safe = (studentName.trim() || 'دانش‌آموز').replace(/[\\/:*?"<>|]/g, '')
  pdf.save(`قطب‌نما — گزارش ${safe}.pdf`)
}

/** گزارش را می‌سازد و سند PDF را برمی‌گرداند، بدون ذخیره کردن */
export async function buildReportPdf(
  source: HTMLElement,
  onProgress?: PdfProgress,
): Promise<import('jspdf').jsPDF> {
  const [{ jsPDF }, canvases] = await Promise.all([
    import('jspdf'),
    renderReportBlocks(source, onProgress),
  ])

  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  let y = MARGIN.top
  let pageUsed = false

  // بخش‌ها عرض منبع یکسانی ندارند: سربرگ تمام‌عرض است و بقیه داخل
  // ستون محتوا. اگر همه را به یک عرض بکشیم، اندازه‌ی قلم بین سربرگ و
  // بقیه فرق می‌کند. پس عریض‌ترین بخش مبنا می‌شود و بقیه به نسبت
  // خودشان و وسط‌چین چیده می‌شوند.
  const widest = Math.max(...canvases.map((c) => c.width))

  const paintBackground = () => {
    pdf.setFillColor(PAPER)
    pdf.rect(0, 0, A4.w, A4.h, 'F')
  }

  const newPage = () => {
    pdf.addPage()
    paintBackground()
    y = MARGIN.top
    pageUsed = false
  }

  const place = (data: string, widthMm: number, heightMm: number) => {
    const x = MARGIN.x + (CONTENT_W - widthMm) / 2
    pdf.addImage(data, 'JPEG', x, y, widthMm, heightMm, undefined, 'FAST')
    y += heightMm + BLOCK_GAP
    pageUsed = true
  }

  paintBackground()

  for (const canvas of canvases) {
    const widthMm = CONTENT_W * (canvas.width / widest)
    const blockH = (canvas.height / canvas.width) * widthMm

    if (blockH <= CONTENT_H) {
      // یکپارچه جا می‌شود — اگر در صفحه‌ی جاری نمی‌گنجد، صفحه‌ی تازه
      if (pageUsed && y + blockH > MARGIN.top + CONTENT_H) newPage()
      place(toJpeg(canvas), widthMm, blockH)
      continue
    }

    // بلندتر از یک صفحه — به تکه‌های هم‌اندازه بریده می‌شود
    if (pageUsed) newPage()
    const sliceRows = Math.floor((CONTENT_H / blockH) * canvas.height)
    for (let top = 0; top < canvas.height; top += sliceRows) {
      const rows = Math.min(sliceRows, canvas.height - top)
      if (top > 0) newPage()
      place(toJpeg(canvas, top, rows), widthMm, (rows / canvas.width) * widthMm)
    }
  }

  stampFooters(pdf)
  return pdf
}

/**
 * بوم (یا نواری از آن) را روی زمینه‌ی کاغذی می‌نشاند و به JPEG
 * تبدیل می‌کند. زمینه لازم است چون JPEG شفافیت ندارد و نواحی
 * شفاف بدون آن سیاه می‌شوند.
 */
function toJpeg(canvas: HTMLCanvasElement, top = 0, rows = canvas.height): string {
  const out = document.createElement('canvas')
  out.width = canvas.width
  out.height = rows
  const ctx = out.getContext('2d')
  if (!ctx) throw new Error('امکان ساخت بوم ترسیم نبود')
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, out.width, out.height)
  ctx.drawImage(canvas, 0, top, canvas.width, rows, 0, 0, canvas.width, rows)
  return out.toDataURL('image/jpeg', JPEG_QUALITY)
}

/**
 * شماره‌ی صفحه در پانویس.
 * فونت پیش‌فرض jsPDF فارسی ندارد، پس فقط ارقام لاتین و یک خط
 * جداکننده گذاشته می‌شود — نام و عنوان فارسی داخل خود تصویر هستند.
 */
function stampFooters(pdf: import('jspdf').jsPDF): void {
  const total = pdf.getNumberOfPages()
  for (let p = 1; p <= total; p++) {
    pdf.setPage(p)
    pdf.setDrawColor(227, 222, 212)
    pdf.setLineWidth(0.2)
    pdf.line(MARGIN.x, A4.h - 10, A4.w - MARGIN.x, A4.h - 10)
    pdf.setFontSize(8)
    pdf.setTextColor(138, 153, 173)
    pdf.text(`${p} / ${total}`, A4.w / 2, A4.h - 6, { align: 'center' })
    pdf.text('Qotbnama', A4.w - MARGIN.x, A4.h - 6, { align: 'right' })
  }
}
