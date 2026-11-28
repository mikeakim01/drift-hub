import * as THREE from 'three'
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { fovFor } from '../config/views'
import { LAYOUT as L, rcx, rcz } from '../config/layout'
import { useStore, type DroneSpeed } from '../state/store'

/** Flight envelope per speed mode: max horizontal / vertical speed (m/s), yaw rate (rad/s), response. */
export const DRONE_MODES: Record<DroneSpeed, { h: number; v: number; yaw: number; resp: number; label: string }> = {
  cine: { h: 3, v: 1.5, yaw: 0.5, resp: 1.4, label: 'Cine' },
  normal: { h: 8, v: 3, yaw: 0.9, resp: 2.4, label: 'Normal' },
  sport: { h: 18, v: 5, yaw: 1.5, resp: 3.6, label: 'Sport' },
}

const MAX_ALT = 120
const MIN_ALT = 0.5
const RANGE = 150

/** Take-off / home point: the pavement in front of the pedestrian gate. */
export const DRONE_HOME = new THREE.Vector3(rcx(L.pedestrianSpine), 0.6, L.site.z1 + 1.3)
const SITE_C = new THREE.Vector3(0, 0, rcz(L.site))

/** Virtual sticks (mode 2): left = throttle (y) + yaw (x); right = pitch (y) + roll (x). Range −1…1. */
export const droneInput = { lx: 0, ly: 0, rx: 0, ry: 0 }

/** Live flight data for the HUD (read by requestAnimationFrame, never React state). */
export const droneTelemetry = { alt: 0, hs: 0, vs: 0, dist: 0, heading: 0, gimbal: 0, home: false, autoLabel: '', flash: 0 }

/** Ask the drone to fly home / take a photo from UI buttons. */
export const droneCommand = { home: 0, photo: 0 }

const v3 = new THREE.Vector3()
const dir = new THREE.Vector3()

interface Auto { from: THREE.Vector3; to: THREE.Vector3; yaw0: number; yaw1: number; p0: number; p1: number; t: number; dur: number; label: string }

/**
 * Drone mode: a free-flying camera with inertia, banking and a stabilised
 * gimbal. Keyboard: W/S/A/D fly, Q/E yaw, Space/Shift climb/descend,
 * drag or wheel to tilt the gimbal, 1/2/3 speed modes, H return home,
 * P photo, Esc exit. Touch: two on-screen sticks.
 */
