import { useState } from 'react'
import { byId, EXERCISES, hasEquip, tutorialUrl, type Exercise, type Muscle } from '../data/exercises'
import { Choice, Empty, Icon, LineChart, Top } from '../components/ui'
import { bestSet, e1rm, fmtDate, fmtKg } from '../lib/stats'
import { useStore } from '../lib/store'

const GROUPS: { label: string; muscles: Muscle[] }[] = [
  { label: 'Glutes', muscles: ['Glutes', 'Glute medius'] },
  { label: 'Legs', muscles: ['Quads', 'Hamstrings', 'Calves', 'Adductors'] },
  { label: 'Back', muscles: ['Back', 'Lats', 'Lower back'] },
  { label: 'Shoulders', muscles: ['Side delts', 'Front delts', 'Rear delts'] },
  { label: 'Chest', muscles: ['Chest'] },
  { label: 'Arms', muscles: ['Biceps', 'Triceps'] },
  { label: 'Core', muscles: ['Core'] },
]

/** Anatomy figure for an exercise. Real renders go in public/figures/<id>.jpg; until then a placeholder shows. */
export function Figure({ ex, small }: { ex: Exercise; small?: boolean }) {
  const [ok, setOk] = useState(true)
  return (
    <div className={'figure' + (small ? ' small' : '')}>
      {ok ? <img src={`${import.meta.env.BASE_URL}figures/${ex.id}.jpg`} alt={`Muscles worked in ${ex.name}`} onError={() => setOk(false)} /> : (
        <div className="figure-ph">
          <span className="eyebrow">Muscles worked</span>
          <strong className="display">{ex.primary.join(' + ') || 'Full body'}</strong>
          {ex.secondary.length > 0 && <span className="muted sm">Also: {ex.secondary.join(', ')}</span>}
        </div>
      )}
    </div>
  )
}

export function Library({ go }: { go: (h: string) => void }) {
  const [q, setQ] = useState('')
  const [g, setG] = useState<string>('All')
  const [mine, setMine] = useState(true)
  const custom = useStore((s) => s.custom)
  const profile = useStore((s) => s.profile)
  const plan = useStore((s) => s.plan)
  const inPlan = new Set(plan?.splits.flatMap((s) => s.items.map((i) => i.exId)) ?? [])
  const group = GROUPS.find((x) => x.label === g)
  const list = [...EXERCISES, ...custom].filter((e) =>
    e.name.toLowerCase().includes(q.toLowerCase()) &&
    (!group || e.primary.some((m) => group.muscles.includes(m))) &&
    (!mine || !profile || e.custom || hasEquip(e, [...profile.equipment, 'Bodyweight'])),
  )
  return (
    <div className="screen">
      <Top title="Exercise library" sub={`${EXERCISES.length + custom.length} exercises`} back={() => history.back()} />
      <label className="search"><Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exercises" aria-label="Search exercises" /></label>
      <div className="scroll-row">{['All', ...GROUPS.map((x) => x.label)].map((x) => <Choice small key={x} label={x} on={g === x} onClick={() => setG(x)} />)}</div>
      {profile && <label className="check"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} />Only what my gym has</label>}
      {list.length === 0 && <Empty title="Nothing found" body="Try another word or muscle group." />}
      <div className="list">
        {list.map((e) => (
          <button key={e.id} className="list-row" onClick={() => go(`#ex/${e.id}`)}>
            <span><strong>{e.name}</strong><span className="muted sm">{e.primary.join(' · ')}{e.custom ? ' · yours' : ''}</span></span>
            {inPlan.has(e.id) ? <span className="tag">In plan</span> : <Icon name="chev" size={16} className="dim" />}
          </button>
        ))}
      </div>
    </div>
  )
}

export function ExerciseDetail({ id }: { id: string }) {
  const custom = useStore((s) => s.custom)
  const sessions = useStore((s) => s.sessions)
  const ex = byId(id, custom)
  if (!ex) return <div className="screen"><Top title="Not found" back={() => history.back()} /></div>
  const hist = sessions.filter((s) => s.end).sort((a, b) => a.start - b.start)
    .map((s) => ({ s, b: bestSet(s.entries.find((e) => e.exId === id)?.sets ?? []) })).filter((x) => x.b)
  const best = hist.reduce<null | { kg: number; reps: number; e: number }>((a, x) => { const e = e1rm(x.b!.kg!, x.b!.reps!); return !a || e > a.e ? { kg: x.b!.kg!, reps: x.b!.reps!, e } : a }, null)
  return (
    <div className="screen">
      <Top title={ex.name} back={() => history.back()} />
      <Figure ex={ex} />
      <div className="wrap">{ex.primary.map((m) => <span key={m} className="tag solid">{m}</span>)}{ex.secondary.map((m) => <span key={m} className="tag">{m}</span>)}</div>
      {ex.cues.length > 0 && <div className="card"><h2 className="h3">How to do it</h2><ol className="cues">{ex.cues.map((c) => <li key={c}>{c}</li>)}</ol></div>}
      <a className="outline" href={tutorialUrl(ex)} target="_blank" rel="noreferrer"><Icon name="play" size={16} />Watch a tutorial on YouTube</a>
      <div className="card">
        <div className="row between"><h2 className="h3">Your history</h2>{best && <span className="num gold">Best {fmtKg(best.kg)} kg × {best.reps}</span>}</div>
        {hist.length ? <>
          <LineChart series={[{ values: hist.map((x) => x.b!.kg!) }]} dots fmt={(n) => fmtKg(n)} />
          {hist.slice(-5).reverse().map((x) => <div key={x.s.id} className="row between line"><span className="muted sm">{fmtDate(x.s.start)}</span><span className="num">{fmtKg(x.b!.kg!)} kg × {x.b!.reps}</span></div>)}
        </> : <p className="muted sm">Log this exercise to see your progress here.</p>}
      </div>
    </div>
  )
}
