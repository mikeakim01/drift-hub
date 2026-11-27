import * as THREE from 'three'
import { Box, Cyl } from '../components/primitives'
import { M, type MaterialKey } from '../materials/materials'

type V3 = [number, number, number]
const wheelRim = new THREE.TorusGeometry(0.15, 0.018, 10, 32)

/**
 * Professional sim rig on 80/40 aluminium profile, bucket seat, direct-drive
 * wheel base, load-cell pedals, sequential shifter, triple 32" monitors and PC.
 * Local orientation: driver faces -Z. Footprint ≈ 1.0 × 1.7 m (+ monitor stand).
 */
export function RacingRig({ pos, rotY = 0, screens = ['simL', 'simC', 'simR'] }: { pos: V3; rotY?: number; screens?: [MaterialKey, MaterialKey, MaterialKey] }) {
  const p = 0.08 // profile size
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* chassis base */}
      {[-0.32, 0.32].map((x) => <Box key={x} size={[p, p, 1.7]} pos={[x, p / 2, 0]} m="aluminium" />)}
      {[-0.8, -0.4, 0.2, 0.8].map((z) => <Box key={z} size={[0.72, p, p]} pos={[0, p / 2, z]} m="aluminium" />)}
      {/* wheel deck uprights + crossbar */}
      {[-0.32, 0.32].map((x) => <Box key={x} size={[p, 0.72, p]} pos={[x, 0.36 + p, -0.45]} m="aluminium" />)}
      <Box size={[0.72, p, 0.2]} pos={[0, 0.76, -0.45]} m="aluminium" />
      {/* direct-drive wheel base + wheel */}
      <Box size={[0.16, 0.16, 0.26]} pos={[0, 0.88, -0.45]} m="blackMetal" />
      <Box size={[0.16, 0.012, 0.2]} pos={[0, 0.965, -0.45]} m="ledLime" cast={false} />
      <group position={[0, 0.88, -0.28]} rotation={[-0.28, 0, 0]}>
        <mesh geometry={wheelRim} material={M.leatherBlack} castShadow />
        <Box size={[0.3, 0.05, 0.03]} m="plasticBlack" />
        <Cyl r={0.05} h={0.05} rot={[Math.PI / 2, 0, 0]} m="lime" />
        <Box size={[0.03, 0.12, 0.02]} pos={[0, 0.12, 0]} m="lime" />
      </group>
      {/* pedal plate + 3 pedals */}
      <group position={[0, 0.16, -0.72]} rotation={[0.55, 0, 0]}>
        <Box size={[0.5, 0.02, 0.32]} m="blackMetal" />
        {[-0.14, 0, 0.14].map((x, i) => <Box key={x} size={[0.07, 0.03, 0.14]} pos={[x, 0.04, 0.02]} m={i === 2 ? 'lime' : 'brushed'} />)}
      </group>
      {/* bucket seat */}
      <group position={[0, 0.12, 0.42]}>
        <Box size={[0.44, 0.1, 0.5]} pos={[0, 0.18, 0]} m="leatherBlack" />
        <Box size={[0.08, 0.2, 0.5]} pos={[-0.25, 0.24, 0]} m="leatherBlack" />
        <Box size={[0.08, 0.2, 0.5]} pos={[0.25, 0.24, 0]} m="leatherBlack" />
        <group position={[0, 0.2, 0.28]} rotation={[0.42, 0, 0]}>
          <Box size={[0.48, 0.78, 0.09]} pos={[0, 0.39, 0]} m="leatherBlack" />
          <Box size={[0.08, 0.6, 0.18]} pos={[-0.25, 0.3, -0.04]} m="leatherBlack" />
          <Box size={[0.08, 0.6, 0.18]} pos={[0.25, 0.3, -0.04]} m="leatherBlack" />
          <Box size={[0.02, 0.6, 0.095]} pos={[-0.16, 0.38, 0]} m="lime" />
          <Box size={[0.02, 0.6, 0.095]} pos={[0.16, 0.38, 0]} m="lime" />
          <Box size={[0.14, 0.08, 0.1]} pos={[0, 0.62, -0.005]} m="plasticBlack" />
        </group>
        <Box size={[0.5, 0.12, 0.5]} pos={[0, 0.06, 0]} m="aluminium" />
      </group>
      {/* sequential shifter + handbrake */}
      <Box size={[0.05, 0.45, 0.05]} pos={[0.4, 0.3, 0.05]} m="aluminium" />
      <Box size={[0.05, 0.2, 0.05]} pos={[0.4, 0.6, 0.05]} rot={[0.3, 0, 0]} m="blackMetal" />
      <Cyl r={0.03} h={0.06} pos={[0.4, 0.71, 0.08]} m="lime" seg={10} />
      <Box size={[0.04, 0.3, 0.04]} pos={[0.46, 0.5, 0.25]} rot={[-0.4, 0, 0]} m="blackMetal" />
      {/* triple monitor stand */}
      <group position={[0, 0, -1.22]}>
        <Box size={[1.1, 0.03, 0.35]} pos={[0, 0.015, 0]} m="blackMetal" />
        <Box size={[0.07, 0.95, 0.07]} pos={[0, 0.5, 0.05]} m="blackMetal" />
        <Box size={[1.5, 0.05, 0.05]} pos={[0, 0.97, 0.05]} m="blackMetal" />
        <Monitor pos={[0, 1.0, 0.1]} m={screens[1]} />
        <group position={[-0.37, 1.0, 0.1]} rotation={[0, 0.85, 0]}>
          <Monitor pos={[-0.37, 0, 0]} m={screens[0]} />
        </group>
        <group position={[0.37, 1.0, 0.1]} rotation={[0, -0.85, 0]}>
          <Monitor pos={[0.37, 0, 0]} m={screens[2]} />
        </group>
      </group>
      {/* gaming PC */}
      <group position={[0.75, 0, 0.35]}>
        <Box size={[0.22, 0.48, 0.46]} pos={[0, 0.24, 0]} m="plasticBlack" />
        <Box size={[0.005, 0.38, 0.36]} pos={[-0.112, 0.26, 0]} m="glassDark" cast={false} />
        <Box size={[0.004, 0.3, 0.02]} pos={[-0.105, 0.26, 0.15]} m="ledLime" cast={false} />
        <Box size={[0.004, 0.02, 0.3]} pos={[-0.105, 0.42, 0]} m="ledLime" cast={false} />
      </group>
      {/* under-glow */}
      <Box size={[0.7, 0.01, 1.6]} pos={[0, 0.005, 0]} m="ledLime" cast={false} />
    </group>
  )
}

/** 32" 16:9 monitor (0.71 × 0.40 m), centred at pos, screen facing +Z. */
function Monitor({ pos, m }: { pos: V3; m: MaterialKey }) {
  return (
    <group position={pos}>
      <Box size={[0.73, 0.43, 0.03]} pos={[0, 0.215, -0.015]} m="plasticBlack" />
      <mesh position={[0, 0.215, 0.001]} material={M[m]}>
        <planeGeometry args={[0.7, 0.394]} />
      </mesh>
    </group>
  )
}
