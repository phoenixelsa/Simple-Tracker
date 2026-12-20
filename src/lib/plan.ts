import { EXERCISES, hasEquip, type Exercise, type Pattern } from '../data/exercises'
import { uid, type Focus, type Goal, type Plan, type PlanExercise, type Profile, type Split } from './store'

export const GOALS: { key: Goal; label: string }[] = [
  { key: 'lose', label: 'Lose weight' },
  { key: 'tone', label: 'Tone up & shape' },
  { key: 'muscle', label: 'Build muscle' },
  { key: 'strength', label: 'Get stronger' },
  { key: 'fit', label: 'Stay fit & healthy' },
  { key: 'hourglass', label: 'Hourglass' },
]
export const FOCUS: Focus[] = ['Glutes', 'Shoulders', 'Back', 'Arms', 'Legs', 'Tummy & core', 'Chest']

const reps: Record<Goal, { main: string; acc: string }> = {
  lose: { main: '10-12', acc: '12-15' },
  tone: { main: '8-12', acc: '12-15' },
  muscle: { main: '8-12', acc: '10-15' },
  strength: { main: '5-8', acc: '8-12' },
  fit: { main: '10-12', acc: '12-15' },
  hourglass: { main: '8-12', acc: '12-20' },
}

type Slot = { p: Pattern; main?: boolean }
const L = (...p: (Pattern | `${Pattern}!`)[]): Slot[] => p.map((x) => (x.endsWith('!') ? { p: x.slice(0, -1) as Pattern, main: true } : { p: x as Pattern }))

const T = {
  lowerA: L('bridge!', 'hinge!', 'lunge', 'kneeFlex', 'abduct', 'calf'),
  lowerB: L('squat!', 'bridge', 'backExt', 'kickback', 'abduct', 'core'),
  upperA: L('hPush!', 'vPull!', 'vPush', 'lateral', 'biceps', 'core'),
  upperB: L('hPull!', 'hPush', 'lateral', 'rearDelt', 'triceps', 'core'),
  fullA: L('squat!', 'bridge!', 'hPush', 'vPull', 'lateral', 'core'),
  fullB: L('hinge!', 'lunge', 'hPull', 'vPush', 'abduct', 'core'),
  fullC: L('bridge!', 'squat', 'hPull', 'hPush', 'rearDelt', 'core'),
  glutesShoulders: L('bridge!', 'lunge', 'kickback', 'abduct', 'lateral', 'rearDelt'),
  push: L('hPush!', 'vPush', 'fly', 'lateral', 'triceps', 'core'),
  pull: L('vPull!', 'hPull!', 'rearDelt', 'biceps', 'core'),
  legs: L('squat!', 'hinge!', 'bridge', 'kneeExt', 'kneeFlex', 'abduct'),
}

const SPLITS: Record<number, [string, string, Slot[]][]> = {
  2: [['Full body A', 'Everything, glute focus', T.fullA], ['Full body B', 'Everything, hamstring focus', T.fullB]],
  3: [['Full body A', 'Squat and glutes', T.fullA], ['Full body B', 'Hinge and back', T.fullB], ['Full body C', 'Glutes and press', T.fullC]],
  4: [['Lower A', 'Glutes and hamstrings', T.lowerA], ['Upper A', 'Chest, back, shoulders', T.upperA], ['Lower B', 'Quads and glutes', T.lowerB], ['Upper B', 'Back, delts, arms', T.upperB]],
  5: [['Lower A', 'Glutes and hamstrings', T.lowerA], ['Upper A', 'Chest, back, shoulders', T.upperA], ['Lower B', 'Quads and glutes', T.lowerB], ['Upper B', 'Back, delts, arms', T.upperB], ['Glutes & shoulders', 'The hourglass day', T.glutesShoulders]],
  6: [['Push A', 'Chest, shoulders, triceps', T.push], ['Pull A', 'Back, rear delts, biceps', T.pull], ['Legs A', 'Quads, glutes, hamstrings', T.legs], ['Push B', 'Chest, shoulders, triceps', T.push], ['Pull B', 'Back, rear delts, biceps', T.pull], ['Legs B', 'Glutes focus', T.lowerA]],
}

const focusPatterns: Record<Focus, Pattern[]> = {
  Glutes: ['abduct', 'kickback', 'bridge'],
  Shoulders: ['lateral', 'rearDelt'],
  Back: ['hPull', 'vPull'],
  Arms: ['biceps', 'triceps'],
  Legs: ['kneeExt', 'kneeFlex'],
  'Tummy & core': ['core'],
  Chest: ['fly', 'hPush'],
}

const upperPatterns: Pattern[] = ['hPush', 'vPush', 'hPull', 'vPull', 'lateral', 'rearDelt', 'biceps', 'triceps', 'fly']

export function effectiveFocus(p: Profile): Focus[] {
  if (p.focus.length) return p.focus
  if (p.goal === 'hourglass' || p.goal === 'tone') return ['Glutes', 'Shoulders']
  return []
}

