import { useEffect, useRef, useState } from 'react'
import { CINE_MOVES } from '../config/cinematic'
import { cineClock } from '../scene/Cinematic'
import { useStore } from '../state/store'
import { Icon } from './Icon'

const SPEEDS = [0.5, 1, 2]

/** Minimal, auto-hiding controls for the slow cinematic view. */
export function CineOverlay() {
  const on = useStore((s) => s.nav === 'cine')
  const cine = useStore((s) => s.cine)
  const setCine = useStore((s) => s.setCine)
  const stop = useStore((s) => s.stopCine)
  const time = useStore((s) => s.time)
  const setTime = useStore((s) => s.setTime)
  const fade = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const [awake, setAwake] = useState(true)

  useEffect(() => {
    if (!on) return
    let raf = 0
    let idle: ReturnType<typeof setTimeout>
    const tick = () => {
      if (fade.current) fade.current.style.opacity = String(cineClock.fade)
      if (bar.current) bar.current.style.transform = `scaleX(${cineClock.progress})`
      raf = requestAnimationFrame(tick)
    }
    tick()
    const wake = () => {
      setAwake(true)
      clearTimeout(idle)
      idle = setTimeout(() => setAwake(false), 2600)
    }
    const key = (e: KeyboardEvent) => {
      wake()
      const st = useStore.getState()
      const n = CINE_MOVES.length
      if (e.key === 'Escape') st.stopCine()
      else if (e.key === ' ') { e.preventDefault(); st.setCine({ paused: !st.cine.paused }) }
      else if (e.key === 'ArrowRight') st.setCine({ move: (st.cine.move + 1) % n })
      else if (e.key === 'ArrowLeft') st.setCine({ move: (st.cine.move - 1 + n) % n })
    }
    wake()
    window.addEventListener('pointermove', wake)
    window.addEventListener('pointerdown', wake)
    window.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(idle)
      window.removeEventListener('pointermove', wake)
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', key)
    }
  }, [on])

  if (!on) return null
  const n = CINE_MOVES.length
  const m = CINE_MOVES[cine.move % n]
  return (
    <div className={`cine ${awake ? 'awake' : ''}`}>
      <div className="tour-fade" ref={fade} />
      {cine.letterbox && (
        <>
          <div className="letterbox top slim" />
          <div className="letterbox bottom slim" />
        </>
      )}
      <div className="cine-controls">
        <div className="cine-title">
          <span className="brand-mark small">DRIFT<i>/</i>HUB</span>
          <span className="cine-move">{m.name} · {cine.move + 1}/{n}</span>
          <div className="tour-progress cine-progress"><div ref={bar} /></div>
        </div>
        <div className="cine-buttons">
          <button onClick={() => setCine({ move: (cine.move - 1 + n) % n })} aria-label="Previous move"><Icon name="left" /></button>
          <button onClick={() => setCine({ paused: !cine.paused })} aria-label={cine.paused ? 'Play' : 'Pause'}><Icon name={cine.paused ? 'play' : 'pause'} /></button>
          <button onClick={() => setCine({ move: (cine.move + 1) % n })} aria-label="Next move"><Icon name="right" /></button>
          <div className="seg small cine-speed">
            {SPEEDS.map((s) => (
              <button key={s} className={cine.speed === s ? 'on' : ''} onClick={() => setCine({ speed: s })}>{s}×</button>
            ))}
          </div>
          <button className={cine.letterbox ? 'on' : ''} onClick={() => setCine({ letterbox: !cine.letterbox })} aria-label="Letterbox">2.39:1</button>
          <button onClick={() => setTime(time === 'day' ? 'night' : 'day')} aria-label="Day / night"><Icon name={time === 'day' ? 'sun' : 'moon'} /></button>
          <button onClick={stop} aria-label="Exit cinematic view"><Icon name="close" /> Exit</button>
        </div>
      </div>
    </div>
  )
}
