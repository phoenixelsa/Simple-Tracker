import { useEffect, useMemo, useState } from 'react'
import { byId, EXERCISES, tutorialUrl, type Exercise } from '../data/exercises'
import { Empty, Icon, Seg, Sheet, Toggle } from '../components/ui'
import { candidates } from '../lib/plan'
import { bestEver, bestSet, e1rm, fmtDate, fmtKg, fmtSet, lastTime, target, volume } from '../lib/stats'
import { getState, setState, uid, useStore, type Session, type Split } from '../lib/store'
import { Figure } from './Library'

export function nextSplit(splits: Split[], sessions: Session[]) {
  const last = [...sessions].filter((s) => s.end).sort((a, b) => b.start - a.start)[0]
  if (!last) return splits[0]
  const i = splits.findIndex((s) => s.id === last.splitId)
  return splits[(i + 1) % splits.length] ?? splits[0]
}

export function startSession(split: Split) {
  const s: Session = {
    id: uid(), splitId: split.id, splitName: split.name, start: Date.now(),
    entries: split.items.map((it) => ({ exId: it.exId, sets: Array.from({ length: it.sets }, () => ({ kg: null, reps: null, done: false })) })),
  }
  setState((st) => ({ ...st, draft: s }))
}

export function Log({ go }: { go: (h: string) => void }) {
  const draft = useStore((s) => s.draft)
  const plan = useStore((s) => s.plan)
  const sessions = useStore((s) => s.sessions)
  const [summary, setSummary] = useState<Session | null>(null)
  if (summary) return <Summary s={summary} close={() => { setSummary(null); go('#home') }} />
  if (draft) return <Active go={go} onFinish={setSummary} />
  if (!plan) return (
    <div className="screen">
      <header className="top"><h1 className="display">Log</h1></header>
      <Empty title="No plan yet" body="Build a plan or add your own routine, then pick a day to log." action={<button className="btn" onClick={() => go('#setup')}>Get a plan</button>} />
    </div>
  )
  const next = nextSplit(plan.splits, sessions)
  return (
    <div className="screen">
      <header className="top">
        <div className="top-row"><span /><button className="text-btn" onClick={() => go('#library')}><Icon name="search" size={16} />Library</button></div>
        <div className="meta">{plan.name}</div>
        <h1 className="display">Pick a day</h1>
      </header>
      {plan.splits.map((s) => {
        const last = [...sessions].filter((x) => x.splitId === s.id && x.end).sort((a, b) => b.start - a.start)[0]
        return (
          <button key={s.id} className={'split' + (s.id === next.id ? ' next' : '')} onClick={() => startSession(s)}>
            <div>
              <strong className="h3">{s.name}</strong>
              <span className="muted sm">{s.subtitle} · {s.items.length} exercises</span>
              <span className="dim sm">{last ? `Last done ${fmtDate(last.start, { weekday: 'short', day: 'numeric', month: 'short' })}` : 'Not done yet'}</span>
            </div>
            {s.id === next.id ? <span className="tag">Next</span> : <Icon name="chev" className="dim" />}
          </button>
        )
      })}
      <p className="dim sm">Your next day is picked from what you did last. Tap any day to do it instead.</p>
    </div>
  )
}

