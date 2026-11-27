import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useStore } from '../state/store'

/** Shared animation clock (seconds) for walkers, the drift car and the tour. */
export const liveClock = { t: 0, dt: 0 }

/**
 * The canvas renders on demand. While "Live" (or a tour) is on, this keeps
 * frames coming and advances the shared clock; otherwise the scene idles.
 */
export function LiveTicker() {
  const live = useStore((s) => s.live)
  const touring = useStore((s) => s.nav === 'tour' || s.nav === 'cine')
  const invalidate = useThree((s) => s.invalidate)
  const on = live || touring
  useEffect(() => {
    if (on) invalidate()
  }, [on, invalidate])
  useFrame((_, dt) => {
    liveClock.dt = 0
    if (!on) return
    const step = Math.min(dt, 0.1)
    liveClock.dt = step
    liveClock.t += step
    invalidate()
  })
  return null
}
