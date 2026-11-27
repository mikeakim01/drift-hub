import { LAYOUT as L, rcx } from '../config/layout'
import { LightPole, Bollard } from '../objects/Fixtures'
import { Box, Cyl } from '../components/primitives'
import { ZEBRA } from './Circulation'

/** Positions of site light columns — shared with the lighting rig. */
export const POLES = [
  { pos: [rcx(L.median), 0.15, L.median.z0 + 3.2] as [number, number, number], twin: true, rotY: 0 },
  { pos: [rcx(L.median), 0.15, L.median.z1 - 4.6] as [number, number, number], twin: true, rotY: 0 },
  { pos: [L.site.x0 + 0.45, 0.15, L.rearLane.z1 + 1.0] as [number, number, number], twin: false, rotY: 0 },
  { pos: [rcx(L.vehicleBuffer), 0.45, ZEBRA.z0 - 2.0] as [number, number, number], twin: false, rotY: Math.PI },
]

/** Light columns, crash bollards, spine bollard lights, fire point and wayfinding. */
export function SiteFixtures() {
  const vb = L.vehicleBuffer
  const sp = L.pedestrianSpine
  const bollardsLane: number[] = []
  for (let z = vb.z0 + 0.6; z < vb.z1 - 0.3; z += 1.8) if (z < ZEBRA.z0 - 0.3 || z > ZEBRA.z1 + 0.3) bollardsLane.push(z)
  const spineLights: number[] = []
  for (let z = sp.z0 + 1.5; z < sp.z1 - 1; z += 3.2) spineLights.push(z)
  return (
    <group>
      {POLES.map((p, i) => <LightPole key={i} pos={p.pos} twin={p.twin} rotY={p.rotY} />)}
      {/* crash-rated bollards along the outbound lane edge */}
      {bollardsLane.map((z) => <Bollard key={z} pos={[vb.x0 + 0.18, 0.45, z]} />)}
      {[ZEBRA.z0 + 0.15, ZEBRA.z1 - 0.15].map((z) => <Bollard key={z} pos={[vb.x0 + 0.2, 0.15, z]} lit />)}
      {[L.crossWalk.z0 + 0.2, L.crossWalk.z1 - 0.2].map((z) => <Bollard key={z} pos={[L.centerLane.x0 - 0.25, 0.15, z]} lit />)}
      {/* low bollard lights along pedestrian spine */}
      {spineLights.map((z) => (
        <group key={z} position={[sp.x1 - 0.2, 0.15, z]}>
          <Cyl r={0.08} h={0.8} pos={[0, 0.4, 0]} m="blackMetal" seg={12} />
          <Cyl r={0.081} h={0.12} pos={[0, 0.68, 0]} m="ledWarm" seg={12} cast={false} />
        </group>
      ))}
      {/* fire hydrant + extinguisher point near the entrance (emergency) */}
      <group position={[L.centerLane.x1 + 0.35, 0.15, L.site.z1 - 1.0]}>
        <Cyl r={0.12} h={0.7} pos={[0, 0.35, 0]} m="paintRed" seg={12} />
        <Cyl r={0.16} h={0.08} pos={[0, 0.72, 0]} m="paintRed" seg={12} />
      </group>
      <group position={[L.pedestrianSpine.x0 + 0.2, 0.15, L.carWash.z1 + 0.3]}>
        <Box size={[0.35, 1.4, 0.25]} pos={[0, 0.7, 0]} m="paintRed" />
      </group>
    </group>
  )
}
