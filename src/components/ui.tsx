import { useEffect, useRef, useState, type ReactNode } from 'react'

const paths: Record<string, string> = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  log: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',
  chart: 'M3 20h18M6 16l4-5 3 3 6-8',
  cam: 'M4 8h3l2-3h6l2 3h3v11H4z M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  check: 'M5 12l5 5 9-10',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  chev: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  play: 'M8 5v14l11-7z',
  timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9 2h6',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  mic: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  type: 'M4 7V5h16v2M12 5v14M9 19h6',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  swap: 'M7 4v16M7 4L3 8M7 4l4 4M17 20V4M17 20l-4-4M17 20l4-4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  edit: 'M4 20h4L18 10l-4-4L4 16z',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.5',
  flame: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1.5 1 2.5 2 3 4 1-2 0-5 0-7z',
}

export function Icon({ name, size = 20, className }: { name: keyof typeof paths | string; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name] ?? ''} />
    </svg>
  )
}

export function Top({ title, sub, back, right }: { title: string; sub?: string; back?: () => void; right?: ReactNode }) {
  return (
    <header className="top">
      <div className="top-row">
        {back ? <button className="icon-btn" onClick={back} aria-label="Back"><Icon name="back" /></button> : <span />}
        {right ?? <span />}
      </div>
      {sub && <div className="meta">{sub}</div>}
      <h1 className="display">{title}</h1>
    </header>
  )
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: { key: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="tablist">
      {options.map((o) => (
        <button key={o.key} role="tab" aria-selected={value === o.key} className={value === o.key ? 'on' : ''} onClick={() => onChange(o.key)}>{o.label}</button>
      ))}
    </div>
  )
}

export function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className={'toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)} aria-pressed={on}>
      <span>{label}</span><i />
    </button>
  )
}

export function Choice({ label, on, onClick, small }: { label: string; on: boolean; onClick: () => void; small?: boolean }) {
  return (
    <button className={'choice' + (on ? ' on' : '') + (small ? ' sm' : '')} onClick={onClick} aria-pressed={on}>
      {on && <Icon name="check" size={small ? 12 : 14} />}{label}
    </button>
  )
}

/** Line chart drawn at the element's real width. */
export function LineChart({ series, height = 120, dots, accentLast = true, fmt = (n: number) => String(n) }: {
  series: { values: number[]; color?: string; faint?: boolean; dotsOnly?: boolean }[]
  height?: number
  dots?: boolean
  accentLast?: boolean
  fmt?: (n: number) => string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const all = series.flatMap((s) => s.values)
  if (all.length < 2) return <div ref={ref} className="chart-empty">Log at least two entries to see a trend.</div>
  let lo = Math.min(...all), hi = Math.max(...all)
  if (hi - lo < 1e-6) { lo -= 1; hi += 1 }
  const pad = (hi - lo) * 0.12
  lo -= pad; hi += pad
  const n = Math.max(...series.map((s) => s.values.length))
  const L = 34, R = 8, T = 8, B = 8
  const x = (i: number) => L + (n === 1 ? 0 : (i * (w - L - R)) / (n - 1))
  const y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (height - T - B)
  const ticks = [hi - pad, (hi + lo) / 2, lo + pad]
  return (
    <div ref={ref} className="chart">
      <svg width={w} height={height}>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={L} x2={w - R} y1={y(t)} y2={y(t)} className="grid" />
            <text x={0} y={y(t) + 4} className="axis">{fmt(t)}</text>
          </g>
        ))}
        {series.map((s, si) => {
          const pts = s.values.map((v, i) => [x(i), y(v)] as const)
          return (
            <g key={si} style={{ color: s.color ?? 'var(--acc)' }}>
              {!s.dotsOnly && <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" opacity={s.faint ? 0.35 : 1} />}
              {(dots || s.dotsOnly) && pts.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={s.dotsOnly ? 2.5 : 3} fill="currentColor" opacity={s.faint ? 0.35 : 1} />)}
              {accentLast && !s.faint && !s.dotsOnly && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={4.5} fill="currentColor" />}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function Bars({ values, labels, goal }: { values: number[]; labels: string[]; goal?: number }) {
  const max = Math.max(goal ?? 0, ...values, 1)
  return (
    <div className="bars">
      {values.map((v, i) => (
        <div key={i} className="bar-col">
          <div className="bar-track"><div className={'bar' + (goal && v >= goal ? ' hit' : '')} style={{ height: `${(v / max) * 100}%` }} /></div>
          <span>{labels[i]}</span>
        </div>
      ))}
    </div>
  )
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head"><h2 className="h2">{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div>
        {children}
      </div>
    </div>
  )
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return <div className="empty"><h3 className="h3">{title}</h3><p className="muted">{body}</p>{action}</div>
}
