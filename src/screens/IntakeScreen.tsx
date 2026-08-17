import type { IntakeAnswers, TrackKey } from '../types'
import { GRADE_SUBJECTS } from '../types'
import {
  GENDER_OPTIONS,
  GRADE_OPTIONS,
  PREFERENCE_OPTIONS,
  SUBJECT_LABEL,
  isIntakeComplete,
} from '../data/intake'
import { ActionBar, Header, Page, PrimaryButton } from '../components/Shell'
import { fa } from '../lib/fa'

// ─────────────────────────────────────────────────────────────────
// ورودی اولیه.
//
// دو سؤال آخر — «خانواده‌ات چه می‌خواهد» و «خودت چه می‌خواهی» —
// ظاهراً ساده‌اند اما پایه‌ی تشخیص تعارض بیرونی در گزارش نهایی‌اند.
// اختلاف این دو، در کنار نمره‌ی CDDQ، قالب کل گزارش را عوض می‌کند.
// ─────────────────────────────────────────────────────────────────

const FIELD =
  'w-full rounded-xl border border-line bg-paper px-4 py-3 text-[0.98rem] text-ink transition placeholder:text-slate-2 focus:border-ink focus:outline-none'

function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-2.5">
      <span className="block text-[0.92rem] font-bold text-ink">{children}</span>
      {hint && <span className="mt-1 block text-[0.82rem] leading-relaxed text-slate">{hint}</span>}
    </div>
  )
}

function Chips<T extends string>({
  options,
  value,
  onChange,
  name,
}: {
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (v: T) => void
  name: string
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value === o.value
        return (
          <label
            key={o.value}
            className={`cursor-pointer rounded-full border px-4 py-2 text-[0.88rem] font-semibold transition ${
              on
                ? 'border-ink bg-ink text-paper'
                : 'border-line bg-paper text-slate hover:border-slate-2 hover:text-ink'
            }`}
          >
            <input
              type="radio"
              name={name}
              checked={on}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        )
      })}
    </div>
  )
}

export function IntakeScreen({
  value,
  onChange,
  onNext,
  step,
  totalSteps,
  progress,
}: {
  value: IntakeAnswers
  onChange: (v: IntakeAnswers) => void
  onNext: () => void
  step: number
  totalSteps: number
  progress: number
}) {
  const set = <K extends keyof IntakeAnswers>(k: K, v: IntakeAnswers[K]) =>
    onChange({ ...value, [k]: v })

  return (
    <>
      <Header section="اطلاعات اولیه" step={step} totalSteps={totalSteps} progress={progress} />

      <Page>
        <p className="eyebrow text-saffron-deep">گام اول</p>
        <h1 className="display mt-3 text-3xl font-bold sm:text-4xl">چند سؤال کوتاه برای شروع</h1>
        <p className="mt-4 max-w-xl leading-[1.85] text-slate">
          این اطلاعات فقط روی همین دستگاه می‌ماند. نمره‌های درسی وزن کوچکی در تحلیل دارند، اما
          کمک می‌کنند گزارش واقع‌بینانه‌تر بشود.
        </p>

        <div className="mt-10 space-y-8">
          <div className="sheet rounded-2xl px-6 py-6 sm:px-8">
            <Label>اسمت چیست؟</Label>
            <input
              className={FIELD}
              value={value.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="مثلاً: سارا"
              autoComplete="off"
            />

            <div className="mt-6">
              <Label>در چه پایه‌ای هستی؟</Label>
              <Chips
                name="grade"
                options={GRADE_OPTIONS.map((g) => ({ value: g, label: g }))}
                value={value.grade}
                onChange={(v) => set('grade', v)}
              />
            </div>

            <div className="mt-6">
              <Label>جنسیت</Label>
              <Chips
                name="gender"
                options={GENDER_OPTIONS.map((g) => ({ value: g, label: g }))}
                value={value.gender}
                onChange={(v) => set('gender', v)}
              />
            </div>
          </div>

          <div className="sheet rounded-2xl px-6 py-6 sm:px-8">
            <Label hint="از ۰ تا ۲۰. هر کدام را که یادت نیست، خالی بگذار.">
              نمره‌ی نوبت آخرت در این درس‌ها چند بود؟
            </Label>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {GRADE_SUBJECTS.map((s) => (
                <div key={s} className="flex items-center gap-3">
                  <label htmlFor={`g-${s}`} className="flex-1 text-[0.92rem] text-ink">
                    {SUBJECT_LABEL[s]}
                  </label>
                  <input
                    id={`g-${s}`}
                    type="number"
                    min={0}
                    max={20}
                    step={0.25}
                    inputMode="decimal"
                    value={value.grades[s] ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value
                      const n = raw === '' ? null : Math.max(0, Math.min(20, Number(raw)))
                      set('grades', { ...value.grades, [s]: Number.isNaN(n) ? null : n })
                    }}
                    className="num w-24 rounded-xl border border-line bg-paper px-3 py-2 text-center text-[0.95rem] text-ink focus:border-ink focus:outline-none"
                    placeholder="—"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="sheet rounded-2xl px-6 py-6 sm:px-8">
            <Label hint="اگر خانواده‌ات رشته‌ی مشخصی را از تو می‌خواهند، همان را انتخاب کن — حتی اگر خودت موافق نیستی.">
              خانواده‌ات دوست دارند چه رشته‌ای بروی؟
            </Label>
            <Chips
              name="familyPref"
              options={PREFERENCE_OPTIONS}
              value={value.familyPreference}
              onChange={(v) => set('familyPreference', v as TrackKey | 'none' | 'unknown')}
            />

            <div className="mt-7">
              <Label hint="اگر هنوز نمی‌دانی، «نمی‌دانم» کاملاً جواب درستی است.">
                خودت الان به چه رشته‌ای فکر می‌کنی؟
              </Label>
              <Chips
                name="ownPref"
                options={PREFERENCE_OPTIONS}
                value={value.ownPreference}
                onChange={(v) => set('ownPreference', v as TrackKey | 'none' | 'unknown')}
              />
            </div>
          </div>
        </div>
      </Page>

      <ActionBar>
        <p className="num text-xs text-slate">
          {isIntakeComplete(value) ? 'آماده‌ی شروع' : `اسمت را بنویس تا ادامه بدهیم`}
        </p>
        <PrimaryButton disabled={!isIntakeComplete(value)} onClick={onNext}>
          ادامه — {fa(48)} سؤال رغبت
        </PrimaryButton>
      </ActionBar>
    </>
  )
}
