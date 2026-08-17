import { useCallback, useEffect, useRef, useState } from 'react'
import type { Answers, IntakeAnswers, SectionId, SessionState } from '../types'
import { EMPTY_INTAKE } from '../data/intake'

// ─────────────────────────────────────────────────────────────────
// نگهداری وضعیت آزمون در localStorage
//
// این آزمون حدود یک ساعت طول می‌کشد. بستن تب وسط کار اجتناب‌ناپذیر
// است، پس ذخیره‌ی خودکار یک ویژگی اضافی نیست — بدون آن، آزمون
// عملاً غیرقابل استفاده است.
// ─────────────────────────────────────────────────────────────────

const KEY = 'qotbnama.session.v1'
const VERSION = 1

const EMPTY_ANSWERS: Answers = {
  riasec: {},
  bigfive: {},
  values: {},
  cddq: {},
  aptitude: {},
}

function freshSession(): SessionState {
  return {
    version: VERSION,
    startedAt: Date.now(),
    intake: EMPTY_INTAKE,
    answers: EMPTY_ANSWERS,
    completed: [],
    cursor: { section: 'intake', page: 0 },
  }
}

function load(): SessionState | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as SessionState
    if (parsed.version !== VERSION) return null
    // ادغام با ساختار خالی تا فیلد جاافتاده باعث خطا نشود
    return {
      ...freshSession(),
      ...parsed,
      intake: { ...EMPTY_INTAKE, ...parsed.intake, grades: { ...EMPTY_INTAKE.grades, ...parsed.intake?.grades } },
      answers: { ...EMPTY_ANSWERS, ...parsed.answers },
    }
  } catch {
    return null
  }
}

export function useSession() {
  const [session, setSession] = useState<SessionState>(() => load() ?? freshSession())
  const [restored] = useState(() => load() !== null)
  const saveTimer = useRef<number | undefined>(undefined)

  // ذخیره‌ی تأخیردار تا هر کلیک یک نوشتن در دیسک نباشد
  useEffect(() => {
    window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(session))
      } catch {
        // فضای ذخیره‌سازی پر یا مسدود است؛ آزمون بدون ذخیره ادامه می‌یابد
      }
    }, 250)
    return () => window.clearTimeout(saveTimer.current)
  }, [session])

  const setIntake = useCallback((intake: IntakeAnswers) => {
    setSession((s) => ({ ...s, intake }))
  }, [])

  const answer = useCallback(
    (section: keyof Answers, id: string, value: number | null) => {
      setSession((s) => ({
        ...s,
        answers: { ...s.answers, [section]: { ...s.answers[section], [id]: value } },
      }))
    },
    [],
  )

  const setCursor = useCallback((section: SectionId, page: number) => {
    setSession((s) => ({ ...s, cursor: { section, page } }))
  }, [])

  const complete = useCallback((section: SectionId) => {
    setSession((s) =>
      s.completed.includes(section) ? s : { ...s, completed: [...s.completed, section] },
    )
  }, [])

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* بی‌اهمیت */
    }
    setSession(freshSession())
  }, [])

  return { session, restored, setIntake, answer, setCursor, complete, reset }
}
