import type { CheckIn, Measure, Session, SetLog, Weigh } from './store'

export const e1rm = (kg: number, reps: number) => (reps <= 1 ? kg : kg * (1 + reps / 30))

export function bestSet(sets: SetLog[]) {
  let best: SetLog | null = null
  for (const s of sets) {
    if (!s.done || s.kg == null || s.reps == null) continue
    if (!best || e1rm(s.kg, s.reps) > e1rm(best.kg!, best.reps!)) best = s
  }
  return best
}

export const volume = (sets: SetLog[]) => sets.reduce((a, s) => a + (s.done && s.kg && s.reps ? s.kg * s.reps : 0), 0)

/** Sets from the most recent finished session that had this exercise (same split preferred). */
export function lastTime(sessions: Session[], exId: string, splitId?: string, before = Infinity) {
  const done = sessions.filter((s) => s.end && s.start < before).sort((a, b) => b.start - a.start)
  const pick = (list: Session[]) => list.find((s) => s.entries.some((e) => e.exId === exId && e.sets.some((x) => x.done)))
  const s = (splitId && pick(done.filter((x) => x.splitId === splitId))) || pick(done)
  return s ? { session: s, sets: s.entries.find((e) => e.exId === exId)!.sets.filter((x) => x.done) } : null
}

export function bestEver(sessions: Session[], exId: string, before = Infinity) {
  let best = 0
  for (const s of sessions) {
    if (!s.end || s.start >= before) continue
    for (const e of s.entries) if (e.exId === exId) for (const x of e.sets) if (x.done && x.kg && x.reps) best = Math.max(best, e1rm(x.kg, x.reps))
  }
  return best
}

export function parseRange(r: string) {
  const [a, b] = r.split('-').map((x) => parseInt(x, 10))
  return { lo: a || 8, hi: b || a || 12 }
}

/** Suggested target for a set, from last time. */
export function target(last: SetLog | undefined, range: string, step = 2.5) {
  const { lo, hi } = parseRange(range)
  if (!last || last.kg == null || last.reps == null) return null
  if (last.kg === 0) return { kg: 0, reps: last.reps + 1 } // bodyweight: add reps, not weight
  if (last.reps >= hi) return { kg: last.kg + step, reps: lo }
  return { kg: last.kg, reps: last.reps + 1 }
}

/** Exponentially smoothed weight trend. Smoothing is per day, so a weekly weigh-in moves the line more than a daily one. */
export function trend(weighs: Weigh[], daily = 0.15) {
  const sorted = [...weighs].sort((a, b) => a.date.localeCompare(b.date))
  let t: number | null = null
  let prev = ''
  return sorted.map((w) => {
    const gap = prev ? Math.max(1, (Date.parse(w.date) - Date.parse(prev)) / 864e5) : 1
    const a = 1 - Math.pow(1 - daily, gap)
    t = t == null ? w.kg : t + a * (w.kg - t)
    prev = w.date
    return { ...w, trend: t }
  })
}

export function perWeek(points: { date: string; trend: number }[]) {
  if (points.length < 2) return null
  const a = points[Math.max(0, points.length - 15)], b = points[points.length - 1]
  const days = (Date.parse(b.date) - Date.parse(a.date)) / 864e5
  return days >= 6 ? ((b.trend - a.trend) / days) * 7 : null
}

export function measureSeries(checkins: CheckIn[], m: Measure) {
  return [...checkins].filter((c) => c.m[m] != null).sort((a, b) => a.date.localeCompare(b.date)).map((c) => ({ date: c.date, v: c.m[m]! }))
}

export function weekStart(t: number) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d.getTime()
}

export const fmtDate = (t: number | string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Date(typeof t === 'string' ? t + 'T00:00' : t).toLocaleDateString('en-IN', opts)

export const fmtKg = (n: number) => (Math.round(n * 10) / 10).toString()

/** "42.5 kg × 10", or "BW × 45" for a bodyweight set. */
export const fmtSet = (kg: number | null | undefined, reps: number | null | undefined, unit = true) =>
  `${kg ? fmtKg(kg) + (unit ? ' kg' : '') : 'BW'} × ${reps ?? '—'}`
