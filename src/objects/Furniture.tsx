import * as THREE from 'three'
import { Box, Cyl } from '../components/primitives'
import { M, type MaterialKey } from '../materials/materials'

const footRing = new THREE.TorusGeometry(0.16, 0.012, 6, 18)

type V3 = [number, number, number]
interface P { pos: V3; rotY?: number }

/* Local convention: the user faces +Z (chair backs at -Z). */

export function DiningChair({ pos, rotY = 0, seat = 'timber' }: P & { seat?: MaterialKey }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], i) => (
        <Box key={i} size={[0.03, 0.44, 0.03]} pos={[x, 0.22, z]} m="blackMetal" />
      ))}
      <Box size={[0.46, 0.04, 0.46]} pos={[0, 0.46, 0]} m={seat} />
      <Box size={[0.03, 0.42, 0.03]} pos={[-0.2, 0.67, -0.21]} m="blackMetal" />
      <Box size={[0.03, 0.42, 0.03]} pos={[0.2, 0.67, -0.21]} m="blackMetal" />
      <Box size={[0.44, 0.14, 0.025]} pos={[0, 0.8, -0.21]} m={seat} />
    </group>
  )
}

export function Table({ pos, rotY = 0, w = 0.8, d = 0.8, h = 0.75, top = 'timber' }: P & { w?: number; d?: number; h?: number; top?: MaterialKey }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[w, 0.04, d]} pos={[0, h - 0.02, 0]} m={top} />
      <Box size={[0.08, h - 0.06, 0.08]} pos={[0, (h - 0.04) / 2, 0]} m="blackMetal" />
      <Box size={[0.5, 0.03, 0.5]} pos={[0, 0.015, 0]} m="blackMetal" />
    </group>
  )
}

/** Table with 4 chairs. */
export function DiningSet({ pos, rotY = 0 }: P) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Table pos={[0, 0, 0]} w={1.2} d={0.8} />
      <DiningChair pos={[-0.3, 0, -0.62]} />
      <DiningChair pos={[0.3, 0, -0.62]} />
      <DiningChair pos={[-0.3, 0, 0.62]} rotY={Math.PI} />
      <DiningChair pos={[0.3, 0, 0.62]} rotY={Math.PI} />
    </group>
  )
}

export function BarStool({ pos, rotY = 0, h = 0.76 }: P & { h?: number }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Cyl r={0.2} h={0.03} pos={[0, 0.015, 0]} m="blackMetal" />
      <Cyl r={0.025} h={h - 0.06} pos={[0, h / 2, 0]} m="steel" seg={10} />
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow geometry={footRing} material={M.steel} />
      <Cyl r={0.19} h={0.07} pos={[0, h, 0]} m="leatherBlack" />
      <Box size={[0.34, 0.2, 0.03]} pos={[0, h + 0.15, -0.17]} m="leatherBlack" />
    </group>
  )
}

/** Upholstered sofa. seats: 1 = armchair, 2, 3. */
export function Sofa({ pos, rotY = 0, seats = 3, fabric = 'fabricCharcoal', cushion = 'fabricGrey' }: P & { seats?: number; fabric?: MaterialKey; cushion?: MaterialKey }) {
  const w = 0.65 * seats + 0.36
  const d = 0.88
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[w, 0.08, d - 0.05]} pos={[0, 0.04, 0]} m="blackMetal" />
      <Box size={[w - 0.36, 0.22, d - 0.2]} pos={[0, 0.25, 0.06]} m={fabric} />
      {Array.from({ length: seats }, (_, i) => (
        <Box key={i} size={[0.62, 0.12, d - 0.28]} pos={[-w / 2 + 0.18 + 0.33 + i * 0.65, 0.42, 0.08]} m={cushion} />
      ))}
      <Box size={[w, 0.5, 0.18]} pos={[0, 0.5, -d / 2 + 0.09]} m={fabric} />
      {Array.from({ length: seats }, (_, i) => (
        <Box key={i} size={[0.6, 0.38, 0.12]} pos={[-w / 2 + 0.18 + 0.33 + i * 0.65, 0.66, -d / 2 + 0.24]} rot={[-0.12, 0, 0]} m={cushion} />
      ))}
      <Box size={[0.18, 0.6, d]} pos={[-w / 2 + 0.09, 0.34, 0]} m={fabric} />
      <Box size={[0.18, 0.6, d]} pos={[w / 2 - 0.09, 0.34, 0]} m={fabric} />
    </group>
  )
}

export function CoffeeTable({ pos, rotY = 0, w = 1.1, d = 0.6, top = 'timberDark' }: P & { w?: number; d?: number; top?: MaterialKey }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[w, 0.05, d]} pos={[0, 0.4, 0]} m={top} />
      <Box size={[w - 0.1, 0.03, d - 0.1]} pos={[0, 0.12, 0]} m="blackMetal" />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <Box key={i} size={[0.04, 0.38, 0.04]} pos={[sx * (w / 2 - 0.05), 0.19, sz * (d / 2 - 0.05)]} m="blackMetal" />
      ))}
    </group>
  )
}

/** Low concrete fire table (gas) for the lounge. */
export function FireTable({ pos }: { pos: V3 }) {
  return (
    <group position={pos}>
      <Box size={[1.4, 0.38, 0.8]} pos={[0, 0.19, 0]} m="concreteCharcoal" />
      <Box size={[0.9, 0.04, 0.2]} pos={[0, 0.39, 0]} m="blackMetal" />
      <Box size={[0.8, 0.12, 0.08]} pos={[0, 0.46, 0]} m="fire" cast={false} />
    </group>
  )
}

/** Small retail / back-bar shelving with bottles. */
export function Shelving({ pos, rotY = 0, w = 1.4, rows = 3, items = 'plasticWhite' }: P & { w?: number; rows?: number; items?: MaterialKey }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {Array.from({ length: rows }, (_, r) => (
        <group key={r}>
          <Box size={[w, 0.03, 0.28]} pos={[0, 1.0 + r * 0.38, 0.14]} m="timberDark" />
          {Array.from({ length: Math.floor(w / 0.14) }, (_, i) => (
            <Cyl key={i} r={0.03} h={0.18 + ((i * 7 + r) % 3) * 0.04} pos={[-w / 2 + 0.1 + i * 0.14, 1.12 + r * 0.38, 0.14]} m={(i + r) % 3 === 0 ? 'lime' : items} seg={8} cast={false} />
          ))}
        </group>
      ))}
    </group>
  )
}

/** Reception / booking desk with front panel. */
export function ReceptionDesk({ pos, rotY = 0, w = 1.8, accent = 'ledLime' }: P & { w?: number; accent?: MaterialKey }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[w, 1.05, 0.12]} pos={[0, 0.525, 0.3]} m="timberDark" />
      <Box size={[w, 0.04, 0.7]} pos={[0, 1.07, 0.05]} m="polishedDark" />
      <Box size={[w - 0.1, 0.75, 0.55]} pos={[0, 0.375, -0.02]} m="blackMetal" />
      <Box size={[w, 0.02, 0.02]} pos={[0, 0.06, 0.37]} m={accent} cast={false} />
      <Box size={[0.4, 0.26, 0.02]} pos={[0.3, 1.25, -0.05]} rot={[-0.2, 0, 0]} m="screenOff" />
    </group>
  )
}
