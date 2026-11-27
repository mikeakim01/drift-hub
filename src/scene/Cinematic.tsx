import * as THREE from 'three'
import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CINE_MOVES } from '../config/cinematic'
import { useStore } from '../state/store'
import { fovFor } from '../config/views'

/** Shared with the overlay (fade + progress), mutated per frame. */
export const cineClock = { t: 0, fade: 1, progress: 0 }

const FADE = 1.4
const v = new THREE.Vector3()
const look = new THREE.Vector3()
const smooth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10) // smootherstep: very soft in/out

/** Endless slow camera: eased drone moves with long cross-fades through black. */
export function CinematicPlayer() {
  const on = useStore((s) => s.nav === 'cine')
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const curves = useMemo(
    () => CINE_MOVES.map((m) => ({
      pos: new THREE.CatmullRomCurve3(m.pos.map((p) => new THREE.Vector3(...p)), false, 'centripetal'),
      look: new THREE.CatmullRomCurve3(m.look.map((p) => new THREE.Vector3(...p)), false, 'centripetal'),
    })),
    [],
  )
  useEffect(() => {
    if (on) {
      cineClock.t = 0
      invalidate()
    }
  }, [on, invalidate])
  // jumping to another move restarts its clock
  useEffect(
    () => useStore.subscribe((s, p) => {
      if (s.cine.move !== p.cine.move) cineClock.t = 0
    }),
    [],
  )

  useFrame((_, dt) => {
    if (!on) return
    const st = useStore.getState()
    const { move, speed, paused } = st.cine
    const m = CINE_MOVES[move % CINE_MOVES.length]
    const dur = m.dur / speed
    if (!paused) cineClock.t += Math.min(dt, 0.1)
    if (cineClock.t >= dur) {
      st.setCine({ move: (move + 1) % CINE_MOVES.length })
      cineClock.t = 0
    }
    const u = Math.min(1, cineClock.t / dur)
    const e = smooth(u)
    const c = curves[move % curves.length]
    c.pos.getPoint(e, v)
    c.look.getPoint(e, look)
    camera.position.copy(v)
    camera.lookAt(look)
    const fov = fovFor(m.fov, size.width / Math.max(1, size.height), 92)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = cineClock.t < 0.05 ? fov : camera.fov + (fov - camera.fov) * 0.05
      camera.updateProjectionMatrix()
    }
    const into = cineClock.t / FADE
    const out = (dur - cineClock.t) / FADE
    cineClock.fade = Math.max(0, 1 - Math.min(into, out, 1)) ** 1.5
    cineClock.progress = u
    invalidate()
  })
  return null
}
