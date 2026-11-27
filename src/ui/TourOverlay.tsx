import { useEffect, useRef } from 'react'
import { SHOTS, TOUR_LENGTH } from '../config/tour'
import { tourClock } from '../scene/Tour'
import { useStore } from '../state/store'
import { Icon } from './Icon'

/** Letterbox, captions, fades and transport controls for the cinematic tour. */
export function TourOverlay() {
  const touring = useStore((s) => s.nav === 'tour')
  const shot = useStore((s) => s.tour.shot)
  const paused = useStore((s) => s.tour.paused)
  const stop = useStore((s) => s.stopTour)
  const pause = useStore((s) => s.toggleTourPause)
  const bar = useRef<HTMLDivElement>(null)
  const fade = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!touring) return
    let raf = 0
    const tick = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, tourClock.t / TOUR_LENGTH)})`
      if (fade.current) fade.current.style.opacity = String(tourClock.fade)
      raf = requestAnimationFrame(tick)
    }
    tick()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stop()
      if (e.key === ' ') { e.preventDefault(); pause() }
    }
    window.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', key)
    }
  }, [touring, stop, pause])

  if (!touring) return null
  const s = SHOTS[shot]
  return (
    <div className="tour">
      <div className="tour-fade" ref={fade} />
      <div className="letterbox top" />
      <div className="letterbox bottom" />
      <div className="tour-caption" key={shot}>
        <span className="tour-count">{String(shot + 1).padStart(2, '0')} / {String(SHOTS.length).padStart(2, '0')}</span>
        <h2 className={s.title.length > 18 ? 'long' : ''}>{s.title}</h2>
        <p>{s.sub}</p>
      </div>
      <div className="tour-controls">
        <button onClick={pause} aria-label={paused ? 'Play' : 'Pause'}>
          <Icon name={paused ? 'play' : 'pause'} /> {paused ? 'Play' : 'Pause'}
        </button>
        <div className="tour-progress"><div ref={bar} /></div>
        <button onClick={stop} aria-label="Exit tour"><Icon name="close" /> Exit</button>
      </div>
    </div>
  )
}
