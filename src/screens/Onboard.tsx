import { useMemo, useRef, useState } from 'react'
import type { Avoid, Exercise, Muscle, Pattern } from '../data/exercises'
import { EQUIPMENT, GYM_PRESETS, byId } from '../data/exercises'
import { Choice, Icon, Sheet } from '../components/ui'
import { FOCUS, GOALS, buildPlan, describeRoutine, parseRoutine, planFromDescription, slug, type ParsedDay } from '../lib/plan'
import { getState, setState, uid, type Focus, type Goal, type Plan, type Profile } from '../lib/store'

const AVOID: { key: Avoid | 'none'; label: string }[] = [
  { key: 'none', label: 'Nothing' }, { key: 'knees', label: 'Knees' }, { key: 'back', label: 'Lower back' },
  { key: 'shoulders', label: 'Shoulders' }, { key: 'wrists', label: 'Wrists' },
]
const avoidNote: Record<Avoid, string> = {
  knees: 'deep squats, walking lunges and split squats (reverse lunges stay, they are easier on knees)', back: 'heavy deadlifts, back squats and barbell rows',
  shoulders: 'overhead pressing, dips and barbell bench', wrists: 'push-ups, barbell bench and dips',
}

const muscleToPattern: Record<string, [Pattern, Muscle]> = {
  Glutes: ['bridge', 'Glutes'], 'Glute medius': ['abduct', 'Glute medius'], Quads: ['squat', 'Quads'], Hamstrings: ['kneeFlex', 'Hamstrings'],
  Back: ['hPull', 'Back'], Lats: ['vPull', 'Lats'], Chest: ['hPush', 'Chest'], Shoulders: ['vPush', 'Side delts'],
  Arms: ['biceps', 'Biceps'], Core: ['core', 'Core'], Calves: ['calf', 'Calves'],
}

function Steps({ n }: { n: number }) {
  return <div className="steps">{[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'on' : ''} />)}</div>
}

function Q({ k, t, s }: { k: string; t: string; s?: string }) {
  return <div className="q"><div className="eyebrow">{k}</div><h2 className="h2">{t}</h2>{s && <p className="muted sm">{s}</p>}</div>
}