function Active({ go, onFinish }: { go: (h: string) => void; onFinish: (s: Session) => void }) {
  const d = useStore((s) => s.draft)!
  const sessions = useStore((s) => s.sessions)
  const custom = useStore((s) => s.custom)
  const prefs = useStore((s) => s.prefs)
  const plan = useStore((s) => s.plan)
  const [now, setNow] = useState(Date.now())
  const [rest, setRest] = useState<number | null>(null)
  const [swap, setSwap] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [confirmQuit, setConfirmQuit] = useState(false)
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => {
    if (rest == null) return
    if (rest <= now) { setRest(null); navigator.vibrate?.(300) }
  }, [now, rest])

  const split = plan?.splits.find((s) => s.id === d.splitId)
  const upd = (fn: (s: Session) => Session) => setState((st) => ({ ...st, draft: st.draft ? fn(st.draft) : null }))
  const mins = Math.floor((now - d.start) / 60000), secs = Math.floor((now - d.start) / 1000) % 60

  const lastSplit = useMemo(() => [...sessions].filter((s) => s.end && s.splitId === d.splitId).sort((a, b) => b.start - a.start)[0], [sessions, d.splitId])
  const volNow = d.entries.reduce((a, e) => a + volume(e.sets), 0)
  const volLastSoFar = lastSplit ? d.entries.reduce((a, e) => {
    const done = e.sets.filter((s) => s.done).length
    const le = lastSplit.entries.find((x) => x.exId === e.exId)
    return a + (le ? volume(le.sets.filter((s) => s.done).slice(0, done)) : 0)
  }, 0) : 0
  const prs = d.entries.filter((e) => { const b = bestSet(e.sets); const prev = bestEver(sessions, e.exId); return b && prev > 0 && e1rm(b.kg!, b.reps!) > prev + 0.01 }).length

  const finish = () => {
    const done = { ...d, end: Date.now(), entries: d.entries.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) })).filter((e) => e.sets.length) }
    setState((st) => ({ ...st, draft: null, sessions: done.entries.length ? [...st.sessions, done] : st.sessions }))
    onFinish(done)
  }

  return (
    <div className="screen log">
      <header className="top">
        <div className="top-row">
          <button className="text-btn" onClick={() => setConfirmQuit(true)}>Cancel</button>
          <button className="btn sm" onClick={finish}>Finish</button>
        </div>
        <div className="meta">Logging · {mins}:{String(secs).padStart(2, '0')}</div>
        <h1 className="display">{d.splitName}</h1>
      </header>
      <div className="stats3">
        <div><b className="num">{lastSplit ? fmtDate(lastSplit.start) : '—'}</b><span>Last time</span></div>
        <div><b className={'num' + (lastSplit && volNow > volLastSoFar ? ' acc' : '')}>{lastSplit && volLastSoFar ? `${volNow >= volLastSoFar ? '+' : ''}${Math.round(((volNow - volLastSoFar) / volLastSoFar) * 100)}%` : `${Math.round(volNow)} kg`}</b><span>{lastSplit && volLastSoFar ? 'Volume vs last' : 'Volume'}</span></div>
        <div><b className={'num' + (prs ? ' gold' : '')}>{prs}</b><span>New bests</span></div>
      </div>
      <div className="row gap8">
        <Toggle label="Tutorial" on={prefs.tutorial} onChange={(v) => setState((s) => ({ ...s, prefs: { ...s.prefs, tutorial: v } }))} />
        <Toggle label="Muscle map" on={prefs.muscles} onChange={(v) => setState((s) => ({ ...s, prefs: { ...s.prefs, muscles: v } }))} />
      </div>
      {d.entries.map((e, ei) => {
        const ex = byId(e.exId, custom)
        const range = split?.items.find((i) => i.exId === e.exId)?.reps ?? '8-12'
        const last = lastTime(sessions, e.exId, d.splitId)
        const best = bestEver(sessions, e.exId)
        const active = e.sets.findIndex((s) => !s.done)
        return (
          <section key={ei} className={'ex' + (active >= 0 && d.entries.findIndex((x) => x.sets.some((s) => !s.done)) === ei ? ' current' : '')}>
            <div className="row between">
              <button className="ex-name" onClick={() => go(`#ex/${e.exId}`)}>
                <strong className="h3">{ex?.name ?? e.exId}</strong>
                <span className="muted sm">{ex ? [...ex.primary, ...ex.secondary].slice(0, 3).join(' · ') : ''} · {range} reps</span>
              </button>
              <button className="icon-btn" aria-label="Swap exercise" onClick={() => setSwap(ei)}><Icon name="swap" size={18} /></button>
            </div>
            {prefs.muscles && ex && <Figure ex={ex} small />}
            {prefs.tutorial && ex && <a className="outline sm watch" href={tutorialUrl(ex)} target="_blank" rel="noreferrer"><Icon name="play" size={14} />Watch how to do it</a>}
            <div className="set head"><span>Set</span><span>Last time</span><span>kg</span><span>Reps</span><span /></div>
            {e.sets.map((s, si) => {
              const ls = last?.sets[si] ?? last?.sets[last.sets.length - 1]
              const tg = target(last?.sets[si], range)
              const isPr = s.done && s.kg && s.reps && best > 0 && e1rm(s.kg, s.reps) > best + 0.01 && e.sets.slice(0, si).every((x) => !(x.kg && x.reps && e1rm(x.kg, x.reps) >= e1rm(s.kg!, s.reps!)))
              const setV = (patch: Partial<typeof s>) => upd((dd) => ({ ...dd, entries: dd.entries.map((x, i) => i !== ei ? x : { ...x, sets: x.sets.map((y, j) => j !== si ? y : { ...y, ...patch }) }) }))
              return (
                <div key={si} className={'set' + (si === active ? ' on' : '') + (s.done ? ' done' : '')}>
                  <span className="num dim">{si + 1}</span>
                  <span className="sm muted num">{ls ? `${ls.kg ? fmtKg(ls.kg) : 'BW'} × ${ls.reps}` : '—'}</span>
                  <input inputMode="decimal" aria-label={`Set ${si + 1} kg`} value={s.kg ?? ''} placeholder={tg ? (tg.kg ? fmtKg(tg.kg) : 'BW') : ls ? (ls.kg ? fmtKg(ls.kg) : 'BW') : 'kg'} onChange={(ev) => setV({ kg: ev.target.value === '' ? null : parseFloat(ev.target.value.replace(',', '.')) })} />
                  <input inputMode="numeric" aria-label={`Set ${si + 1} reps`} value={s.reps ?? ''} placeholder={tg ? String(tg.reps) : 'reps'} onChange={(ev) => setV({ reps: ev.target.value === '' ? null : parseInt(ev.target.value, 10) })} />
                  <button className={'tick' + (isPr ? ' pr' : '')} aria-label={s.done ? 'Undo set' : 'Complete set'} onClick={() => {
                    if (s.done) { setV({ done: false }); return }
                    // No weight typed and nothing to suggest means bodyweight (plank, push-up): log it as 0 kg.
                    const reps = s.reps ?? tg?.reps ?? ls?.reps ?? null
                    if (reps == null) return
                    const kg = s.kg ?? tg?.kg ?? ls?.kg ?? 0
                    setV({ kg, reps, done: true })
                    setRest(Date.now() + getState().prefs.rest * 1000)
                  }}><Icon name={isPr ? 'star' : 'check'} size={16} /></button>
                </div>
              )
            })}
            {active >= 0 && last && target(last.sets[active], range) && (() => { const t = target(last.sets[active], range)!; return <p className="hint">To beat last time: {t.kg ? `${fmtKg(t.kg)} kg` : 'bodyweight'} × {t.reps}</p> })()}
            <div className="row gap8">
              <button className="text-btn sm" onClick={() => upd((dd) => ({ ...dd, entries: dd.entries.map((x, i) => i !== ei ? x : { ...x, sets: [...x.sets, { kg: null, reps: null, done: false }] }) }))}><Icon name="plus" size={14} />Add set</button>
              {e.sets.length > 1 && <button className="text-btn sm dim" onClick={() => upd((dd) => ({ ...dd, entries: dd.entries.map((x, i) => i !== ei ? x : { ...x, sets: x.sets.slice(0, -1) }) }))}><Icon name="minus" size={14} />Remove set</button>}
            </div>
          </section>
        )
      })}
      <button className="outline" onClick={() => setAdding(true)}><Icon name="plus" size={16} />Add an exercise</button>
      {rest != null && (
        <div className="rest" role="timer">
          <Icon name="timer" size={18} /><b className="num">{Math.max(0, Math.ceil((rest - now) / 1000))}s</b><span>Rest</span>
          <button className="text-btn sm" onClick={() => setRest(rest + 30000)}>+30s</button>
          <button className="text-btn sm" onClick={() => setRest(null)}>Skip</button>
        </div>
      )}
      <SwapSheet open={swap != null} close={() => setSwap(null)} current={swap != null ? d.entries[swap]?.exId : undefined} pick={(id, keep) => {
        const old = d.entries[swap!].exId
        upd((dd) => ({ ...dd, entries: dd.entries.map((x, i) => (i === swap ? { ...x, exId: id } : x)) }))
        if (keep) setState((st) => st.plan ? ({ ...st, plan: { ...st.plan, splits: st.plan.splits.map((sp) => sp.id !== d.splitId ? sp : { ...sp, items: sp.items.map((it) => it.exId === old ? { ...it, exId: id } : it) }) } }) : st)
        setSwap(null)
      }} />
      <PickSheet open={adding} close={() => setAdding(false)} pick={(id) => { upd((dd) => ({ ...dd, entries: [...dd.entries, { exId: id, sets: [0, 1, 2].map(() => ({ kg: null, reps: null, done: false })) }] })); setAdding(false) }} />
      <Sheet open={confirmQuit} onClose={() => setConfirmQuit(false)} title="Cancel this workout?">
        <p className="muted">Sets you've ticked won't be saved.</p>
        <div className="row gap8 mt16">
          <button className="btn ghost" onClick={() => setConfirmQuit(false)}>Keep logging</button>
          <button className="btn danger" onClick={() => { setState((s) => ({ ...s, draft: null })); setConfirmQuit(false) }}>Cancel workout</button>
        </div>
      </Sheet>
    </div>
  )
}

