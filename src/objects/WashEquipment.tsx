import * as THREE from 'three'
import { Box, Cyl, Ball } from '../components/primitives'
import { M } from '../materials/materials'

const hoseLoop = new THREE.TorusGeometry(0.18, 0.03, 8, 20)

type V3 = [number, number, number]

/** Twin-hose vacuum pedestal (stainless + lime cap). */
export function VacuumStation({ pos }: { pos: V3 }) {
  return (
    <group position={pos}>
      <Box size={[0.5, 0.06, 0.5]} pos={[0, 0.03, 0]} m="concreteCharcoal" />
      <Box size={[0.38, 1.15, 0.38]} pos={[0, 0.63, 0]} m="brushed" />
      <Box size={[0.42, 0.12, 0.42]} pos={[0, 1.27, 0]} m="lime" />
      <Box size={[0.2, 0.12, 0.02]} pos={[0, 0.95, 0.2]} m="screenOff" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Cyl r={0.035} h={0.9} pos={[s * 0.28, 0.85, 0]} rot={[0, 0, s * 0.35]} m="plasticBlack" seg={8} />
          <mesh position={[s * 0.42, 0.55, 0]} rotation={[0, Math.PI / 2, 0]} castShadow geometry={hoseLoop} material={M.plasticBlack} />
        </group>
      ))}
    </group>
  )
}

/** Wall-mounted high-pressure wash cabinet with gauge and hose reel. `dir` = facing (+1 → +Z). */
export function PressureWasher({ pos, rotY = 0 }: { pos: V3; rotY?: number }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[0.9, 1.2, 0.4]} pos={[0, 1.4, 0.2]} m="brushed" />
      <Box size={[0.92, 0.1, 0.42]} pos={[0, 2.05, 0.2]} m="lime" />
      <Box size={[0.5, 0.3, 0.02]} pos={[0, 1.6, 0.41]} m="screenOff" />
      <Cyl r={0.08} h={0.03} pos={[-0.25, 1.15, 0.41]} rot={[Math.PI / 2, 0, 0]} m="white" />
      <Cyl r={0.08} h={0.03} pos={[0.2, 1.15, 0.41]} rot={[Math.PI / 2, 0, 0]} m="white" />
      {/* hose reel */}
      <Cyl r={0.32} h={0.18} pos={[0, 0.6, 0.15]} rot={[Math.PI / 2, 0, 0]} m="plasticBlack" />
      <Cyl r={0.12} h={0.2} pos={[0, 0.6, 0.15]} rot={[Math.PI / 2, 0, 0]} m="lime" />
      {/* lance */}
      <Box size={[0.04, 0.9, 0.04]} pos={[0.55, 1.0, 0.1]} rot={[0, 0, 0.1]} m="plasticBlack" />
    </group>
  )
}

/** Mobile snow-foam unit: tank on wheeled frame with lance. */
export function FoamStation({ pos, rotY = 0 }: { pos: V3; rotY?: number }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[0.7, 0.08, 0.5]} pos={[0, 0.18, 0]} m="blackMetal" />
      {[-0.28, 0.28].map((x) => <Cyl key={x} r={0.1} h={0.06} pos={[x, 0.1, 0.27]} rot={[Math.PI / 2, 0, 0]} m="tire" seg={12} />)}
      <Cyl r={0.22} h={0.85} pos={[0, 0.65, 0]} m="plasticWhite" />
      <Ball r={0.22} pos={[0, 1.07, 0]} scale={[1, 0.4, 1]} m="lime" />
      <Box size={[0.04, 1.1, 0.04]} pos={[0.32, 0.75, 0]} m="blackMetal" />
      <Box size={[0.06, 0.06, 0.6]} pos={[0.32, 1.32, 0.2]} m="plasticBlack" />
    </group>
  )
}

/** Ceiling swing boom (360° arm) with hanging hose. */
export function SwingBoom({ pos, len = 2.6, angle = 0.4 }: { pos: V3; len?: number; angle?: number }) {
  return (
    <group position={pos}>
      <Cyl r={0.08} h={0.5} pos={[0, -0.25, 0]} m="steel" seg={12} />
      <group position={[0, -0.5, 0]} rotation={[0, angle, 0]}>
        <Box size={[len, 0.1, 0.1]} pos={[len / 2, 0, 0]} m="steel" />
        <Cyl r={0.02} h={2.2} pos={[len, -1.1, 0]} m="plasticBlack" seg={6} />
        <Box size={[0.08, 0.3, 0.08]} pos={[len, -2.3, 0]} m="lime" />
      </group>
    </group>
  )
}

export function ChemicalDrums({ pos }: { pos: V3 }) {
  return (
    <group position={pos}>
      <Box size={[1.3, 0.12, 0.7]} pos={[0, 0.06, 0]} m="plasticGrey" />
      {[-0.32, 0.32].map((x, i) => <Cyl key={x} r={0.27} h={0.85} pos={[x, 0.55, 0]} m={i ? 'lime' : 'plasticWhite'} />)}
    </group>
  )
}

/** Linear LED high-bay fitting. */
export function HighBay({ pos, len = 1.6, rotY = 0 }: { pos: V3; len?: number; rotY?: number }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[len, 0.07, 0.18]} m="blackMetal" cast={false} />
      <Box size={[len - 0.08, 0.02, 0.14]} pos={[0, -0.045, 0]} m="ledWhite" cast={false} />
    </group>
  )
}

/** 5,000 L vertical poly water tank (typical black tank). */
export function WaterTank({ pos, r = 0.95, h = 2.0 }: { pos: V3; r?: number; h?: number }) {
  return (
    <group position={pos}>
      <Box size={[r * 2 + 0.3, 0.2, r * 2 + 0.3]} pos={[0, 0.1, 0]} m="concreteGrey" />
      <Cyl r={r} h={h} pos={[0, 0.2 + h / 2, 0]} m="tankBlack" seg={28} />
      {[0.25, 0.5, 0.75].map((f) => <Cyl key={f} r={r + 0.015} h={0.05} pos={[0, 0.2 + h * f, 0]} m="tankBlack" seg={28} />)}
      <Cyl r={r} rb={r} h={0.05} pos={[0, 0.2 + h + 0.02, 0]} m="tankBlack" seg={28} />
      <Cyl r={0.25} h={0.12} pos={[0, 0.27 + h, 0]} m="plasticGrey" seg={16} />
      <Cyl r={0.05} h={0.6} pos={[r + 0.1, 0.5, 0]} rot={[0, 0, Math.PI / 2]} m="galv" seg={8} />
    </group>
  )
}
