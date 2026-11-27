import * as THREE from 'three'
import { memo, useMemo } from 'react'
import { M, carPaint } from '../materials/materials'
import { VEHICLE_SIZES, type VehicleType } from '../config/site'
import { Box } from '../components/primitives'

/**
 * Procedural passenger vehicle at true scale. Local +X = front.
 * Body: side-profile extrusion with wheel arches; glasshouse: tinted extrusion
 * with tumblehome; body-coloured roof cap; separate tyres + rims; lamps.
 */

interface Profile {
  bottom: number
  belt: number
  roof: number
  wheelR: number
  wheelbase: number
  frontOverhang: number
  /** greenhouse x positions (from rear): windshield base, roof front, roof rear, backlight base */
  gh: [number, number, number, number]
  /** hood front height, trunk height */
  hood: number
  tail: number
}

const PROFILES: Record<VehicleType, Profile> = {
  sedan: { bottom: 0.3, belt: 0.98, roof: 1.44, wheelR: 0.33, wheelbase: 2.82, frontOverhang: 0.92, gh: [0.95, 0.2, -0.92, -1.7], hood: 0.8, tail: 0.95 },
  suv: { bottom: 0.38, belt: 1.12, roof: 1.74, wheelR: 0.37, wheelbase: 2.85, frontOverhang: 0.92, gh: [1.05, 0.45, -1.75, -2.2], hood: 0.98, tail: 1.08 },
  hatch: { bottom: 0.3, belt: 0.98, roof: 1.48, wheelR: 0.32, wheelbase: 2.62, frontOverhang: 0.82, gh: [0.85, 0.15, -1.45, -1.88], hood: 0.8, tail: 1.0 },
}

const geoCache = new Map<VehicleType, { body: THREE.BufferGeometry; glass: THREE.BufferGeometry; tire: THREE.BufferGeometry; rim: THREE.BufferGeometry }>()

function buildGeos(type: VehicleType) {
  const hit = geoCache.get(type)
  if (hit) return hit
  const { length: Lg, width: W } = VEHICLE_SIZES[type]
  const p = PROFILES[type]
  const hl = Lg / 2
  const fx = hl - p.frontOverhang // front axle
  const rx = fx - p.wheelbase // rear axle
  const ar = p.wheelR + 0.07 // arch radius
  const bev = 0.07

  // ---- lower body profile (x along length, y up), CCW ----
  const s = new THREE.Shape()
  const b = p.bottom
  s.moveTo(-hl + 0.12, b)
  s.lineTo(rx - ar, b)
  s.absarc(rx, p.wheelR, ar, Math.PI, 0, true)
  s.lineTo(fx - ar, b)
  s.absarc(fx, p.wheelR, ar, Math.PI, 0, true)
  s.lineTo(hl - 0.1, b)
  s.quadraticCurveTo(hl + 0.02, b + 0.05, hl, b + 0.28)
  s.lineTo(hl - 0.08, p.hood)
  s.quadraticCurveTo(hl - 0.6, p.hood + 0.08, p.gh[0] + 0.05, p.belt)
  s.lineTo(p.gh[3] - 0.05, p.belt)
  s.quadraticCurveTo(-hl + 0.25, p.tail + 0.02, -hl + 0.04, p.tail - 0.05)
  s.lineTo(-hl, b + 0.25)
  s.quadraticCurveTo(-hl, b, -hl + 0.12, b)
  const body = new THREE.ExtrudeGeometry(s, { depth: W - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: 0.05, bevelSegments: 3, curveSegments: 10 })
  body.translate(0, 0, -(W - bev * 2) / 2)

  // ---- glasshouse ----
  const g = new THREE.Shape()
  const [ws, rf, rr, bl] = p.gh
  g.moveTo(ws, p.belt - 0.02)
  g.lineTo(rf, p.roof - 0.03)
  g.lineTo(rr, p.roof - 0.03)
  g.lineTo(bl, p.belt - 0.02)
  g.closePath()
  const gw = W - 0.22
  const glass = new THREE.ExtrudeGeometry(g, { depth: gw - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 })
  glass.translate(0, 0, -(gw - 0.08) / 2)

  const tire = new THREE.CylinderGeometry(p.wheelR, p.wheelR, 0.23, 28)
  tire.rotateX(Math.PI / 2)
  const rim = new THREE.CylinderGeometry(p.wheelR * 0.66, p.wheelR * 0.66, 0.235, 10)
  rim.rotateX(Math.PI / 2)
  const out = { body, glass, tire, rim }
  geoCache.set(type, out)
  return out
}

export interface VehicleProps {
  type?: VehicleType
  color?: string
  pos: [number, number, number]
  rotY?: number
  lightsOn?: boolean
  darkRims?: boolean
}

export const Vehicle = memo(function Vehicle({ type = 'sedan', color = '#9aa0a6', pos, rotY = 0, darkRims }: VehicleProps) {
  const geos = buildGeos(type)
  const p = PROFILES[type]
  const { length: Lg, width: W } = VEHICLE_SIZES[type]
  const paint = useMemo(() => carPaint(color), [color])
  const hl = Lg / 2
  const fx = hl - p.frontOverhang
  const rx = fx - p.wheelbase
  const wz = W / 2 - 0.13
  const rimM = darkRims ? M.rimDark : M.rim
  // roof cap spans the flat roof between roof-front and roof-rear
  const roofLen = p.gh[1] - p.gh[2] + 0.1
  const roofCx = (p.gh[1] + p.gh[2]) / 2
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh geometry={geos.body} material={paint} castShadow receiveShadow />
      <mesh geometry={geos.glass} material={M.carGlass} castShadow />
      <Box size={[roofLen, 0.05, W - 0.26]} pos={[roofCx, p.roof + 0.005, 0]} m={paint} />
      {/* wheels */}
      {[rx, fx].map((x) =>
        [-wz, wz].map((z) => (
          <group key={`${x}${z}`} position={[x, p.wheelR, z]}>
            <mesh geometry={geos.tire} material={M.tire} castShadow />
            <mesh geometry={geos.rim} material={rimM} />
          </group>
        )),
      )}
      {/* lamps, grille, mirrors */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Box size={[0.06, 0.1, 0.38]} pos={[hl - 0.07, p.hood - 0.12, sd * (W / 2 - 0.3)]} m="headlight" cast={false} />
          <Box size={[0.06, 0.1, 0.4]} pos={[-hl + 0.04, p.tail - 0.14, sd * (W / 2 - 0.28)]} m="taillight" cast={false} />
          <Box size={[0.18, 0.1, 0.12]} pos={[p.gh[0] - 0.15, p.belt + 0.06, sd * (W / 2 + 0.03)]} m={paint} />
        </group>
      ))}
      <Box size={[0.05, 0.16, W * 0.45]} pos={[hl - 0.02, b2(p), 0]} m="plasticBlack" cast={false} />
    </group>
  )
})

const b2 = (p: Profile) => p.bottom + 0.22
