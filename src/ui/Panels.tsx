import { FACILITIES } from '../config/facilities'
import { LAYER_META, useStore } from '../state/store'
import { Icon } from './Icon'
import { walkInput } from '../scene/CameraRig'

export function LayersPanel() {
  const open = useStore((s) => s.panels.layers)
  const layers = useStore((s) => s.layers)
  const toggle = useStore((s) => s.toggleLayer)
  const setLayer = useStore((s) => s.setLayer)
  const quality = useStore((s) => s.quality)
  const setQuality = useStore((s) => s.setQuality)
  const togglePanel = useStore((s) => s.togglePanel)
  const live = useStore((s) => s.live)
  const setLive = useStore((s) => s.setLive)
  if (!open) return null
  return (
    <aside className="panel layers-panel">
      <div className="sheet-handle" />
      <div className="panel-head">
        <h3>Layers</h3>
        <button className="x" onClick={() => togglePanel('layers')}><Icon name="close" /></button>
      </div>
      <div className="layer-list">
        {LAYER_META.map((l) => (
          <label key={l.key} className="layer-row">
            <input type="checkbox" checked={layers[l.key]} onChange={() => toggle(l.key)} />
            <span className="switch" />
            <span className="layer-text">
              <b>{l.label}</b>
              <small>{l.hint}</small>
            </span>
          </label>
        ))}
      </div>
      <div className="row-btns">
        <button onClick={() => { setLayer('roofs', false); setLayer('buildings', true) }}><Icon name="cut" /> Cutaway</button>
        <button onClick={() => LAYER_META.forEach((l) => setLayer(l.key, !['labels', 'dimensions'].includes(l.key)))}>Reset</button>
      </div>
      <div className="quality">
        <span>Live animation</span>
        <div className="seg small">
          <button className={live ? 'on' : ''} onClick={() => setLive(true)}>On</button>
          <button className={!live ? 'on' : ''} onClick={() => setLive(false)}>Off</button>
        </div>
      </div>
      <div className="quality">
        <span>Render quality</span>
        <div className="seg small">
          <button className={quality === 'high' ? 'on' : ''} onClick={() => setQuality('high')}>High</button>
          <button className={quality === 'balanced' ? 'on' : ''} onClick={() => setQuality('balanced')}>Balanced</button>
        </div>
      </div>
    </aside>
  )
}

export function InfoPanel() {
  const selected = useStore((s) => s.selected)
  const select = useStore((s) => s.select)
  const goView = useStore((s) => s.goView)
  const setLayer = useStore((s) => s.setLayer)
  if (!selected) return null
  const f = FACILITIES[selected]
  return (
    <aside className="panel info-panel" style={{ ['--accent' as string]: f.accent }}>
      <div className="sheet-handle" />
      <div className="panel-head">
        <div>
          <span className="chip">{f.tag}</span>
          <h2>{f.name}</h2>
        </div>
        <button className="x" onClick={() => select(null)}><Icon name="close" /></button>
      </div>
      <p className="desc">{f.description}</p>
      <div className="info-actions">
        {f.interiorView && (
          <button className="primary" onClick={() => goView(f.interiorView!)}><Icon name="door" /> Interior view</button>
        )}
        <button onClick={() => goView(f.exteriorView)}><Icon name="eye" /> Exterior</button>
        {f.interiorView && (
          <button onClick={() => { setLayer('roofs', false); goView('bird') }}><Icon name="cut" /> Cutaway</button>
        )}
      </div>
      <h4>Key features</h4>
      <ul className="features">
        {f.features.map((x) => <li key={x}>{x}</li>)}
      </ul>
      <h4>Specification</h4>
      <table className="specs">
        <tbody>
          {f.specs.map(([k, v]) => (
            <tr key={k}><th>{k}</th><td>{v}</td></tr>
          ))}
        </tbody>
      </table>
    </aside>
  )
}

