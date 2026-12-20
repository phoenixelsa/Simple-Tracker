import type { Exercise, Muscle } from '../data/exercises'

// Labelled anatomy chart for an exercise. One base render of the figure
// (front and back views side by side) plus one transparent overlay per muscle,
// all made from the same ChatGPT chart so they line up pixel for pixel.
// Primary muscles show bright teal, "also works" muscles show soft teal.
// Labels are drawn here, not in the image, so the spelling is always right.

type View = 'front' | 'back'

interface Part {
  file: string
  name: string
  line: string
  /** Where the leader line ends, on the screen-left half of the figure, in 1345x896 image pixels. */
  at: Partial<Record<View, [number, number]>>
  /** The view this muscle is best seen from. */
  view: View
}

const PARTS: Record<Muscle, Part> = {
  Glutes: { file: 'glutes', name: 'Gluteus maximus', line: 'The big glute muscle. Lifts and rounds the butt.', at: { back: [862, 414] }, view: 'back' },
  'Glute medius': { file: 'glute-med', name: 'Gluteus medius', line: 'Upper side of the hip. Gives the hourglass curve.', at: { back: [838, 372] }, view: 'back' },
  Hamstrings: { file: 'hamstrings', name: 'Hamstrings', line: 'Back of the thigh. Bends knee, drives hips.', at: { back: [853, 508] }, view: 'back' },
  Quads: { file: 'quads', name: 'Quadriceps', line: 'Front of the thigh. Straightens the knee.', at: { front: [397, 482] }, view: 'front' },
  Calves: { file: 'calves', name: 'Calves', line: 'Back of the lower leg. Push you onto your toes.', at: { back: [830, 673] }, view: 'back' },
  Adductors: { file: 'adductors', name: 'Adductors', line: 'Inner thigh. Pull your legs together.', at: { front: [434, 459] }, view: 'front' },
  Chest: { file: 'chest', name: 'Pectoralis major', line: 'Your chest. Pushes your arms forward.', at: { front: [411, 205] }, view: 'front' },
  Back: { file: 'back', name: 'Trapezius and rhomboids', line: 'Upper back. Pulls shoulders back.', at: { back: [878, 175] }, view: 'back' },
  Lats: { file: 'lats', name: 'Latissimus dorsi', line: 'The wide back muscles. Pull your arms down.', at: { back: [866, 290] }, view: 'back' },
  'Side delts': { file: 'side-delts', name: 'Lateral deltoid', line: 'Side of the shoulder. Makes shoulders wider.', at: { front: [350, 196], back: [795, 191] }, view: 'front' },
  'Front delts': { file: 'front-delts', name: 'Anterior deltoid', line: 'Front of the shoulder. Lifts your arm forward.', at: { front: [353, 195] }, view: 'front' },
  'Rear delts': { file: 'rear-delts', name: 'Posterior deltoid', line: 'Back of the shoulder. Pulls your arm back.', at: { back: [804, 194] }, view: 'back' },
  Biceps: { file: 'biceps', name: 'Biceps brachii', line: 'Front of the upper arm. Bends the elbow.', at: { front: [347, 265] }, view: 'front' },
  Triceps: { file: 'triceps', name: 'Triceps brachii', line: 'Back of the upper arm. Straightens the elbow.', at: { back: [792, 256] }, view: 'back' },
  Core: { file: 'core', name: 'Abs and obliques', line: 'Six-pack and waist. Keep your trunk steady.', at: { front: [421, 310] }, view: 'front' },
  'Lower back': { file: 'lower-back', name: 'Erector spinae', line: 'Along the lower spine. Keeps your back straight.', at: { back: [884, 315] }, view: 'back' },
}

// Each view's crop of the 1345x896 image and the figure's centre line.
const CROP: Record<View, { x: number; cx: number }> = { front: { x: 250, cx: 450 }, back: { x: 698, cx: 898 } }
const FIG_W = 400
const LABEL_W = 600
const IMG_H = 896
const GAP = 175

const src = (f: string) => `${import.meta.env.BASE_URL}figures/muscles/${f}`

/** One line per sentence. */
function sentences(s: string): string[] {
  return s.split(/(?<=\.) /)
}

interface Label { m: Muscle; primary: boolean; ax: number; ay: number; y: number; lines: string[] }

