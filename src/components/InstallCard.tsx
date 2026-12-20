import { useEffect, useState } from 'react'

type Prompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
const w = window as unknown as { installPrompt?: Prompt }

const standalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true
const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** Card on Home that helps people put the app on their home screen. */
export function InstallCard() {
  const [prompt, setPrompt] = useState<Prompt | undefined>(w.installPrompt)
  const [hidden, setHidden] = useState(() => standalone() || localStorage.getItem('install-dismissed') === '1')
  useEffect(() => {
    const f = () => setPrompt(w.installPrompt)
    window.addEventListener('installready', f)
    window.addEventListener('appinstalled', () => setHidden(true))
    return () => window.removeEventListener('installready', f)
  }, [])
  if (hidden || (!prompt && !ios())) return null
  const close = () => { localStorage.setItem('install-dismissed', '1'); setHidden(true) }
  return (
    <div className="install-card">
      <div>
        <strong className="h3">Get the app on your phone</strong>
        {prompt
          ? <span className="muted sm">One tap, then it opens full screen like any app.</span>
          : <span className="muted sm">In Safari, tap the Share button (the square with an arrow), then <b>Add to Home Screen</b>.</span>}
      </div>
      <div className="install-actions">
        {prompt && <button className="btn sm" onClick={async () => { await prompt.prompt(); const r = await prompt.userChoice; if (r.outcome === 'accepted') setHidden(true) }}>Install</button>}
        <button className="text-btn" onClick={close}>Not now</button>
      </div>
    </div>
  )
}