export function candidates(pattern: Pattern, p: Profile, custom: Exercise[] = []) {
  return [...EXERCISES, ...custom].filter(
    (e) => e.pattern === pattern && hasEquip(e, [...p.equipment, 'Bodyweight']) && !(e.hard ?? []).some((a) => p.avoid.includes(a)),
  )
}

export function buildPlan(p: Profile, custom: Exercise[] = []): Plan {
  const days = Math.min(6, Math.max(2, p.days))
  const focus = effectiveFocus(p)
  const r = reps[p.goal]
  const used = new Map<Pattern, number>()
  const splits: Split[] = SPLITS[days].map(([name, subtitle, slots]) => {
    const items: PlanExercise[] = []
    const ids = new Set<string>()
    const isUpper = slots.filter((s) => upperPatterns.includes(s.p)).length > slots.length / 2
    const add = (s: Slot, extraSet = 0) => {
      const list = candidates(s.p, p, custom).filter((e) => !ids.has(e.id))
      if (!list.length) return
      const n = used.get(s.p) ?? 0
      used.set(s.p, n + 1)
      const ex = list[n % list.length]
      ids.add(ex.id)
      const focused = focus.some((f) => focusPatterns[f].includes(s.p))
      items.push({ exId: ex.id, sets: (s.main ? 4 : 3) + extraSet + (focused ? 1 : 0), reps: s.main ? r.main : r.acc })
    }
    slots.forEach((s) => add(s))
    // Each focus area gets one extra exercise on a matching day.
    focus.forEach((f) => {
      const pat = focusPatterns[f].find((x) => (isUpper ? upperPatterns.includes(x) : !upperPatterns.includes(x)) || x === 'core')
      if (pat && items.length < 8) add({ p: pat })
    })
    return { id: uid(), name, subtitle, items }
  })
  const label = GOALS.find((g) => g.key === p.goal)?.label ?? 'My'
  return { name: `${label} · ${days} days`, splits, source: 'built' }
}

// ---------- Importing a routine from text ----------
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
const stop = new Set(['the', 'a', 'with', 'and', 'of', 'on', 'db', 'bb', 'dumbbell', 'barbell', 'machine', 'cable'])

// Gym shorthand people type or say, mapped to the library name.
const ALIASES: [RegExp, string][] = [
  [/\b(rdls?|romanian deadlifts?)\b/, 'romanian deadlift'],
  [/\b(ohp|overhead press(es)?)\b/, 'shoulder press'],
  [/\b(chest|cable|pec) fl(y|ies|ys|yes)\b|^fl(y|ies|ys|yes)$/, 'pec deck'],
  [/\b(rear delt|reverse) fl(y|ies|ys|yes)\b/, 'rear delt fly'],
  [/\bpull ?downs?\b/, 'lat pulldown'],
  [/\bskull ?crushers?\b/, 'overhead extension'],
  [/\bsplit squats?\b/, 'bulgarian split squat'],
  [/\bhip abductions?\b/, 'abductor machine'],
]

export function matchExercise(name: string, custom: Exercise[] = [], min = 0.6): Exercise | null {
  let n = norm(name)
  for (const [re, to] of ALIASES) if (re.test(n)) { n = n.replace(re, to); break }
  const all = [...EXERCISES, ...custom]
  const exact = all.find((e) => norm(e.name) === n)
  if (exact) return exact
  const words = n.split(' ').filter((w) => !stop.has(w))
  let best: Exercise | null = null
  let score = 0
  for (const e of all) {
    const ew = norm(e.name).split(' ')
    const hit = words.filter((w) => ew.some((x) => x.startsWith(w.replace(/s$/, '')) || w.startsWith(x.replace(/s$/, '')))).length
    const sc = hit / Math.max(words.length, 1) - Math.abs(ew.length - words.length) * 0.02
    // Equipment words decide between variants of the same move.
    const bonus = ['dumbbell', 'barbell', 'machine', 'cable', 'band'].some((k) => n.includes(k) && norm(e.name).includes(k)) ? 0.1 : 0
    if (sc + bonus > score) { score = sc + bonus; best = e }
  }
  return score >= min ? best : null
}

const numWords: Record<string, string> = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12', fifteen: '15', twenty: '20' }

export interface ParsedLine { raw: string; name: string; sets: number; reps: string; match: Exercise | null }
export interface ParsedDay { name: string; lines: ParsedLine[] }

