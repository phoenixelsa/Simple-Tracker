import { useMemo, useState } from 'react'
import { byId, type Muscle } from '../data/exercises'
import { Bars, Empty, Icon, LineChart, Seg } from '../components/ui'
import { bestSet, e1rm, fmtDate, fmtKg, fmtSet, measureSeries, perWeek, trend, weekStart } from '../lib/stats'
import { MEASURES, setState, today, useStore, type Goal, type Measure } from '../lib/store'

const strengthGoals: Goal[] = ['muscle', 'strength']

export function Analytics({ go }: { go: (h: string) => void }) {
  const prefs = useStore((s) => s.prefs)
  const profile = useStore((s) => s.profile)
  const tab = prefs.analyticsTab ?? (profile && strengthGoals.includes(profile.goal) ? 'strength' : 'body')
  const setTab = (t: 'body' | 'strength') => setState((s) => ({ ...s, prefs: { ...s.prefs, analyticsTab: t } }))
  return (
    <div className="screen">
      <header className="top"><h1 className="display">Analytics</h1></header>
      <Seg value={tab} onChange={setTab} options={[{ key: 'body', label: 'Body' }, { key: 'strength', label: 'Strength' }]} />
      {tab === 'body' ? <Body go={go} /> : <Strength />}
    </div>
  )
}

function Body({ go }: { go: (h: string) => void }) {
  const weighs = useStore((s) => s.weighs)
  const checkins = useStore((s) => s.checkins)
  const [m, setM] = useState<Measure>('waist')
  const [kg, setKg] = useState('')
  const allWeighs = useMemo(() => {
    const map = new Map(weighs.map((w) => [w.date, w.kg]))
    for (const c of checkins) if (c.m.weight != null && !map.has(c.date)) map.set(c.date, c.m.weight)
    return [...map].map(([date, v]) => ({ date, kg: v }))
  }, [weighs, checkins])
  const tr = trend(allWeighs).slice(-60)
  const rate = perWeek(tr)
  const ser = measureSeries(checkins, m)
  const waist = measureSeries(checkins, 'waist'), hips = measureSeries(checkins, 'hips')
  const whr = (i: number) => (waist.length && hips.length ? waist.at(i)!.v / hips.at(i)!.v : null)
  const meta = MEASURES.find((x) => x.key === m)!
  const change = ser.length > 1 ? ser[ser.length - 1].v - ser[0].v : null
  const good = change == null ? null : meta.goodDown ? change < 0 : change > 0
  const logWeigh = () => {
    const v = parseFloat(kg.replace(',', '.'))
    if (!(v > 20 && v < 300)) return
    setState((s) => ({ ...s, weighs: [...s.weighs.filter((w) => w.date !== today()), { date: today(), kg: v }] }))
    setKg('')
  }
  return <>
    <div className="card">
      <div className="row between">
        <div><h2 className="h3">Weight trend</h2><p className="dim sm">Dots are daily weigh-ins. The line is your real trend.</p></div>
        {tr.length > 0 && <div className="right"><b className="num big">{fmtKg(tr[tr.length - 1].trend)} kg</b>{rate != null && <span className={'sm num ' + (rate <= 0 ? 'acc' : 'muted')}>{rate <= 0 ? '▼' : '▲'} {fmtKg(Math.abs(rate))} kg / week</span>}</div>}
      </div>
      <LineChart series={[{ values: tr.map((t) => t.kg), dotsOnly: true, color: 'var(--mu)', faint: true }, { values: tr.map((t) => t.trend) }]} height={130} fmt={(n) => fmtKg(n)} />
      <form className="row gap8" onSubmit={(e) => { e.preventDefault(); logWeigh() }}>
        <input className="grow" inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)} placeholder="Today's weight (kg)" aria-label="Today's weight in kg" />
        <button className="btn sm" type="submit">Log</button>
      </form>
    </div>
    <div className="card">
      <div className="scroll-row">{MEASURES.filter((x) => x.key !== 'weight').map((x) => <button key={x.key} className={'chip' + (m === x.key ? ' on' : '')} onClick={() => setM(x.key)}>{x.label}</button>)}</div>
      <div className="row between"><h2 className="h3">{meta.label}</h2>{change != null && <span className={'num ' + (good ? 'acc' : 'muted')}>{fmtKg(ser[0].v)} → {fmtKg(ser[ser.length - 1].v)} {meta.unit} {change < 0 ? '▼' : '▲'} {fmtKg(Math.abs(change))}</span>}</div>
      {ser.length ? <LineChart series={[{ values: ser.map((x) => x.v) }]} dots height={110} fmt={(n) => fmtKg(n)} /> : <Empty title="No measurements yet" body="Add them in Check-in." action={<button className="btn sm" onClick={() => go('#checkin')}>Go to Check-in</button>} />}
    </div>
    {whr(-1) != null && (
      <div className="tiles">
        <div className="tile"><span>Waist-to-hip</span><b className="num">{whr(-1)!.toFixed(2)}</b>{waist.length > 1 && hips.length > 1 && <em className={whr(-1)! < whr(0)! ? 'acc' : 'muted'}>was {whr(0)!.toFixed(2)}</em>}</div>
        <div className="tile"><span>Check-ins</span><b className="num">{checkins.length}</b><em className="muted">since {fmtDate(checkins.map((c) => c.date).sort()[0])}</em></div>
      </div>
    )}
  </>
}

