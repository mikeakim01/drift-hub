import { Box, Cyl } from '../components/primitives'
import type { MaterialKey } from '../materials/materials'

type V3 = [number, number, number]

/** Hydraulic reclining barber chair. Client faces -Z. */
export function BarberChair({ pos, rotY = 0, leather = 'leatherBlack' }: { pos: V3; rotY?: number; leather?: MaterialKey }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Cyl r={0.3} h={0.04} pos={[0, 0.02, 0]} m="chrome" seg={28} />
      <Cyl r={0.07} h={0.42} pos={[0, 0.25, 0]} m="chrome" seg={16} />
      <Box size={[0.5, 0.06, 0.48]} pos={[0, 0.46, 0]} m="chrome" />
      <Box size={[0.56, 0.12, 0.52]} pos={[0, 0.55, 0]} m={leather} />
      {/* arm rests */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box size={[0.03, 0.2, 0.03]} pos={[s * 0.3, 0.68, 0.0]} m="chrome" />
          <Box size={[0.1, 0.06, 0.5]} pos={[s * 0.31, 0.79, -0.02]} m={leather} />
        </group>
      ))}
      {/* reclined back + headrest */}
      <group position={[0, 0.6, 0.26]} rotation={[0.22, 0, 0]}>
        <Box size={[0.54, 0.7, 0.12]} pos={[0, 0.35, 0]} m={leather} />
        <Box size={[0.04, 0.3, 0.04]} pos={[0, 0.85, 0]} m="chrome" />
        <Box size={[0.3, 0.14, 0.1]} pos={[0, 1.0, -0.02]} m={leather} />
      </group>
      {/* footrest */}
      <Box size={[0.03, 0.4, 0.03]} pos={[0, 0.3, -0.32]} rot={[0.5, 0, 0]} m="chrome" />
      <Box size={[0.42, 0.03, 0.18]} pos={[0, 0.14, -0.45]} m="chrome" />
    </group>
  )
}

/** Wall station: counter, large back-lit mirror, tools. Mirror on the -Z side (against the wall). */
export function BarberStation({ pos, rotY = 0, leather }: { pos: V3; rotY?: number; leather?: MaterialKey }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* counter against wall */}
      <group position={[0, 0, -1.15]}>
        <Box size={[1.5, 0.82, 0.45]} pos={[0, 0.41, 0]} m="blackMetal" />
        <Box size={[1.55, 0.04, 0.5]} pos={[0, 0.84, 0.01]} m="polished" />
        <Box size={[1.5, 0.015, 0.02]} pos={[0, 0.8, 0.235]} m="ledWarm" cast={false} />
        {/* mirror with LED halo */}
        <Box size={[1.24, 1.54, 0.04]} pos={[0, 1.75, -0.2]} m="ledWarm" cast={false} />
        <Box size={[1.2, 1.5, 0.03]} pos={[0, 1.75, -0.18]} m="mirror" />
        {/* tools */}
        <Box size={[0.3, 0.03, 0.18]} pos={[-0.45, 0.875, 0.05]} m="plasticBlack" />
        <Box size={[0.05, 0.16, 0.05]} pos={[-0.5, 0.95, 0.05]} m="plasticBlack" />
        <Box size={[0.05, 0.15, 0.05]} pos={[-0.4, 0.94, 0.05]} m="brushed" />
        <Cyl r={0.04} h={0.2} pos={[0.45, 0.96, 0.0]} m="plasticWhite" seg={10} />
        <Cyl r={0.035} h={0.16} pos={[0.55, 0.94, 0.05]} m="lime" seg={10} />
        <Cyl r={0.05} h={0.12} pos={[0.3, 0.92, 0.08]} m="leatherTan" seg={10} />
        {/* glass shelf */}
        <Box size={[1.0, 0.015, 0.16]} pos={[0, 1.02, -0.12]} m="glassClear" cast={false} />
      </group>
      <BarberChair pos={[0, 0, 0]} leather={leather} />
      {/* rolling tool trolley */}
      <group position={[0.7, 0, -0.45]}>
        <Box size={[0.36, 0.02, 0.36]} pos={[0, 0.08, 0]} m="blackMetal" />
        <Box size={[0.36, 0.5, 0.36]} pos={[0, 0.4, 0]} m="plasticBlack" />
        <Box size={[0.38, 0.02, 0.38]} pos={[0, 0.66, 0]} m="brushed" />
      </group>
    </group>
  )
}

/** Backwash basin with reclining chair. Client faces +Z, basin at -Z. */
export function Backwash({ pos, rotY = 0 }: { pos: V3; rotY?: number }) {
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[0.6, 0.85, 0.5]} pos={[0, 0.425, -0.45]} m="blackMetal" />
      <Box size={[0.56, 0.18, 0.46]} pos={[0, 0.94, -0.45]} m="plasticWhite" />
      <Box size={[0.06, 0.25, 0.04]} pos={[0, 1.15, -0.62]} m="chrome" />
      <Box size={[0.55, 0.42, 0.6]} pos={[0, 0.21, 0.15]} m="blackMetal" />
      <Box size={[0.58, 0.12, 0.62]} pos={[0, 0.48, 0.15]} m="leatherBlack" />
      <group position={[0, 0.52, -0.12]} rotation={[-0.55, 0, 0]}>
        <Box size={[0.55, 0.6, 0.12]} pos={[0, 0.3, 0]} m="leatherBlack" />
      </group>
      <Box size={[0.5, 0.1, 0.45]} pos={[0, 0.3, 0.7]} rot={[-0.3, 0, 0]} m="leatherBlack" />
    </group>
  )
}
