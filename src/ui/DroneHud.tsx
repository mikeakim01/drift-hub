import { useEffect, useRef } from 'react'
import { useStore, IS_MOBILE } from '../state/store'
import { droneInput, droneTelemetry, droneCommand, DRONE_MODES } from '../scene/Drone'
import { Icon } from './Icon'

const PX_PER_DEG = 3
const CARD = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']

/** Drone flight display: compass, telemetry, gimbal, sticks and controls. */
export function DroneHud() {
  const on = useStore((s) => s.nav === 'drone')
  const speed = useStore((s) => s.droneSpeed)
  const setSpeed = useStore((s) => s.setDroneSpeed)
  const setNav = useStore((s) => s.setNav)
  const tape = useRef<HTMLDivElement>(null)
  const hdg = useRef<HTMLSpanElement>(null)
  const alt = useRef<HTMLElement>(null)
  const dist = useRef<HTMLElement>(null)
  const hs = useRef<HTMLElement>(null)
  const vs = useRef<HTMLElement>(null)
  const gim = useRef<HTMLDivElement>(null)
  const gimTxt = useRef<HTMLSpanElement>(null)
  const flash = useRef<HTMLDivElement>(null)
  const status = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!on) return
    let raf = 0
    const tick = () => {
      const t = droneTelemetry
      if (tape.current) tape.current.style.transform = `translateX(${-(t.heading + 360) * PX_PER_DEG}px)`
      if (hdg.current) hdg.current.textContent = `${Math.round(t.heading).toString().padStart(3, '0')}°`
      if (alt.current) alt.current.textContent = t.alt.toFixed(1)
      if (dist.current) dist.current.textContent = t.dist.toFixed(0)
      if (hs.current) hs.current.textContent = t.hs.toFixed(1)
      if (vs.current) vs.current.textContent = (t.vs >= 0 ? '+' : '') + t.vs.toFixed(1)
      if (gim.current) gim.current.style.top = `${Math.min(100, Math.max(0, (-t.gimbal / 90) * 100))}%`
      if (gimTxt.current) gimTxt.current.textContent = `${Math.round(t.gimbal)}°`
      if (flash.current) flash.current.style.opacity = String(Math.max(0, 1 - (performance.now() - t.flash) / 350))
      if (status.current) {
        status.current.classList.toggle('show', t.home)
        if (t.home && status.current.textContent !== t.autoLabel) status.current.textContent = t.autoLabel
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [on])

  if (!on) return null
  // compass tape: three turns so we can slide continuously
  const ticks = []
  for (let d = 0; d < 360 * 3; d += 15) {
    const deg = d % 360
    const major = deg % 45 === 0
    ticks.push(
      <span key={d} className={`tk ${major ? 'major' : ''}`} style={{ left: d * PX_PER_DEG }}>
        {major ? CARD[deg / 45] : deg % 30 === 0 ? deg : ''}
      </span>,
    )
  }

  return (
    <div className="drone-hud">
      <div className="dh-flash" ref={flash} />
      <div className="dh-compass">
        <div className="dh-tape" ref={tape}>{ticks}</div>
        <div className="dh-caret" />
        <span className="dh-hdg" ref={hdg}>000°</span>
      </div>
      <div className="dh-status" ref={status}>Returning home…</div>
      <div className="dh-reticle"><i /><i /><i /><i /></div>
      <div className="dh-gimbal" title="Gimbal tilt">
        <span className="g0">0°</span>
        <div className="bar"><div className="mark" ref={gim} /></div>
        <span className="g90">−90°</span>
        <span className="gv" ref={gimTxt}>0°</span>
      </div>

      <div className="dh-bottom">
        <div className="dh-tele">
          <div><small>ALT</small><b ref={alt}>0.0</b><em>m</em></div>
          <div><small>DIST</small><b ref={dist}>0</b><em>m</em></div>
          <div><small>H.S</small><b ref={hs}>0.0</b><em>m/s</em></div>
          <div><small>V.S</small><b ref={vs}>0.0</b><em>m/s</em></div>
        </div>
        <div className="dh-ctrls">
          <div className="seg small dh-speed">
            {(Object.keys(DRONE_MODES) as (keyof typeof DRONE_MODES)[]).map((k) => (
              <button key={k} className={speed === k ? 'on' : ''} onClick={() => setSpeed(k)}>{DRONE_MODES[k].label}</button>
            ))}
          </div>
          <button className="dh-btn" onClick={() => { droneCommand.home++; kick() }} title="Return home (H)"><Icon name="home" /> <span>Home</span></button>
          <button className="dh-btn" onClick={() => { droneCommand.photo++; kick() }} title="Take photo (P)"><Icon name="camera" /> <span>Photo</span></button>
          <button className="dh-btn exit" onClick={() => setNav('orbit')} title="Exit drone (Esc)"><span>Exit</span></button>
        </div>
        {!IS_MOBILE && (
          <div className="dh-keys">
            <kbd>W A S D</kbd> fly · <kbd>Q</kbd>/<kbd>E</kbd> yaw · <kbd>Space</kbd>/<kbd>Shift</kbd> up/down · drag or wheel: tilt · <kbd>1 2 3</kbd> speed · <kbd>H</kbd> home · <kbd>P</kbd> photo · <kbd>Esc</kbd> exit
          </div>
        )}
      </div>

      <Stick side="left" label="ALT · YAW" onMove={(x, y) => { droneInput.lx = x; droneInput.ly = y }} />
      <Stick side="right" label="FLY" onMove={(x, y) => { droneInput.rx = x; droneInput.ry = y }} />
    </div>
  )
}

/** Virtual thumbstick. Reports −1…1 on both axes (up = +y) and springs back on release. */
function Stick({ side, label, onMove }: { side: 'left' | 'right'; label: string; onMove: (x: number, y: number) => void }) {
  const base = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  const active = useRef<number | null>(null)

  const set = (x: number, y: number) => {
    onMove(x, y)
    if (knob.current) knob.current.style.transform = `translate(${x * 34}px, ${-y * 34}px)`
    kick()
  }
  const fromEvent = (e: React.PointerEvent) => {
    const r = base.current!.getBoundingClientRect()
    const R = r.width / 2
    let x = (e.clientX - (r.left + R)) / (R * 0.62)
    let y = -(e.clientY - (r.top + R)) / (R * 0.62)
    const m = Math.hypot(x, y)
    if (m > 1) { x /= m; y /= m }
    // small dead zone so a resting thumb does not drift
    const dz = (v: number) => (Math.abs(v) < 0.08 ? 0 : v)
    set(dz(x), dz(y))
  }
  return (
    <div
      className={`dh-stick ${side}`}
      ref={base}
      onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); active.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); fromEvent(e) }}
      onPointerMove={(e) => { if (active.current === e.pointerId) fromEvent(e) }}
      onPointerUp={() => { active.current = null; set(0, 0) }}
      onPointerCancel={() => { active.current = null; set(0, 0) }}
    >
      <div className="ring" />
      <div className="knob" ref={knob} />
      <span>{label}</span>
    </div>
  )
}

function kick() {
  window.dispatchEvent(new Event('drift-drone-kick'))
}
