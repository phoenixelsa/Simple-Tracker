import { useEffect, useState } from 'react'
import { Icon } from './components/ui'
import { useStore } from './lib/store'
import { Analytics } from './screens/Analytics'
import { CheckIn } from './screens/CheckIn'
import { Home } from './screens/Home'
import { ExerciseDetail, Library } from './screens/Library'
import { Log } from './screens/Log'
import { Onboard } from './screens/Onboard'
import { Settings } from './screens/Settings'

const TABS = [
  { h: '#home', label: 'Home', icon: 'home' },
  { h: '#log', label: 'Log', icon: 'log' },
  { h: '#analytics', label: 'Analytics', icon: 'chart' },
  { h: '#checkin', label: 'Check-in', icon: 'cam' },
]

function useHash() {
  const [h, setH] = useState(location.hash || '#home')
  useEffect(() => {
    const f = () => { setH(location.hash || '#home'); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return h
}

export default function App() {
  const hash = useHash()
  const profile = useStore((s) => s.profile)
  const [full, setFull] = useState(false)
  useEffect(() => { const f = () => setFull(true); window.addEventListener('storage-full', f); return () => window.removeEventListener('storage-full', f) }, [])
  const go = (h: string) => { if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h }

  if (!profile || hash.startsWith('#setup')) {
    const edit = hash === '#setup/edit' && !!profile
    const imp = hash === '#setup/import' && !!profile
    return <main className="app"><Onboard key={hash} edit={edit} importOnly={imp} done={() => go(edit || imp ? '#settings' : '#home')} /></main>
  }

  let screen
  if (hash.startsWith('#ex/')) screen = <ExerciseDetail id={decodeURIComponent(hash.slice(4))} />
  else if (hash === '#library') screen = <Library go={go} />
  else if (hash === '#settings') screen = <Settings go={go} />
  else if (hash === '#log') screen = <Log go={go} />
  else if (hash === '#analytics') screen = <Analytics go={go} />
  else if (hash === '#checkin') screen = <CheckIn />
  else screen = <Home go={go} />
  const active = TABS.find((t) => hash.startsWith(t.h))?.h ?? (hash.startsWith('#ex/') || hash === '#library' ? '#log' : '#home')

  return (
    <main className="app">
      {full && <div className="banner">Your phone storage for this app is full. Download a backup in Settings and remove old photos.</div>}
      {screen}
      <nav className="tabbar">
        {TABS.map((t) => (
          <a key={t.h} href={t.h} className={active === t.h ? 'on' : ''} aria-current={active === t.h ? 'page' : undefined}>
            <Icon name={t.icon} size={22} /><span>{t.label}</span>
          </a>
        ))}
      </nav>
    </main>
  )
}