function Strength() {
  const sessions = useStore((s) => s.sessions)
  const custom = useStore((s) => s.custom)
  const done = sessions.filter((s) => s.end).sort((a, b) => a.start - b.start)
  const ids = [...new Set(done.flatMap((s) => s.entries.map((e) => e.exId)))]
  const counts = ids.map((id) => [id, done.filter((s) => s.entries.some((e) => e.exId === id)).length] as const).sort((a, b) => b[1] - a[1])
  const [ex, setEx] = useState<string | null>(null)
  const cur = ex ?? counts[0]?.[0]
  if (!done.length) return <Empty title="No workouts yet" body="Finish your first workout and your progress shows up here." />
  const hist = done.map((s) => ({ s, b: bestSet(s.entries.find((e) => e.exId === cur)?.sets ?? []) })).filter((x) => x.b)
  const first = hist[0]?.b, lastB = hist[hist.length - 1]?.b
  const wk = weekStart(Date.now())
  const weeks = Array.from({ length: 8 }, (_, i) => wk - (7 - i) * 7 * 864e5)
  const perWk = weeks.map((w) => done.filter((s) => weekStart(s.start) === w).length)
  const setsBy = new Map<Muscle, number>()
  for (const s of done.filter((x) => x.start >= wk)) for (const e of s.entries) { const x = byId(e.exId, custom); if (x?.primary[0]) setsBy.set(x.primary[0], (setsBy.get(x.primary[0]) ?? 0) + e.sets.length) }
  const top = [...setsBy].sort((a, b) => b[1] - a[1])
  const max = Math.max(1, ...top.map((t) => t[1]))
  const prs: { id: string; kg: number; reps: number; date: number }[] = []
  for (const id of ids) {
    let best = 0, rec: (typeof prs)[number] | null = null
    for (const s of done) { const b = bestSet(s.entries.find((e) => e.exId === id)?.sets ?? []); if (b && e1rm(b.kg!, b.reps!) > best) { best = e1rm(b.kg!, b.reps!); rec = { id, kg: b.kg!, reps: b.reps!, date: s.start } } }
    if (rec) prs.push(rec)
  }
  prs.sort((a, b) => b.date - a.date)
  return <>
    <div className="card">
      <label className="select"><span className="sr">Exercise</span>
        <select value={cur} onChange={(e) => setEx(e.target.value)}>{counts.map(([id]) => <option key={id} value={id}>{byId(id, custom)?.name ?? id}</option>)}</select>
        <Icon name="chev" size={14} />
      </label>
      <div className="row between"><h2 className="h3">Heaviest set each session</h2>{first && lastB && <span className={'num ' + (lastB.kg! > first.kg! ? 'acc' : 'muted')}>{lastB.kg! >= first.kg! ? '+' : ''}{fmtKg(lastB.kg! - first.kg!)} kg</span>}</div>
      <LineChart series={[{ values: hist.map((x) => x.b!.kg!) }]} dots height={120} fmt={(n) => fmtKg(n)} />
    </div>
    <div className="card"><div className="row between"><h2 className="h3">Workouts per week</h2><span className="num muted">last 8 weeks</span></div><Bars values={perWk} labels={weeks.map((w) => fmtDate(w, { day: 'numeric' }))} /></div>
    {top.length > 0 && <div className="card"><h2 className="h3">Sets per muscle · this week</h2>{top.map(([m, n]) => <div key={m} className="hbar"><span>{m}</span><div><i style={{ width: `${(n / max) * 100}%` }} /></div><b className="num">{n}</b></div>)}</div>}
    {prs.length > 0 && <div className="card"><h2 className="h3">Personal bests</h2>{prs.slice(0, 6).map((p) => <div key={p.id} className="row between line"><span className="sm">{byId(p.id, custom)?.name}</span><span className="num gold">{fmtSet(p.kg, p.reps, false)} <em className="dim">{fmtDate(p.date)}</em></span></div>)}</div>}
  </>
}