export function DroneControls() {
  const { camera, gl, invalidate, size } = useThree()
  const cam = camera as THREE.PerspectiveCamera
  const aspect = size.width / Math.max(1, size.height)
  const keys = useRef(new Set<string>())
  const yaw = useRef(0)
  const pitch = useRef(-0.35)
  const roll = useRef(0)
  const vel = useRef(new THREE.Vector3())
  const yawRate = useRef(0)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const auto = useRef<Auto | null>(null)
  const cmd = useRef({ home: droneCommand.home, photo: droneCommand.photo })

  const flyTo = (to: THREE.Vector3, yaw1: number, p1: number, dur: number, label: string) => {
    auto.current = { from: cam.position.clone(), to: to.clone(), yaw0: yaw.current, yaw1, p0: pitch.current, p1, t: 0, dur, label }
    vel.current.set(0, 0, 0)
    invalidate()
  }

  useEffect(() => {
    cam.getWorldDirection(dir)
    yaw.current = Math.atan2(-dir.x, -dir.z)
    pitch.current = THREE.MathUtils.clamp(Math.asin(dir.y), -1.5, 0.35)
    cam.fov = fovFor(62, aspect, 95)
    cam.updateProjectionMatrix()
    // on the ground (e.g. coming from walk mode): take off where we stand
    if (cam.position.y < 3) flyTo(new THREE.Vector3(cam.position.x, 9, cam.position.z), yaw.current, -0.32, 3.2, 'Taking off…')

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
      auto.current = null
      yaw.current -= dx * 0.0038
      pitch.current = THREE.MathUtils.clamp(pitch.current - dy * 0.003, -1.55, 0.35)
      invalidate()
    }
    const up = () => (drag.current = null)
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      pitch.current = THREE.MathUtils.clamp(pitch.current - e.deltaY * 0.0012, -1.55, 0.35)
      invalidate()
    }
    const kd = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      const st = useStore.getState()
      if (e.code === 'Escape') return st.setNav('orbit')
      if (e.code === 'Digit1') st.setDroneSpeed('cine')
      if (e.code === 'Digit2') st.setDroneSpeed('normal')
      if (e.code === 'Digit3') st.setDroneSpeed('sport')
      if (e.code === 'KeyH') droneCommand.home++
      if (e.code === 'KeyP') droneCommand.photo++
      if (e.code === 'Space') e.preventDefault()
      keys.current.add(e.code)
      invalidate()
    }
    const ku = (e: KeyboardEvent) => keys.current.delete(e.code)
    const kick = () => invalidate()
    el.addEventListener('pointerdown', down)
    el.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    window.addEventListener('drift-drone-kick', kick)
    invalidate()
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('wheel', wheel)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
      window.removeEventListener('drift-drone-kick', kick)
      keys.current.clear()
      Object.assign(droneInput, { lx: 0, ly: 0, rx: 0, ry: 0 })
      cam.rotation.z = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cam, gl, invalidate])

  useEffect(() => {
    cam.fov = fovFor(62, aspect, 95)
    cam.updateProjectionMatrix()
  }, [aspect, cam])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const k = keys.current
    const mode = DRONE_MODES[useStore.getState().droneSpeed]

    // UI commands
    if (droneCommand.home !== cmd.current.home) {
      cmd.current.home = droneCommand.home
      const look = Math.atan2(-(SITE_C.x - DRONE_HOME.x), -(SITE_C.z - DRONE_HOME.z))
      const d = cam.position.distanceTo(DRONE_HOME)
      // climb out, then come home along a gentle arc (simple eased path)
      flyTo(new THREE.Vector3(DRONE_HOME.x, 7, DRONE_HOME.z + 4), look, -0.35, THREE.MathUtils.clamp(d / 9, 2.5, 9), 'Returning home…')
    }
    if (droneCommand.photo !== cmd.current.photo) {
      cmd.current.photo = droneCommand.photo
      takePhoto(gl.domElement)
      droneTelemetry.flash = performance.now()
    }

    // stick + key inputs (−1…1)
    const fwdIn = THREE.MathUtils.clamp((k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) + droneInput.ry, -1, 1)
    const rightIn = THREE.MathUtils.clamp((k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0) + droneInput.rx, -1, 1)
    const upIn = THREE.MathUtils.clamp((k.has('Space') || k.has('KeyR') ? 1 : 0) - (k.has('ShiftLeft') || k.has('ShiftRight') || k.has('KeyF') ? 1 : 0) + droneInput.ly, -1, 1)
    const yawIn = THREE.MathUtils.clamp((k.has('KeyQ') || k.has('ArrowLeft') ? 1 : 0) - (k.has('KeyE') || k.has('ArrowRight') ? 1 : 0) - droneInput.lx, -1, 1)
    const anyInput = fwdIn || rightIn || upIn || yawIn

    if (auto.current && anyInput) auto.current = null
    const a = auto.current
    if (a) {
      a.t = Math.min(1, a.t + dt / a.dur)
      const e = a.t * a.t * (3 - 2 * a.t)
      cam.position.lerpVectors(a.from, a.to, e)
      // lift in the middle of a long trip so we clear the roofs
      cam.position.y += Math.sin(e * Math.PI) * Math.min(14, a.from.distanceTo(a.to) * 0.25)
      let dy = a.yaw1 - a.yaw0
      dy = Math.atan2(Math.sin(dy), Math.cos(dy))
      yaw.current = a.yaw0 + dy * e
      pitch.current = a.p0 + (a.p1 - a.p0) * e
      vel.current.set(0, 0, 0)
      if (a.t >= 1) auto.current = null
    } else {
      // target velocity in world space from body-frame inputs
      const sy = Math.sin(yaw.current), cy = Math.cos(yaw.current)
      const tx = (-sy * fwdIn + cy * rightIn) * mode.h
      const tz = (-cy * fwdIn - sy * rightIn) * mode.h
      const ty = upIn * mode.v
      const r = 1 - Math.exp(-dt * mode.resp)
      vel.current.x += (tx - vel.current.x) * r
      vel.current.z += (tz - vel.current.z) * r
      vel.current.y += (ty - vel.current.y) * (1 - Math.exp(-dt * mode.resp * 1.6))
      yawRate.current += (yawIn * mode.yaw - yawRate.current) * (1 - Math.exp(-dt * mode.resp * 1.8))
      yaw.current += yawRate.current * dt
      cam.position.addScaledVector(vel.current, dt)
      // envelope: ground, ceiling, range
      if (cam.position.y < MIN_ALT) { cam.position.y = MIN_ALT; vel.current.y = Math.max(0, vel.current.y) }
      if (cam.position.y > MAX_ALT) { cam.position.y = MAX_ALT; vel.current.y = Math.min(0, vel.current.y) }
      v3.set(cam.position.x - SITE_C.x, 0, cam.position.z - SITE_C.z)
      if (v3.length() > RANGE) {
        v3.setLength(RANGE)
        cam.position.x = SITE_C.x + v3.x
        cam.position.z = SITE_C.z + v3.z
      }
    }

    // bank into lateral motion (body frame)
    const sy = Math.sin(yaw.current), cy = Math.cos(yaw.current)
    const lat = vel.current.x * cy - vel.current.z * sy
    roll.current += (-lat / DRONE_MODES.sport.h * 0.12 - roll.current) * (1 - Math.exp(-dt * 4))
    cam.rotation.set(pitch.current, yaw.current, roll.current, 'YXZ')

    // telemetry
    const hs = Math.hypot(vel.current.x, vel.current.z)
    droneTelemetry.alt = cam.position.y
    droneTelemetry.hs = a ? 0 : hs
    droneTelemetry.vs = a ? 0 : vel.current.y
    droneTelemetry.dist = Math.hypot(cam.position.x - DRONE_HOME.x, cam.position.z - DRONE_HOME.z)
    droneTelemetry.heading = ((((-yaw.current * 180) / Math.PI) % 360) + 360) % 360
    droneTelemetry.gimbal = (pitch.current * 180) / Math.PI
    droneTelemetry.home = !!a
    droneTelemetry.autoLabel = a ? a.label : droneTelemetry.autoLabel

    if (a || anyInput || hs > 0.02 || Math.abs(vel.current.y) > 0.02 || Math.abs(yawRate.current) > 0.002 || Math.abs(roll.current) > 0.0005) invalidate()
  })
  return null
}

/** Save the current frame as a PNG (the canvas keeps its drawing buffer). */
function takePhoto(canvas: HTMLCanvasElement) {
  const t = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  const filename = `drift-hub-drone-${t.getFullYear()}${p(t.getMonth() + 1)}${p(t.getDate())}-${p(t.getHours())}${p(t.getMinutes())}${p(t.getSeconds())}.png`
  canvas.toBlob(async (blob) => {
    if (!blob) return
    // Inside the claude.ai artifact viewer, files go through its downloads capability.
    const host = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude
    if (host?.use) {
      try {
        const dl = (await host.use('downloads')) as { save: (r: { filename: string; data: Blob }) => Promise<unknown> } | null
        if (dl) {
          await dl.save({ filename, data: blob }).catch(() => {})
          return
        }
      } catch {
        /* fall through to a plain download */
      }
    }
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  }, 'image/png')
}