export function parseRoutine(text: string, custom: Exercise[] = []): ParsedDay[] {
  const t = text.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty)\b/gi, (w) => numWords[w.toLowerCase()])
  const chunks = t
    .split(/\n|;|(?<=\d)\s*,\s*|\.\s+(?=[A-Z])|\bthen\b/i)
    .map((s) => s.trim())
    .filter(Boolean)
  const days: ParsedDay[] = []
  let cur: ParsedDay | null = null
  for (const c of chunks) {
    const dayM = c.match(/^(day\s*\d+|monday|tuesday|wednesday|thursday|friday|saturday|sunday|lower\s*[ab]?|upper\s*[ab]?|push|pull|legs|full body\s*[abc]?)\b[\s:\-–]*(.*)$/i)
    let rest = c
    if (dayM && (c.endsWith(':') || /^day|day$/i.test(dayM[1]) || !/\d/.test(c) || /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i.test(c))) {
      const title = dayM[1].replace(/\b\w/g, (x) => x.toUpperCase())
      let after = dayM[2].replace(/^is\s+/i, '').trim()
      let label = /^day[:.]?$/i.test(after) ? `${title} day` : after && !/\d/.test(after) ? `${title} · ${after.replace(/[:.]$/, '')}` : title
      // "Day 1 Lower: hip thrust 4x10" keeps "Lower" as the day's name.
      const named = /\d/.test(after) && after.match(/^([a-z][a-z &]{1,20}?)\s*[:\-–]\s*(.+)$/i)
      if (named && !/\d/.test(named[1])) { label = `${title} · ${named[1].replace(/\b\w/g, (x) => x.toUpperCase())}`; after = named[2] }
      cur = { name: label, lines: [] }
      days.push(cur)
      rest = /\d/.test(after) ? after : ''
      if (!rest) continue
    }
    const m = rest.match(/^(.*?)[\s,:\-–]*(\d+)\s*(?:x|×|by|sets?\s*(?:of|x|by)?)\s*(\d+(?:\s*(?:-|–|to)\s*\d+)?)/i)
    if (m) {
      const name = m[1].replace(/^(then|and|do|next)\s+/i, '').trim()
      if (!name) continue
      if (!cur) { cur = { name: 'Day 1', lines: [] }; days.push(cur) }
      cur.lines.push({ raw: c, name, sets: +m[2], reps: m[3].replace(/\s*(to|–)\s*/, '-').replace(/\s/g, ''), match: matchExercise(name, custom) })
      continue
    }
    // A line that is just a known exercise name (common when speaking): default to 3 x 10.
    const bare = rest.replace(/^(then|and|do|next|i do)\s+/i, '').replace(/[.,]$/, '').trim()
    if (bare && bare.split(/\s+/).length <= 5) {
      const ex = matchExercise(bare, custom, 0.99)
      if (ex) {
        if (!cur) { cur = { name: 'Day 1', lines: [] }; days.push(cur) }
        cur.lines.push({ raw: c, name: bare, sets: 3, reps: '10', match: ex })
      }
    }
  }
  return days.filter((d) => d.lines.length)
}

// When someone describes their routine in words without naming exercises
// ("I train 3 times a week, upper body, lower body, full body"), pick out the day types.
const kinds: [RegExp, string, keyof typeof T][] = [
  [/upper/i, 'Upper body', 'upperA'],
  [/lower/i, 'Lower body', 'lowerA'],
  [/full\s*body/i, 'Full body', 'fullA'],
  [/push/i, 'Push', 'push'],
  [/pull/i, 'Pull', 'pull'],
  [/\blegs?\b|leg day/i, 'Legs', 'legs'],
  [/glute/i, 'Glutes', 'glutesShoulders'],
]

export function describeRoutine(text: string): { days: number | null; kinds: string[] } {
  const t = text.replace(/\b(one|two|three|four|five|six|seven)\b/gi, (w) => numWords[w.toLowerCase()])
  const d = t.match(/(\d)\s*(?:times|days|x)\s*(?:a|per|in a)?\s*week/i)
  const found = kinds.filter(([re]) => re.test(t)).map(([, label]) => label)
  return { days: d ? Math.min(6, Math.max(1, +d[1])) : null, kinds: found }
}

export function planFromDescription(text: string, p: Profile, custom: Exercise[] = []): Plan {
  const { days, kinds: found } = describeRoutine(text)
  const r = reps[p.goal]
  const split: [string, Slot[]][] = kinds.filter(([, label]) => found.includes(label)).map(([, label, key]) => [label, T[key]])
  if (!split.length) return buildPlan({ ...p, days: days ?? 3 }, custom)
  const used = new Map<Pattern, number>()
  const splits: Split[] = split.map(([name, slots]) => {
    const items: PlanExercise[] = []
    const ids = new Set<string>()
    slots.forEach((s) => {
      const list = candidates(s.p, p, custom).filter((e) => !ids.has(e.id))
      if (!list.length) return
      const n = used.get(s.p) ?? 0
      used.set(s.p, n + 1)
      const ex = list[n % list.length]
      ids.add(ex.id)
      items.push({ exId: ex.id, sets: s.main ? 4 : 3, reps: s.main ? r.main : r.acc })
    })
    return { id: uid(), name, subtitle: 'From your description', items }
  })
  return { name: 'My routine', splits, source: 'imported' }
}

export function slug(s: string) {
  return 'custom-' + norm(s).replace(/ /g, '-')
}