export function Onboard({ done, edit, importOnly }: { done: () => void; edit?: boolean; importOnly?: boolean }) {
  const prev = getState().profile
  const [step, setStep] = useState<'start' | 'q1' | 'q2' | 'q3' | 'q4' | 'import'>(importOnly ? 'import' : edit ? 'q1' : 'start')
  const [p, setP] = useState<Profile>(prev ?? { name: '', goal: 'hourglass', focus: [], days: 4, gym: 'big', equipment: GYM_PRESETS.big.items, avoid: [] })
  const [custom, setCustom] = useState<Exercise[]>(getState().custom)
  const [adding, setAdding] = useState(false)
  const up = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }))
  const plan = useMemo(() => (step === 'q4' ? buildPlan(p, custom) : null), [step, p, custom])

  const finish = (pl: Plan) => {
    setState((s) => ({ ...s, profile: p, plan: pl, custom }))
    done()
  }

  if (step === 'start') return (
    <div className="screen onboard">
      <div className="brand"><span className="logo"><Icon name="log" size={18} /></span>SIMPLE TRACKER</div>
      <h1 className="display xl">Let's get you a plan</h1>
      <p className="muted lead">Pick one. You can change it anytime.</p>
      <label className="field"><span>What should we call you?</span><input value={p.name} onChange={(e) => up({ name: e.target.value })} placeholder="Your first name" autoComplete="given-name" /></label>
      <button className="card big-choice acc" onClick={() => setStep('q1')}>
        <strong>Build a plan for me</strong><span>Answer a few quick questions about your goal, days and gym.</span>
      </button>
      <button className="card big-choice" onClick={() => setStep('import')}>
        <strong>I already have a routine</strong><span>Speak it, upload a text file, or type it in.</span>
        <div className="row gap8 mt8">{(['mic', 'upload', 'type'] as const).map((k, i) => <span key={k} className="pill"><Icon name={k} size={14} />{['Speak', 'Upload', 'Type'][i]}</span>)}</div>
      </button>
      <button className="link" onClick={() => { setState((s) => ({ ...s, profile: p })); done() }}>Skip for now, I just want to log</button>
    </div>
  )

  if (step === 'import') return <Import name={p.name} profile={p} custom={custom} back={() => (importOnly ? done() : setStep('start'))} save={(pl, cus) => { setState((s) => ({ ...s, profile: s.profile ?? p, plan: pl, custom: cus })); done() }} />

  const head = (title: string, n: number, back: () => void) => (
    <header className="top">
      <div className="top-row"><button className="icon-btn" onClick={back} aria-label="Back"><Icon name="back" /></button><span className="meta">Step {n} of 3</span></div>
      <Steps n={n} />
      <h1 className="display">{title}</h1>
    </header>
  )

  if (step === 'q1') return (
    <div className="screen onboard">
      {head('Build my plan', 1, () => (edit ? done() : setStep('start')))}
      <Q k="Goal" t="What do you want most?" />
      <div className="wrap">{GOALS.map((g) => <Choice key={g.key} label={g.label} on={p.goal === g.key} onClick={() => up({ goal: g.key as Goal })} />)}</div>
      <Q k="Focus" t="Which areas should get extra work?" s="Pick up to 2. They get more sets every week." />
      <div className="wrap">{FOCUS.map((f) => {
        const on = p.focus.includes(f)
        return <Choice key={f} label={f} on={on} onClick={() => up({ focus: on ? p.focus.filter((x) => x !== f) : [...p.focus, f].slice(-2) as Focus[] })} />
      })}</div>
      <Q k="Days" t="How many days a week can you train?" />
      <div className="days">{[2, 3, 4, 5, 6].map((d) => <button key={d} className={p.days === d ? 'on' : ''} onClick={() => up({ days: d })}>{d}</button>)}</div>
      <p className="note"><Icon name="info" size={16} />No need to say how experienced you are. We start in the middle and adjust as you log.</p>
      <div className="cta"><button className="btn" onClick={() => setStep('q2')}>Next: where you train</button></div>
    </div>
  )

  if (step === 'q2') return (
    <div className="screen onboard">
      {head('Your gym', 2, () => setStep('q1'))}
      <Q k="Where" t="Where do you usually train?" s="Pick the closest. You can tick exact machines next." />
      {(Object.keys(GYM_PRESETS) as (keyof typeof GYM_PRESETS)[]).map((k) => (
        <button key={k} className={'card radio' + (p.gym === k ? ' on' : '')} onClick={() => up({ gym: k, equipment: GYM_PRESETS[k].items })}>
          <div><strong>{GYM_PRESETS[k].label}</strong><span>{GYM_PRESETS[k].sub}</span></div><i>{p.gym === k && <Icon name="check" size={14} />}</i>
        </button>
      ))}
      <div className="cta"><button className="btn" onClick={() => setStep('q3')}>Next: tick your machines</button></div>
    </div>
  )

  if (step === 'q3') return (
    <div className="screen onboard">
      {head(`${GYM_PRESETS[p.gym].label} · ${p.equipment.filter((e) => e !== 'Bodyweight').length} ticked`, 2, () => setStep('q2'))}
      <p className="muted sm">Tick everything your gym has. Your plan only uses what's ticked.</p>
      {EQUIPMENT.map((g) => (
        <section key={g.group}>
          <div className="eyebrow dim">{g.group}</div>
          <div className="wrap">{g.items.map((it) => {
            const on = p.equipment.includes(it)
            return <Choice small key={it} label={it} on={on} onClick={() => up({ equipment: on ? p.equipment.filter((x) => x !== it) : [...p.equipment, it] })} />
          })}</div>
        </section>
      ))}
      {custom.length > 0 && <section><div className="eyebrow dim">Added by you</div><div className="wrap">{custom.map((c) => <Choice small key={c.id} label={c.name} on onClick={() => setCustom(custom.filter((x) => x.id !== c.id))} />)}</div></section>}
      <button className="outline" onClick={() => setAdding(true)}><Icon name="plus" size={16} />Missing a machine? Add it</button>
      <AddMachine open={adding} close={() => setAdding(false)} add={(ex, eq) => { setCustom([...custom, ex]); up({ equipment: [...p.equipment, eq] }) }} />
      <div className="cta"><button className="btn" onClick={() => setStep('q4')}>Next: anything to avoid</button></div>
    </div>
  )

  // q4
  return (
    <div className="screen onboard">
      {head('Almost done', 3, () => setStep('q3'))}
      <Q k="Avoid" t="Anything that hurts, or to go easy on?" />
      <div className="wrap">{AVOID.map((a) => {
        const on = a.key === 'none' ? p.avoid.length === 0 : p.avoid.includes(a.key as Avoid)
        return <Choice key={a.key} label={a.label} on={on} onClick={() => up({ avoid: a.key === 'none' ? [] : on ? p.avoid.filter((x) => x !== a.key) : [...p.avoid, a.key as Avoid] })} />
      })}</div>
      {p.avoid.length > 0 && <p className="note gold"><Icon name="info" size={16} />We'll leave out {p.avoid.map((a) => avoidNote[a]).join(', ')}.</p>}
      {plan && (
        <div className="card outline-acc">
          <div className="eyebrow">Your plan</div>
          <h2 className="h2">{plan.name}</h2>
          {plan.splits.map((s) => (
            <div key={s.id} className="split-prev">
              <div className="row between"><strong>{s.name}</strong><span className="muted sm">{s.items.length} exercises</span></div>
              <p className="muted sm">{s.items.map((i) => byId(i.exId, custom)?.name).join(' · ')}</p>
            </div>
          ))}
          <p className="muted sm">Uses only the equipment you ticked. You can swap any exercise later.</p>
        </div>
      )}
      <div className="cta"><button className="btn" onClick={() => plan && finish(plan)}>Make my plan</button></div>
    </div>
  )
}

