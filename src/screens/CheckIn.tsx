import { useState } from 'react'
import { Empty, Icon, Sheet } from '../components/ui'
import { fmtDate, fmtKg } from '../lib/stats'
import { MEASURES, setState, today, uid, useStore, type CheckIn as CI, type Measure } from '../lib/store'

type Pose = 'front' | 'side' | 'back'
const POSES: Pose[] = ['front', 'side', 'back']

/** Shrinks a photo to about 150 KB so storage stays small. */
async function compress(file: File, max = 900, q = 0.72): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url })
    const s = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', q)
  } finally { URL.revokeObjectURL(url) }
}

export function CheckIn() {
  const checkins = useStore((s) => s.checkins)
  const sorted = [...checkins].sort((a, b) => b.date.localeCompare(a.date))
  const existing = checkins.find((c) => c.date === today())
  const [form, setForm] = useState<CI>(existing ?? { id: uid(), date: today(), m: {}, photos: {} })
  const [saved, setSaved] = useState(false)
  const [compare, setCompare] = useState(false)
  const first = [...checkins].sort((a, b) => a.date.localeCompare(b.date))[0]
  const prevOf = (m: Measure) => sorted.find((c) => c.date < form.date && c.m[m] != null)?.m[m]

  const save = () => {
    setState((s) => ({ ...s, checkins: [...s.checkins.filter((c) => c.date !== form.date), form] }))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="screen">
      <header className="top"><div className="meta">{fmtDate(form.date, { weekday: 'long', day: 'numeric', month: 'short' })}</div><h1 className="display">Check-in</h1></header>
      <div className="card">
        <div className="row between"><h2 className="h3">Measurements</h2>{first && <span className="muted sm">vs Day 1 ({fmtDate(first.date)})</span>}</div>
        <div className="mgrid">
          {MEASURES.map((x) => {
            const v = form.m[x.key]
            const base = first?.m[x.key]
            const d = v != null && base != null && first.date !== form.date ? v - base : null
            const good = d == null ? null : x.goodDown ? d < 0 : d > 0
            return (
              <label key={x.key} className="mcell">
                <span>{x.label}</span>
                <div className="row"><input inputMode="decimal" value={v ?? ''} placeholder={prevOf(x.key) != null ? fmtKg(prevOf(x.key)!) : '—'} aria-label={`${x.label} in ${x.unit}`}
                  onChange={(e) => { const n = e.target.value === '' ? undefined : parseFloat(e.target.value.replace(',', '.')); setForm({ ...form, m: { ...form.m, [x.key]: Number.isFinite(n as number) ? n : undefined } }) }} /><em>{x.unit}</em></div>
                {d != null && <small className={good ? 'acc' : 'muted'}>{d > 0 ? '+' : ''}{fmtKg(d)} {x.unit}</small>}
              </label>
            )
          })}
        </div>
      </div>
      <div className="card">
        <div className="row between"><h2 className="h3">Photos</h2><span className="muted sm">{Object.keys(form.photos).length} of 3</span></div>
        <div className="photos">
          {POSES.map((p) => (
            <label key={p} className="photo">
              {form.photos[p] ? <img src={form.photos[p]} alt={`${p} photo`} /> : <Icon name="cam" />}
              <span>{p[0].toUpperCase() + p.slice(1)}</span>
              <input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const d = await compress(f); setForm((x) => ({ ...x, photos: { ...x.photos, [p]: d } })) } }} />
            </label>
          ))}
        </div>
        <p className="dim sm">Photos stay private. Only you can see them.</p>
        {checkins.length > 0 && <button className="outline" onClick={() => setCompare(true)}>Compare photos side by side</button>}
      </div>
      <div className="cta inline"><button className="btn" onClick={save}>{saved ? 'Saved' : existing ? 'Update check-in' : 'Save check-in'}</button></div>
      <div className="eyebrow dim">History</div>
      {sorted.length === 0 ? <Empty title="No check-ins yet" body="Do one a week, same day and time, for the clearest trend." /> : sorted.map((c) => (
        <button key={c.id} className="list-row" onClick={() => setForm(c)}>
          <span><strong>{fmtDate(c.date, { day: 'numeric', month: 'short', year: 'numeric' })}</strong><span className="muted sm">{MEASURES.filter((x) => c.m[x.key] != null).slice(0, 3).map((x) => `${x.label} ${fmtKg(c.m[x.key]!)}`).join(' · ')}</span></span>
          <span className="muted sm">{Object.keys(c.photos).length} photos</span>
        </button>
      ))}
      <Compare open={compare} close={() => setCompare(false)} list={[...checkins].sort((a, b) => a.date.localeCompare(b.date))} />
    </div>
  )
}

function Compare({ open, close, list }: { open: boolean; close: () => void; list: CI[] }) {
  const withPhotos = list.filter((c) => Object.keys(c.photos).length)
  const [a, setA] = useState(0)
  const [b, setB] = useState(-1)
  const [pose, setPose] = useState<Pose>('front')
  if (!withPhotos.length) return <Sheet open={open} onClose={close} title="Compare"><Empty title="No photos yet" body="Add photos to a check-in first." /></Sheet>
  const A = withPhotos[a] ?? withPhotos[0], B = withPhotos.at(b) ?? withPhotos[withPhotos.length - 1]
  const pick = (v: number, set: (n: number) => void) => <select value={v < 0 ? withPhotos.length + v : v} onChange={(e) => set(+e.target.value)} aria-label="Check-in date">{withPhotos.map((c, i) => <option key={c.id} value={i}>{fmtDate(c.date, { day: 'numeric', month: 'short', year: 'numeric' })}</option>)}</select>
  return (
    <Sheet open={open} onClose={close} title="Compare">
      <div className="row gap8">{POSES.map((p) => <button key={p} className={'chip' + (pose === p ? ' on' : '')} onClick={() => setPose(p)}>{p[0].toUpperCase() + p.slice(1)}</button>)}</div>
      <div className="cmp">
        {[[A, a, setA], [B, b, setB]].map(([c, v, set], i) => (
          <div key={i}>{pick(v as number, set as (n: number) => void)}{(c as CI).photos[pose] ? <img src={(c as CI).photos[pose]} alt="" /> : <div className="photo-empty">No {pose} photo</div>}</div>
        ))}
      </div>
    </Sheet>
  )
}