function SwapSheet({ open, close, current, pick }: { open: boolean; close: () => void; current?: string; pick: (id: string, keep: boolean) => void }) {
  const [keep, setKeep] = useState<'today' | 'plan'>('today')
  const [q, setQ] = useState('')
  const st = getState()
  const ex = current ? byId(current, st.custom) : undefined
  const similar = ex && st.profile ? candidates(ex.pattern, st.profile, st.custom).filter((e) => e.id !== ex.id) : []
  const all: Exercise[] = q.trim() ? [...EXERCISES, ...st.custom].filter((e) => e.id !== ex?.id && e.name.toLowerCase().includes(q.toLowerCase())) : []
  const choose = (id: string) => { pick(id, keep === 'plan'); setQ(''); setKeep('today') }
  const row = (e: Exercise) => <button key={e.id} className="list-row" onClick={() => choose(e.id)}><span>{e.name}</span><span className="muted sm">{e.primary.join(' · ')}</span></button>
  return (
    <Sheet open={open} onClose={close} title="Swap exercise">
      <Seg value={keep} onChange={setKeep} options={[{ key: 'today', label: 'Just today' }, { key: 'plan', label: 'Change my plan' }]} />
      <p className="muted sm mt8">{keep === 'today' ? "Machine taken? Log something else today. Your plan stays the same." : 'From now on, this day will use the new exercise.'}</p>
      <label className="search mt8"><Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search any exercise" aria-label="Search any exercise" /></label>
      <div className="sheet-list">
        {q.trim()
          ? (all.length ? all.map(row) : <p className="muted">No match. Try another name.</p>)
          : <>
            {similar.length > 0 && <div className="eyebrow dim mt8">Works the same muscles</div>}
            {similar.length ? similar.map(row) : <p className="muted">No close matches with your equipment. Search above for any exercise.</p>}
          </>}
      </div>
    </Sheet>
  )
}

