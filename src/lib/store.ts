import { useSyncExternalStore } from 'react'
import type { Avoid, Exercise } from '../data/exercises'

export type Goal = 'lose' | 'tone' | 'muscle' | 'strength' | 'fit' | 'hourglass'
export type Focus = 'Glutes' | 'Shoulders' | 'Back' | 'Arms' | 'Legs' | 'Tummy & core' | 'Chest'

export interface Profile {
  name: string
  goal: Goal
  focus: Focus[]
  days: number
  gym: 'home' | 'basic' | 'big'
  equipment: string[]
  avoid: Avoid[]
}

export interface PlanExercise { exId: string; sets: number; reps: string }
export interface Split { id: string; name: string; subtitle: string; items: PlanExercise[] }
export interface Plan { name: string; splits: Split[]; source: 'built' | 'imported' }

export interface SetLog { kg: number | null; reps: number | null; done: boolean }
export interface EntryLog { exId: string; sets: SetLog[] }
export interface Session {
  id: string
  splitId: string
  splitName: string
  start: number
  end?: number
  entries: EntryLog[]
}

export interface CheckIn {
  id: string
  date: string // YYYY-MM-DD
  m: Partial<Record<Measure, number>>
  photos: Partial<Record<'front' | 'side' | 'back', string>>
}
export type Measure = 'weight' | 'waist' | 'hips' | 'glutes' | 'chest' | 'shoulders' | 'arm' | 'thigh'
export const MEASURES: { key: Measure; label: string; unit: string; goodDown?: boolean }[] = [
  { key: 'weight', label: 'Weight', unit: 'kg', goodDown: true },
  { key: 'waist', label: 'Waist', unit: 'cm', goodDown: true },
  { key: 'hips', label: 'Hips', unit: 'cm' },
  { key: 'glutes', label: 'Glutes (widest)', unit: 'cm' },
  { key: 'shoulders', label: 'Shoulders', unit: 'cm' },
  { key: 'chest', label: 'Chest', unit: 'cm' },
  { key: 'arm', label: 'Arm', unit: 'cm' },
  { key: 'thigh', label: 'Thigh', unit: 'cm' },
]

export interface Weigh { date: string; kg: number }

export interface State {
  v: 1
  profile: Profile | null
  plan: Plan | null
  custom: Exercise[]
  sessions: Session[]
  draft: Session | null
  checkins: CheckIn[]
  weighs: Weigh[]
  prefs: { tutorial: boolean; muscles: boolean; analyticsTab: 'body' | 'strength' | null; rest: number }
}

const KEY = 'simple-tracker-v1'
const empty: State = {
  v: 1, profile: null, plan: null, custom: [], sessions: [], draft: null, checkins: [], weighs: [],
  prefs: { tutorial: false, muscles: false, analyticsTab: null, rest: 90 },
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...empty, ...JSON.parse(raw), prefs: { ...empty.prefs, ...JSON.parse(raw).prefs } }
  } catch { /* storage unavailable or corrupt: start fresh */ }
  return empty
}

let state: State = load()
const subs = new Set<() => void>()

export function getState() { return state }

export function setState(fn: (s: State) => State) {
  state = fn(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch (e) {
    console.warn('Could not save', e)
    alertStorageFull()
  }
  subs.forEach((f) => f())
}

let warned = false
function alertStorageFull() {
  if (warned) return
  warned = true
  window.dispatchEvent(new CustomEvent('storage-full'))
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => { subs.add(cb); return () => subs.delete(cb) },
    () => sel(state),
  )
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function exportJson() {
  return JSON.stringify(state, null, 2)
}

export function importJson(text: string) {
  const parsed = JSON.parse(text)
  if (parsed?.v !== 1) throw new Error('Not a Simple Tracker backup')
  setState(() => ({ ...empty, ...parsed }))
}

export function resetAll() {
  setState(() => empty)
}
