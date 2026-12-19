import { useRef, useState } from 'react'
import { Icon, Sheet, Top } from '../components/ui'
import { GOALS } from '../lib/plan'
import { exportJson, importJson, resetAll, setState, useStore } from '../lib/store'

export function Settings({ go }: { go: (h: string) => void }) {
  const profile = useStore((s) => s.profile)
  const plan = useStore((s) => s.plan)
  const prefs = useStore((s) => s.prefs)
  const sessions = useStore((s) => s.sessions)
  const [msg, setMsg] = useState('')
  const [reset, setReset] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const backup = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `simple-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  return (
    <div className="screen">
      <Top title="Settings" back={() => history.back()} />
      <div className="card">
        <h2 className="h3">Your plan</h2>
        <p className="muted sm">{plan ? plan.name : 'No plan yet'}{profile ? ` · Goal: ${GOALS.find((g) => g.key === profile.goal)?.label}` : ''}</p>
        <button className="outline" onClick={() => go('#setup/edit')}><Icon name="edit" size={16} />Change goal, days, gym or equipment</button>
        <button className="outline" onClick={() => go('#setup/import')}><Icon name="type" size={16} />Replace with my own routine</button>
        <p className="dim sm">Your workout history stays when you change plans.</p>
      </div>
      <div className="card">
        <h2 className="h3">Rest timer</h2>
        <div className="row gap8">{[60, 90, 120, 180].map((s) => <button key={s} className={'chip' + (prefs.rest === s ? ' on' : '')} onClick={() => setState((st) => ({ ...st, prefs: { ...st.prefs, rest: s } }))}>{s < 120 ? `${s}s` : `${s / 60} min`}</button>)}</div>
      </div>
      <div className="card">
        <h2 className="h3">Your data</h2>
        <p className="muted sm">Saved on this phone. {sessions.length} workouts logged. Account sync arrives with the next update, so make a backup now and then.</p>
        <button className="outline" onClick={backup}><Icon name="upload" size={16} />Download a backup</button>
        <button className="outline" onClick={() => file.current?.click()}><Icon name="upload" size={16} />Restore from a backup</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return
          try { importJson(await f.text()); setMsg('Backup restored.') } catch { setMsg("That file isn't a Simple Tracker backup.") }
        }} />
        {msg && <p className="note">{msg}</p>}
        <button className="text-btn danger" onClick={() => setReset(true)}><Icon name="trash" size={16} />Delete all my data</button>
      </div>
      <Sheet open={reset} onClose={() => setReset(false)} title="Delete everything?">
        <p className="muted">This removes your plan, workouts, check-ins and photos from this phone. It can't be undone.</p>
        <div className="row gap8 mt16"><button className="btn ghost" onClick={() => setReset(false)}>Keep my data</button><button className="btn danger" onClick={() => { resetAll(); setReset(false); go('#setup') }}>Delete everything</button></div>
      </Sheet>
    </div>
  )
}