function PickSheet({ open, close, pick }: { open: boolean; close: () => void; pick: (id: string) => void }) {
  const [q, setQ] = useState('')
  const custom = useStore((s) => s.custom)
  const list: Exercise[] = [...EXERCISES, ...custom].filter((e) => e.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <Sheet open={open} onClose={close} title="Add an exercise">
      <label className="search"><Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search exercises" /></label>
      <div className="sheet-list">{list.map((e) => <button key={e.id} className="list-row" onClick={() => pick(e.id)}><span>{e.name}</span><span className="muted sm">{e.primary.join(' · ')}</span></button>)}</div>
    </Sheet>
  )
}

function Summary({ s, close }: { s: Session; close: () => void }) {
  const sessions = useStore((x) => x.sessions)
  const custom = useStore((x) => x.custom)
  const prev = [...sessions].filter((x) => x.end && x.splitId === s.splitId && x.id !== s.id).sort((a, b) => b.start - a.start)[0]
  const vol = s.entries.reduce((a, e) => a + volume(e.sets), 0)
  const pvol = prev ? prev.entries.reduce((a, e) => a + volume(e.sets), 0) : 0
  const prs = s.entries.filter((e) => { const b = bestSet(e.sets); const p = bestEver(sessions, e.exId, s.start); return b && p > 0 && e1rm(b.kg!, b.reps!) > p + 0.01 })
  return (
    <div className="screen">
      <header className="top"><div className="meta">Workout done · {Math.round(((s.end ?? Date.now()) - s.start) / 60000)} min</div><h1 className="display xl">Nice work</h1></header>
      <div className="stats3">
        <div><b className="num">{s.entries.reduce((a, e) => a + e.sets.length, 0)}</b><span>Sets</span></div>
        <div><b className={'num' + (pvol && vol > pvol ? ' acc' : '')}>{pvol ? `${vol >= pvol ? '+' : ''}${Math.round(((vol - pvol) / pvol) * 100)}%` : `${Math.round(vol)}`}</b><span>{pvol ? 'Volume vs last' : 'kg lifted'}</span></div>
        <div><b className={'num' + (prs.length ? ' gold' : '')}>{prs.length}</b><span>New bests</span></div>
      </div>
      {prs.length > 0 && <div className="card">{prs.map((e) => { const b = bestSet(e.sets)!; return <div key={e.exId} className="row between line"><span><Icon name="star" size={14} className="gold" /> {byId(e.exId, custom)?.name}</span><span className="num">{fmtSet(b.kg, b.reps)}</span></div> })}</div>}
      <div className="cta"><button className="btn" onClick={close}>Done</button></div>
    </div>
  )
}
