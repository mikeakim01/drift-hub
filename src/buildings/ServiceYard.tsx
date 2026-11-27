import { LAYOUT as L } from '../config/layout'
import { Block, Box, Cyl, Layer } from '../components/primitives'
import { WaterTank } from '../objects/WashEquipment'
import { useSelectHandlers } from '../annotations/Hotspots'

/** Back-of-house yard: car-wash plant room, water tanks, LPG cage, bins, generator. */
export function ServiceYard() {
  const y = L.serviceYard
  const sel = useSelectHandlers('service')
  const gate: [number, number] = [L.pedestrianSpine.x0 + 0.3, L.pedestrianSpine.x0 + 1.5]
  return (
    <group {...sel}>
      <Layer k="buildings">
        {/* screen wall to the spine with pedestrian service gate */}
        <Block x0={y.x0 + 1.5} x1={gate[0]} y0={0} y1={2.4} z0={y.z1 - 0.2} z1={y.z1} m="concreteCharcoal" />
        <Block x0={gate[1]} x1={y.x1} y0={0} y1={2.4} z0={y.z1 - 0.2} z1={y.z1} m="concreteCharcoal" />
        <Block x0={gate[0]} x1={gate[1]} y0={0.05} y1={2.0} z0={y.z1 - 0.13} z1={y.z1 - 0.07} m="cladBlack" />
        {/* plant room */}
        <Block x0={y.x1 - 2.6} x1={y.x1} y0={0} y1={2.7} z0={y.z0} z1={y.z0 + 2.6} m="concreteCharcoal" />
        <Block x0={y.x1 - 2.65} x1={y.x1 + 0.02} y0={2.7} y1={2.8} z0={y.z0} z1={y.z0 + 2.65} m="blackMetal" />
        <Block x0={y.x1 - 2.62} x1={y.x1 - 2.6} y0={0.05} y1={2.1} z0={y.z0 + 0.8} z1={y.z0 + 1.8} m="galv" />
        {Array.from({ length: 6 }, (_, i) => (
          <Box key={i} size={[0.03, 0.04, 0.7]} pos={[y.x1 - 2.62, 2.25 + i * 0.06, y.z0 + 1.3]} m="blackMetal" cast={false} />
        ))}
        <Box size={[0.02, 0.3, 0.9]} pos={[y.x1 - 2.625, 2.0, y.z0 + 2.2]} m="lime" cast={false} />
      </Layer>
      <Layer k="interior">
        <WaterTank pos={[y.x1 - 1.2, 0.03, y.z0 + 3.7]} />
        <WaterTank pos={[y.x1 - 3.4, 0.03, y.z0 + 3.9]} r={0.9} h={1.9} />
        {/* LPG cage */}
        <group position={[y.x1 - 0.7, 0.03, y.z1 - 0.9]}>
          <Box size={[1.1, 0.08, 1.0]} pos={[0, 0.04, 0]} m="concreteGrey" />
          {[-0.2, 0.2].map((x) => <Cyl key={x} r={0.16} h={1.1} pos={[x, 0.63, 0]} m="lime" seg={12} />)}
          <Box size={[1.1, 1.6, 0.03]} pos={[0, 0.88, 0.5]} m="galv" />
          <Box size={[0.03, 1.6, 1.0]} pos={[-0.55, 0.88, 0]} m="galv" />
          <Box size={[1.12, 0.04, 1.02]} pos={[0, 1.7, 0]} m="galv" />
        </group>
        {/* bins */}
        {[0, 1, 2].map((i) => (
          <group key={i} position={[y.x0 + 1.4 + i * 0.85, 0.03, y.z1 - 0.75]}>
            <Box size={[0.7, 1.05, 0.75]} pos={[0, 0.55, 0]} m={i === 1 ? 'lime' : 'plasticGrey'} />
            <Box size={[0.74, 0.06, 0.8]} pos={[0, 1.1, 0]} m="plasticBlack" />
          </group>
        ))}
        {/* generator */}
        <group position={[y.x0 + 1.3, 0.03, y.z0 + 0.9]}>
          <Box size={[2.0, 1.25, 1.0]} pos={[0, 0.7, 0]} m="cladBlack" />
          <Box size={[2.05, 0.12, 1.05]} pos={[0, 0.06, 0]} m="concreteGrey" />
          <Cyl r={0.06} h={0.5} pos={[0.7, 1.55, 0.2]} m="galv" seg={8} />
        </group>
      </Layer>
    </group>
  )
}