export function HelpPanel() {
  const open = useStore((s) => s.panels.help)
  const toggle = useStore((s) => s.togglePanel)
  if (!open) return null
  return (
    <div className="modal-scrim" onClick={() => toggle('help')}>
      <div className="panel help" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <h3>Controls</h3>
          <button className="x" onClick={() => toggle('help')}><Icon name="close" /></button>
        </div>
        <div className="help-grid">
          <div>
            <h4>Orbit mode</h4>
            <ul>
              <li><kbd>Left drag</kbd> rotate · <kbd>Right drag</kbd> pan</li>
              <li><kbd>Wheel</kbd> zoom (towards cursor)</li>
              <li>Touch: 1 finger rotate · 2 fingers pinch / pan</li>
              <li>Click a building or a marker for details</li>
            </ul>
          </div>
          <div>
            <h4>Walk mode</h4>
            <ul>
              <li><kbd>W A S D</kbd> move · <kbd>Shift</kbd> run</li>
              <li><kbd>Drag</kbd> look around · <kbd>Q / E</kbd> turn</li>
              <li>Walls are walk-through — step straight into any interior</li>
              <li>Tablet: use the on-screen pad</li>
            </ul>
          </div>
          <div>
            <h4>Drone mode</h4>
            <ul>
              <li><kbd>W A S D</kbd> fly · <kbd>Q / E</kbd> yaw · <kbd>Space / Shift</kbd> climb / descend</li>
              <li><kbd>Drag</kbd> or <kbd>wheel</kbd> tilt the gimbal · <kbd>1 2 3</kbd> Cine / Normal / Sport</li>
              <li><kbd>H</kbd> return home · <kbd>P</kbd> photo (PNG) · <kbd>Esc</kbd> land</li>
              <li>Phone: left stick climbs and turns, right stick flies</li>
            </ul>
          </div>
          <div>
            <h4>Drawings</h4>
            <ul>
              <li><b>Plan / Front / Side</b> use a long-lens near-orthographic camera and switch on labels + dimensions</li>
              <li>Layers panel → <b>Cutaway</b> removes roofs to read interiors from above</li>
            </ul>
          </div>
          <div>
            <h4>Tour &amp; Cinematic</h4>
            <ul>
              <li><b>Tour</b>: guided, captioned, ≈80 s</li>
              <li><b>Cinematic</b>: slow endless camera · <kbd>←</kbd> <kbd>→</kbd> moves · <kbd>Space</kbd> pause · <kbd>Esc</kbd> exit</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

/** On-screen walk pad for tablets + hint bar. */
export function WalkPad() {
  const nav = useStore((s) => s.nav)
  const setNav = useStore((s) => s.setNav)
  if (nav !== 'walk') return null
  const hold = (k: keyof typeof walkInput) => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); (walkInput[k] as number) = 1; kick() },
    onPointerUp: () => { (walkInput[k] as number) = 0 },
    onPointerLeave: () => { (walkInput[k] as number) = 0 },
    onPointerCancel: () => { (walkInput[k] as number) = 0 },
  })
  return (
    <div className="walkpad">
      <div className="walk-hint">
        <span className="desk">Walk mode · <kbd>WASD</kbd> move · drag to look · <kbd>Shift</kbd> run</span>
        <span className="touch">Drag to look · hold arrows to walk</span>
      </div>
      <div className="pad">
        <button {...hold('turnL')} aria-label="turn left"><Icon name="rotl" /></button>
        <button {...hold('f')} aria-label="forward"><Icon name="up" /></button>
        <button {...hold('turnR')} aria-label="turn right"><Icon name="rotr" /></button>
        <button {...hold('l')} aria-label="step left"><Icon name="left" /></button>
        <button {...hold('b')} aria-label="back"><Icon name="down" /></button>
        <button {...hold('r')} aria-label="step right"><Icon name="right" /></button>
      </div>
      <div className="pad-side">
        <button className={walkInput.run ? 'on' : ''} onClick={(e) => { walkInput.run = !walkInput.run; (e.currentTarget as HTMLElement).classList.toggle('on') }}><Icon name="run" /> Run</button>
        <button onClick={() => setNav('orbit')}>Exit</button>
      </div>
    </div>
  )
}

/** keeps demand-frameloop rendering while a pad button is held */
function kick() {
  window.dispatchEvent(new Event('drift-walk-kick'))
}
