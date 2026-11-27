import * as THREE from 'three'
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CameraControls } from '@react-three/drei'
import type CameraControlsImpl from 'camera-controls'
import { VIEWS, WALK_START, adaptView, fovFor } from '../config/views'
import { LAYOUT as L } from '../config/layout'
import { STANDARDS as S } from '../config/site'
import { useStore, cameraTelemetry } from '../state/store'

const fwd = new THREE.Vector3()

/** Orbit / zoom / pan with animated preset views (drei CameraControls). */
export function CameraRig() {
  const ref = useRef<CameraControlsImpl>(null)
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const invalidate = useThree((s) => s.invalidate)
  const view = useStore((s) => s.view)
  const nonce = useStore((s) => s.viewNonce)
  const nav = useStore((s) => s.nav)
  const targetFov = useRef(VIEWS.iso.fov)
  const size = useThree((s) => s.size)
  const portrait = size.width / Math.max(1, size.height) < 1.2
  const prevNav = useRef(nav)
  const first = useRef(true)
  const autoAnnot = useRef(false)

  // returning from walk mode: continue orbiting from where the walker stands
  useEffect(() => {
    const c = ref.current
    if (prevNav.current !== 'orbit' && nav === 'orbit' && c) {
      // remounted controls: continue from the walker's eye
      camera.getWorldDirection(fwd)
      const p = camera.position
      c.setLookAt(p.x, p.y, p.z, p.x + fwd.x * 6, p.y + fwd.y * 6, p.z + fwd.z * 6, false)
      targetFov.current = fovFor(55, size.width / Math.max(1, size.height))
    }
    prevNav.current = nav
  }, [nav, camera])

  // preset views
  useEffect(() => {
    const c = ref.current
    if (!c || nav !== 'orbit') return
    const v = VIEWS[view]
    const fit = adaptView(v, size.width / Math.max(1, size.height))
    targetFov.current = fit.fov
    // drawings switch annotations on; leaving a drawing restores them
    const st = useStore.getState()
    if (v.annotate) {
      if (!st.layers.labels || !st.layers.dimensions) autoAnnot.current = true
      st.setLayer('labels', true)
      st.setLayer('dimensions', true)
    } else if (autoAnnot.current) {
      st.setLayer('labels', false)
      st.setLayer('dimensions', false)
      autoAnnot.current = false
    }
    if (first.current) {
      camera.fov = fit.fov
      camera.updateProjectionMatrix()
    }
    c.setLookAt(...fit.pos, ...fit.target, !first.current)
    first.current = false
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    // re-frame when the device rotates between portrait and landscape
  }, [view, nonce, portrait])

  useFrame(() => {
    if (Math.abs(camera.fov - targetFov.current) > 0.05) {
      camera.fov += (targetFov.current - camera.fov) * 0.12
      camera.updateProjectionMatrix()
      invalidate()
    }
    cameraTelemetry.x = camera.position.x
    cameraTelemetry.z = camera.position.z
    camera.getWorldDirection(fwd)
    cameraTelemetry.yaw = Math.atan2(fwd.x, -fwd.z)
  })

  if (nav !== 'orbit') return null
  return (
    <CameraControls
      ref={ref}
      makeDefault
      minDistance={0.4}
      maxDistance={420}
      maxPolarAngle={Math.PI / 2}
      smoothTime={0.55}
      draggingSmoothTime={0.12}
      dollyToCursor
      dollySpeed={0.6}
    />
  )
}

/** Shared input state for the on-screen walk pad (tablet). */
export const walkInput = { f: 0, b: 0, l: 0, r: 0, run: false, turnL: 0, turnR: 0 }

/**
 * First-person walk: drag to look, WASD / arrows to move, Shift to run.
 * Walls are walk-through so every interior can be entered directly;
 * movement is bounded to the plot + street frontage.
 */
export function WalkControls() {
  const { camera, gl, invalidate, size } = useThree()
  const cam = camera as THREE.PerspectiveCamera
  const aspect = size.width / Math.max(1, size.height)
  const keys = useRef(new Set<string>())
  const yaw = useRef(WALK_START.yaw)
  const pitch = useRef(-0.05)
  const drag = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    // start at the gate unless we are already near eye level inside the site
    const p = cam.position
    const inside = p.y < 3 && Math.abs(p.x) < L.width / 2 + 2 && p.z < L.site.z1 + 12 && p.z > L.site.z0
    if (inside) {
      cam.getWorldDirection(fwd)
      yaw.current = Math.atan2(-fwd.x, -fwd.z)
      p.y = S.eyeHeight + 0.15
    } else {
      p.set(...WALK_START.pos)
      yaw.current = WALK_START.yaw
    }
    cam.fov = fovFor(70, aspect, 95)
    cam.updateProjectionMatrix()
    const el = gl.domElement
    const down = (e: PointerEvent) => {
      drag.current = { x: e.clientX, y: e.clientY }
      el.setPointerCapture?.(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!drag.current) return
      const dx = e.clientX - drag.current.x
      const dy = e.clientY - drag.current.y
      drag.current = { x: e.clientX, y: e.clientY }
      yaw.current -= dx * 0.0042
      pitch.current = THREE.MathUtils.clamp(pitch.current - dy * 0.0035, -1.2, 1.2)
      invalidate()
    }
    const up = () => (drag.current = null)
    const kd = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      keys.current.add(e.code)
      invalidate()
    }
    const ku = (e: KeyboardEvent) => keys.current.delete(e.code)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    const kick = () => invalidate()
    window.addEventListener('drift-walk-kick', kick)
    invalidate()
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
      window.removeEventListener('drift-walk-kick', kick)
      keys.current.clear()
    }
  }, [cam, gl, invalidate, aspect])

  useFrame((_, dt) => {
    const k = keys.current
    const d = Math.min(dt, 0.05)
    const f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) + walkInput.f - walkInput.b
    const s = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0) + walkInput.r - walkInput.l
    const turn = (k.has('ArrowLeft') || k.has('KeyQ') ? 1 : 0) - (k.has('ArrowRight') || k.has('KeyE') ? 1 : 0) + walkInput.turnL - walkInput.turnR
    const run = k.has('ShiftLeft') || k.has('ShiftRight') || walkInput.run
    const speed = (run ? 4.2 : 1.6) * d
    yaw.current += turn * 1.6 * d
    const sy = Math.sin(yaw.current), cy = Math.cos(yaw.current)
    // forward = (-sin yaw, -cos yaw); right = (cos yaw, -sin yaw)
    cam.position.x += (-sy * f + cy * s) * speed
    cam.position.z += (-cy * f - sy * s) * speed
    cam.position.x = THREE.MathUtils.clamp(cam.position.x, L.site.x0 - 6, L.site.x1 + 6)
    cam.position.z = THREE.MathUtils.clamp(cam.position.z, L.site.z0 + 0.4, L.street.z1 + 2)
    cam.position.y = S.eyeHeight + 0.15
    cam.rotation.set(pitch.current, yaw.current, 0, 'YXZ')
    if (f || s || turn) invalidate()
  })
  return null
}
