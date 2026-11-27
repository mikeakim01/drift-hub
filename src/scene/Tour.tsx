import * as THREE from 'three'
import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { SHOTS, TOUR_LENGTH } from '../config/tour'
import { useStore } from '../state/store'
import { fovFor } from '../config/views'

/** Playback position, read by the overlay for its progress bar and fades. */
export const tourClock = { t: 0, fade: 1 }

const v = new THREE.Vector3()
const look = new THREE.Vector3()
const ease = (u: number) => {
  const s = u * u * (3 - 2 * u)
  return u * 0.55 + s * 0.45
}

/** Drives the camera along the scripted shots while nav === 'tour'. */
export function TourPlayer() {
  const touring = useStore((s) => s.nav === 'tour')
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const curves = useMemo(
    () =>
      SHOTS.map((s) => ({
        pos: new THREE.CatmullRomCurve3(s.pos.map((p) => new THREE.Vector3(...p)), false, 'centripetal'),
        look: new THREE.CatmullRomCurve3(s.look.map((p) => new THREE.Vector3(...p)), false, 'centripetal'),
        start: 0,
      })),
    [],
  )
  useMemo(() => {
    let t = 0
    curves.forEach((c, i) => {
      c.start = t
      t += SHOTS[i].dur
    })
  }, [curves])

  useEffect(() => {
    if (touring) {
      tourClock.t = 0
      invalidate()
    }
  }, [touring, invalidate])

  useFrame((_, dt) => {
    if (!touring) return
    const st = useStore.getState()
    if (!st.tour.paused) tourClock.t += Math.min(dt, 0.1)
    if (tourClock.t >= TOUR_LENGTH) {
      st.stopTour()
      return
    }
    let i = curves.length - 1
    while (i > 0 && tourClock.t < curves[i].start) i--
    const shot = SHOTS[i]
    const u = Math.min(1, (tourClock.t - curves[i].start) / shot.dur)
    if (i !== st.tour.shot) st.setTourShot(i)
    if (shot.time && st.time !== shot.time) st.setTime(shot.time)
    const e = ease(u)
    curves[i].pos.getPoint(e, v)
    camera.position.copy(v)
    curves[i].look.getPoint(e, look)
    camera.lookAt(look)
    const fov = fovFor(shot.fov, size.width / Math.max(1, size.height), 92)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = u < 0.05 ? fov : camera.fov + (fov - camera.fov) * 0.2
      camera.updateProjectionMatrix()
    }
    const into = (tourClock.t - curves[i].start) / 0.45
    const out = (curves[i].start + shot.dur - tourClock.t) / 0.35
    tourClock.fade = Math.max(0, 1 - Math.min(into, out, 1))
    invalidate()
  })
  return null
}