function AddMachine({ open, close, add }: { open: boolean; close: () => void; add: (ex: Exercise, equip: string) => void }) {
  const [name, setName] = useState('')
  const [m, setM] = useState('Glutes')
  return (
    <Sheet open={open} onClose={close} title="Add a machine">
      <label className="field"><span>Machine name</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Belt squat, pendulum squat" /></label>
      <div className="eyebrow dim">Main muscle it works</div>
      <div className="wrap">{Object.keys(muscleToPattern).map((k) => <Choice small key={k} label={k} on={m === k} onClick={() => setM(k)} />)}</div>
      <button className="btn mt16" disabled={!name.trim()} onClick={() => {
        const [pattern, muscle] = muscleToPattern[m]
        const n = name.trim()
        add({ id: slug(n), name: n, pattern, primary: [muscle], secondary: [], equip: [[n]], cues: ['Set the machine to fit your body.', 'Move slowly and under control.', 'Squeeze the target muscle.'], custom: true }, n)
        setName(''); close()
      }}>Add machine</button>
    </Sheet>
  )
}

type SR = { start: () => void; stop: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; continuous: boolean; interimResults: boolean; lang: string }

function Import({ name, profile, custom, back, save }: { name: string; profile: Profile; custom: Exercise[]; back: () => void; save: (p: Plan, c: Exercise[]) => void }) {
  const [mode, setMode] = useState<'speak' | 'upload' | 'type'>('type')
  const [text, setText] = useState('')
  const [listening, setListening] = useState(false)
  const [err, setErr] = useState('')
  const rec = useRef<SR | null>(null)
  const days: ParsedDay[] = useMemo(() => parseRoutine(text, custom), [text, custom])
  const desc = useMemo(() => describeRoutine(text), [text])
  const described = !days.length && text.trim().length > 0 && (desc.kinds.length > 0 || desc.days !== null)
  const SRC = (window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR })
  const Speech = SRC.SpeechRecognition ?? SRC.webkitSpeechRecognition

  const listen = () => {
    if (!Speech) { setErr("This browser can't listen. Try Chrome or Safari, or type it instead."); return }
    if (listening) { rec.current?.stop(); return }
    const r = new Speech()
    r.continuous = true; r.interimResults = false; r.lang = 'en-IN'
    const base = text ? text + '\n' : ''
    r.onresult = (e) => setText(base + Array.from(e.results).map((x) => x[0].transcript).join('\n'))
    r.onend = () => setListening(false)
    rec.current = r
    try { r.start(); setListening(true); setErr('') } catch { setErr('Microphone is blocked. Allow it in your browser settings.') }
  }

  const onFile = async (f: File | undefined) => {
    if (!f) return
    if (!/text|csv|json|markdown/.test(f.type) && !/\.(txt|md|csv)$/i.test(f.name)) { setErr('For now, upload a text file (.txt). For a photo or PDF of your plan, copy the text and paste it in Type.'); return }
    setText(await f.text()); setMode('type'); setErr('')
  }

  const fromDescription = () => {
    const pl = planFromDescription(text, profile, custom)
    save({ ...pl, name: name ? `${name}'s routine` : 'My routine' }, custom)
  }

  const toPlan = () => {
    const extra: Exercise[] = [...custom]
    const splits = days.map((d) => ({
      id: uid(), name: d.name, subtitle: `${d.lines.length} exercises`,
      items: d.lines.map((l) => {
        let ex = l.match
        if (!ex) {
          const id = slug(l.name)
          ex = extra.find((e) => e.id === id) ?? null
          if (!ex) { ex = { id, name: l.name.replace(/\b\w/g, (c) => c.toUpperCase()), pattern: 'core', primary: [], secondary: [], equip: [['Bodyweight']], cues: [], custom: true }; extra.push(ex) }
        }
        return { exId: ex.id, sets: l.sets, reps: l.reps }
      }),
    }))
    save({ name: name ? `${name}'s routine` : 'My routine', splits, source: 'imported' }, extra)
  }

  return (
    <div className="screen onboard">
      <header className="top"><div className="top-row"><button className="icon-btn" onClick={back} aria-label="Back"><Icon name="back" /></button><span /></div><h1 className="display">Add my routine</h1></header>
      <div className="modes">
        {(['speak', 'upload', 'type'] as const).map((k) => (
          <button key={k} className={mode === k ? 'on' : ''} onClick={() => { setMode(k); if (k === 'speak') listen() }}>
            <Icon name={k === 'speak' ? 'mic' : k} size={22} />{k[0].toUpperCase() + k.slice(1)}
          </button>
        ))}
      </div>
      {mode === 'speak' && <button className={'card listen' + (listening ? ' live' : '')} onClick={listen}><Icon name="mic" />{listening ? 'Listening… tap to stop' : 'Tap and say your routine'}</button>}
      {mode === 'upload' && <label className="card listen"><Icon name="upload" />Choose a text file<input type="file" accept=".txt,.md,.csv,text/plain" hidden onChange={(e) => onFile(e.target.files?.[0])} /></label>}
      {err && <p className="note gold"><Icon name="info" size={16} />{err}</p>}
      <label className="field">
        <span>Your routine</span>
        <textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Day 1 Lower:\nHip thrust 4x10\nRomanian deadlift 3x10\nBulgarian split squat 3x10\n\nDay 2 Upper:\nLat pulldown 3x12'} />
      </label>
      {days.length > 0 && <>
        <div className="eyebrow dim">We understood this</div>
        {days.map((d, i) => (
          <div key={i} className="card">
            <strong className="h3">{d.name}</strong>
            {d.lines.map((l, j) => (
              <div key={j} className="row between line">
                <span>{l.match ? l.match.name : <>{l.name} <em className="gold sm">new</em></>}</span>
                <span className="num muted">{l.sets} × {l.reps}</span>
              </div>
            ))}
          </div>
        ))}
        <p className="muted sm">Names we didn't recognise are added as your own exercises.</p>
      </>}
      {described && <>
        <div className="eyebrow dim">We understood this</div>
        <div className="card">
          {desc.days !== null && <div className="row between line"><span>Days a week</span><span className="num">{desc.days}</span></div>}
          {desc.kinds.length > 0 && <div className="row between line"><span>Your days</span><span className="right">{desc.kinds.join(', ')}</span></div>}
        </div>
        <p className="note"><Icon name="info" size={16} />You didn't name any exercises, so we'll fill these days with good ones for your gym. You can swap any of them later. To add your own, say each one like "hip thrust, 4 sets of 10".</p>
      </>}
      {!days.length && !described && text.trim().length > 0 && (
        <p className="note"><Icon name="info" size={16} />We couldn't find exercises yet. Say each one with sets and reps, like "Day 1 lower: hip thrust, 4 sets of 10. Romanian deadlift, 3 by 10."</p>
      )}
      <div className="cta">
        {described
          ? <button className="btn" onClick={fromDescription}>Build these days for me</button>
          : <button className="btn" disabled={!days.length} onClick={toPlan}>Looks right, save my plan</button>}
      </div>
    </div>
  )
}
