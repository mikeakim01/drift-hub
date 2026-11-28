import { useState } from 'react'
import { VIEW_LIST, type ViewId } from '../config/views'
import { useStore } from '../state/store'
import { Icon } from './Icon'
import { ACTIVE_PLAN } from '../config/plans'

const MAIN: ViewId[] = ['iso', 'bird', 'street', 'top', 'front', 'side']
const SHORT: Partial<Record<ViewId, string>> = { iso: 'Iso', bird: "Bird's-eye", street: 'Street', top: 'Plan', front: 'Front', side: 'Side' }

export function TopBar() {
  const view = useStore((s) => s.view)
  const nav = useStore((s) => s.nav)
  const goView = useStore((s) => s.goView)
  const setNav = useStore((s) => s.setNav)
  const time = useStore((s) => s.time)
  const setTime = useStore((s) => s.setTime)
  const panels = useStore((s) => s.panels)
  const togglePanel = useStore((s) => s.togglePanel)
  const [interiorsOpen, setInteriorsOpen] = useState(false)
  const interiors = VIEW_LIST.filter((v) => v.group === 'interior')

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark">DRIFT<i>/</i>HUB</span>
        <span className="brand-sub">Architectural model · v1.0</span>
      </div>

      <nav className="seg" aria-label="Camera views">
        {MAIN.map((id) => {
          const v = VIEW_LIST.find((x) => x.id === id)!
          return (
            <button key={id} className={nav === 'orbit' && view === id ? 'on' : ''} onClick={() => goView(id)} title={v.label}>
              {SHORT[id]}
            </button>
          )
        })}
        <div className="dropdown">
          <button className={nav === 'orbit' && view.startsWith('interior') ? 'on' : ''} onClick={() => setInteriorsOpen((o) => !o)}>
            Interiors <Icon name="chev" />
          </button>
          {interiorsOpen && (
            <div className="menu" onMouseLeave={() => setInteriorsOpen(false)}>
              {interiors.map((v) => (
                <button key={v.id} onClick={() => { goView(v.id); setInteriorsOpen(false) }} className={view === v.id ? 'on' : ''}>
                  {v.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>

      <div className="actions">
        <button className="pill tour-btn" onClick={() => useStore.getState().startTour()} title="Guided cinematic tour with captions (Esc to exit)">
          <Icon name="film" /> <span>Tour</span>
        </button>
        <button className="pill tour-btn" onClick={() => useStore.getState().startCine()} title="Slow ambient cinematic view — loops endlessly (Esc to exit)">
          <Icon name="cine" /> <span>Cinematic</span>
        </button>
        <button className={`pill ${nav === 'drone' ? 'lime' : ''}`} onClick={() => setNav(nav === 'drone' ? 'orbit' : 'drone')} title="Drone mode — fly freely over the site">
          <Icon name="drone" /> <span>{nav === 'drone' ? 'Land' : 'Drone'}</span>
        </button>
        <button className={`pill ${nav === 'walk' ? 'lime' : ''}`} onClick={() => setNav(nav === 'walk' ? 'orbit' : 'walk')} title="First-person walk (W A S D)">
          <Icon name="walk" /> <span>{nav === 'walk' ? 'Exit walk' : 'Walk'}</span>
        </button>
        <button className="pill" onClick={() => setTime(time === 'day' ? 'night' : 'day')} title="Toggle daylight / night">
          <Icon name={time === 'day' ? 'sun' : 'moon'} /> <span>{time === 'day' ? 'Day' : 'Night'}</span>
        </button>
        <button className={`pill layout-btn ${panels.layouts ? 'on' : ''}`} onClick={() => togglePanel('layouts')} title="Choose a site layout">
          <Icon name="grid" /> <span>Layout</span><b className="lb-num">{ACTIVE_PLAN.id}</b>
        </button>
        <button className={`pill icon ${panels.layers ? 'on' : ''}`} onClick={() => togglePanel('layers')} title="Layers">
          <Icon name="layers" />
        </button>
        <button className={`pill icon ${panels.plan ? 'on' : ''}`} onClick={() => togglePanel('plan')} title="2D site plan">
          <Icon name="plan" />
        </button>
        <button className={`pill icon ${panels.help ? 'on' : ''}`} onClick={() => togglePanel('help')} title="Controls">
          <Icon name="help" />
        </button>
      </div>
    </header>
  )
}
