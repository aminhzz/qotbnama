// ─────────────────────────────────────────────────────────────────
// کمکی‌های عددی فارسی
// ارقام لاتین در متن فارسی، ریتم خط را می‌شکنند. همه‌ی عددهایی که
// به کاربر نشان داده می‌شوند از این‌جا رد می‌شوند.
// ─────────────────────────────────────────────────────────────────

const nf = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 })
const nf1 = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 })

/** عدد صحیح با ارقام فارسی */
export const fa = (n: number): string => nf.format(n)

/** عدد با یک رقم اعشار */
export const fa1 = (n: number): string => nf1.format(n)

/** درصد، گرد‌شده */
export const pct = (n: number): string => `${nf.format(Math.round(n))}٪`

/** ثانیه به قالب دقیقه:ثانیه با ارقام فارسی */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${nf.format(m)}:${r < 10 ? '۰' : ''}${nf.format(r)}`
}
