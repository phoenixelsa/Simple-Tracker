import { InstallCard } from '../components/InstallCard'
import { byId } from '../data/exercises'
import { Empty, Icon } from '../components/ui'
import { bestSet, e1rm, fmtDate, fmtKg, lastTime, weekStart } from '../lib/stats'
import { useStore } from '../lib/store'
import { nextSplit, startSession } from './Log'

export function Home({ go }: { go: (h: string) => void }) {
  const profile = useStore((s) => s.profile)
  const plan = useStore((s) => s.plan)
  const sessions = useStore((s) => s.sessions)
  const draft = useStore((s) => s.draft)
  const custom = useStore((s) => s.custom)
  const done = sessions.filter((s) => s.end).sort((a, b) => b.start - a.start)
  const wk = weekStart(Date.now())
  const thisWeek = done.filter((s) => s.start >= wk)
  // Streak: consecutive weeks (ending this or last week) with at least one workout.
  let streak = 0
  for (let w = thisWeek.length ? wk : wk - 7 * 864e5; done.some((s) => weekStart(s.start) === w); w -= 7 * 864e5) streak++
  const next = plan ? nextSplit(plan.splits, sessions) : null
  const last = done[0]
  const hour = new Date().getHours()
  const hi = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return (
    <div className="screen">
      <header className="top">
        <div className="top-row"><span className="meta">{fmtDate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })}</span><button className="icon-btn" aria-label="Settings" onClick={() => go('#settings')}><Icon name="gear" /></button></div>
        <h1 className="display">{hi}{profile?.name ? `, ${profile.name}` : ''}</h1>
        {streak > 0 && <span className="streak"><Icon name="flame" size={14} />{streak} week streak</span>}
      </header>
      <InstallCard />
      {draft ? (
        <button className="hero" onClick={() => go('#log')}><span className="eyebrow ink">In progress</span><strong className="display">{draft.splitName}</strong><span className="go"><Icon name="play" size={14} />Continue logging</span></button>
      ) : next ? (
        <button className="hero" onClick={() => { startSession(next); go('#log') }}>
          <span className="eyebrow ink">Next up</span><strong className="display">{next.name}</strong>
          <span className="ink-mu">{next.subtitle} · {next.items.length} exercises</span>
          <span className="go"><Icon name="play" size={14} />Start logging</span>
        </button>
      ) : (
        <Empty title="No plan yet" body="Answer a few questions and we'll build one, or add your own routine." action={<button className="btn" onClick={() => go('#setup')}>Get a plan</button>} />
      )}
      {plan && !draft && <>
        <div className="eyebrow dim">Or pick a day</div>
        <div className="scroll-row">{plan.splits.filter((s) => s.id !== next?.id).map((s) => <button key={s.id} className="mini" onClick={() => { startSession(s); go('#log') }}>{s.name}</button>)}</div>
      </>}
      <div className="card">
        <div className="row between"><h2 className="h3">This week</h2><span className="num muted">{thisWeek.length}{profile ? ` of ${profile.days}` : ''} done</span></div>
        <div className="week">{days.map((d, i) => {
          const day = wk + i * 864e5
          const did = thisWeek.some((s) => s.start >= day && s.start < day + 864e5)
          const isToday = Date.now() >= day && Date.now() < day + 864e5
          return <div key={i} className={(did ? 'did ' : '') + (isToday ? 'today' : '')}><span>{d}</span><i /></div>
        })}</div>
      </div>
      {last && (
        <div className="card">
          <div className="row between"><h2 className="h3">Last workout · {last.splitName}</h2><span className="muted sm">{fmtDate(last.start)}</span></div>
          {last.entries.slice(0, 4).map((e) => {
            const b = bestSet(e.sets)
            const prev = lastTime(sessions, e.exId, last.splitId, last.start)
            const pb = prev ? bestSet(prev.sets) : null
            const diff = b && pb ? e1rm(b.kg!, b.reps!) - e1rm(pb.kg!, pb.reps!) : null
            return (
              <div key={e.exId} className="row between line">
                <span className="muted sm">{byId(e.exId, custom)?.name}</span>
                <span className="num">{b ? `${fmtKg(b.kg!)} × ${b.reps}` : '—'} {diff != null && <em className={diff > 0.01 ? 'acc' : diff < -0.01 ? 'down' : 'dim'}>{diff > 0.01 ? '▲' : diff < -0.01 ? '▼' : '='}</em>}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