function ViewPanel({ view, ex, compact }: { view: View; ex: Exercise; compact?: boolean }) {
  const { x: cropX, cx } = CROP[view]
  const shown = [
    ...ex.primary.map((m) => ({ m, primary: true })),
    ...ex.secondary.filter((m) => !ex.primary.includes(m)).map((m) => ({ m, primary: false })),
  ].filter(({ m }) => PARTS[m].at[view])

  // Leader lines go to the right-hand side of the figure, so mirror the anchor.
  const labels: Label[] = shown
    .map(({ m, primary }) => {
      const [x, y] = PARTS[m].at[view]!
      return { m, primary, ax: 2 * cx - x - cropX, ay: y, y, lines: sentences(PARTS[m].line) }
    })
    .sort((a, b) => a.ay - b.ay)

  // Crop to the muscles in compact mode, keep the whole figure otherwise.
  let top = 0
  let bottom = IMG_H
  if (compact && labels.length) {
    top = Math.max(0, Math.min(...labels.map((l) => l.ay)) - 190)
    bottom = Math.min(IMG_H, Math.max(...labels.map((l) => l.ay)) + 190)
    if (bottom - top < 480) {
      const mid = (top + bottom) / 2
      top = Math.max(0, mid - 240)
      bottom = Math.min(IMG_H, top + 480)
    }
  }

  // Stack labels so they never overlap, then pull them back inside the crop.
  let prev = -Infinity
  for (const l of labels) {
    l.y = Math.max(l.ay, prev + GAP)
    prev = l.y
  }
  const overflow = prev + 90 - bottom
  if (overflow > 0) for (const l of labels) l.y -= overflow
  prev = top + 40
  for (const l of labels) {
    l.y = Math.max(l.y, prev)
    prev = l.y + GAP
  }

  const textX = FIG_W + 60
  return (
    <svg className="mm-view" viewBox={`0 ${top} ${FIG_W + LABEL_W} ${bottom - top}`} role="img" aria-label={`${view === 'front' ? 'Front' : 'Back'} view: ${labels.map((l) => PARTS[l.m].name).join(', ')}`}>
      <image href={src('base.jpg')} x={-cropX} y={0} width={1345} height={IMG_H} />
      {labels.map((l) => (
        <image key={l.m} href={src(`${PARTS[l.m].file}.webp`)} x={-cropX} y={0} width={1345} height={IMG_H} opacity={l.primary ? 1 : 0.45} />
      ))}
      <rect x={FIG_W} y={0} width={LABEL_W} height={IMG_H} fill="#000" />
      {labels.map((l) => (
        <g key={l.m} className={l.primary ? 'mm-p' : 'mm-s'}>
          <circle cx={l.ax} cy={l.ay} r={8} className="mm-dot" />
          <polyline points={`${l.ax},${l.ay} ${textX - 40},${l.y} ${textX - 10},${l.y}`} className="mm-lead" />
          <text x={textX} y={l.y - 34} className="mm-tag">{l.primary ? 'PRIMARY' : 'ALSO WORKS'}</text>
          <text x={textX} y={l.y + 10} className="mm-name" textLength={PARTS[l.m].name.length > 18 ? LABEL_W - 80 : undefined} lengthAdjust="spacingAndGlyphs">{PARTS[l.m].name}</text>
          {l.lines.map((t, i) => <text key={i} x={textX} y={l.y + 52 + i * 36} className="mm-line">{t}</text>)}
        </g>
      ))}
    </svg>
  )
}

/** Which views to show: wherever the primary muscles are best seen. */
export function viewsFor(ex: Exercise): View[] {
  const want = new Set((ex.primary.length ? ex.primary : ex.secondary).map((m) => PARTS[m].view))
  return (['front', 'back'] as View[]).filter((v) => want.has(v))
}

export function MuscleMap({ ex, compact }: { ex: Exercise; compact?: boolean }) {
  const views = viewsFor(ex)
  const hidden = ex.secondary.filter((m) => !views.some((v) => PARTS[m].at[v]))
  if (!views.length) return null
  return (
    <div className={'muscle-map' + (compact ? ' compact' : '')}>
      {views.map((v) => <ViewPanel key={v} view={v} ex={ex} compact={compact} />)}
      {hidden.length > 0 && <p className="muted sm mm-also">Also works: {hidden.map((m) => PARTS[m].name).join(', ')}</p>}
    </div>
  )
}
