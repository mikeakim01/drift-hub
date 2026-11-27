import { LAYOUT as L, rcx } from '../config/layout'
import { Block } from '../components/primitives'
import { Tree, Palm, Shrub } from '../objects/Trees'
import { ZEBRA } from './Circulation'
import { useStore } from '../state/store'

/** Site-wide soft landscape: front planter, lane buffer, boundary hedge, street trees. */
export function Landscaping() {
  const s = L.site
  const fp = L.frontPlanter
  const vb = L.vehicleBuffer
  const buffSegs: [number, number][] = [[vb.z0, ZEBRA.z0], [ZEBRA.z1, vb.z1]]
  return (
    <group>
      {/* front planter: lawn + palms flanking the pylon */}
      <Block x0={fp.x0 + 0.08} x1={fp.x1 - 0.08} y0={0.3} y1={0.32} z0={fp.z0 + 0.08} z1={fp.z1 - 0.08} m="grass" cast={false} />
      <Palm pos={[fp.x0 + 0.8, 0.3, (fp.z0 + fp.z1) / 2]} h={7.2} seed={2} />
      <Palm pos={[fp.x1 - 0.7, 0.3, (fp.z0 + fp.z1) / 2]} h={6.4} seed={6} lean={0.16} />
      {[fp.x0 + 1.8, fp.x0 + 2.4, fp.x1 - 1.7, fp.x1 - 2.3].map((x, i) => (
        <Shrub key={x} pos={[x, 0.3, (fp.z0 + fp.z1) / 2]} r={0.32} m={i % 2 ? 'foliageLight' : 'foliage'} />
      ))}

      {/* planted vehicle buffer between outbound lane and pedestrian spine */}
      {buffSegs.map(([a, b], i) => (
        <group key={i}>
          <Block x0={vb.x0 + 0.08} x1={vb.x1 - 0.08} y0={0.45} y1={0.47} z0={a + 0.08} z1={b - 0.08} m="mulch" cast={false} />
          {Array.from({ length: Math.max(1, Math.floor((b - a) / 1.1)) }, (_, k) => {
            const z = a + ((k + 0.5) * (b - a)) / Math.max(1, Math.floor((b - a) / 1.1))
            return <Shrub key={k} pos={[rcx(vb) + (k % 2 ? 0.2 : -0.2), 0.45, z]} r={0.45} m={k % 3 ? 'foliage' : 'foliageLight'} />
          })}
        </group>
      ))}
      <Tree pos={[rcx(vb), 0.45, vb.z0 + 2.2]} h={5.8} spread={2.0} seed={11} />
      <Tree pos={[rcx(vb), 0.45, ZEBRA.z1 + 4.5]} h={5.4} spread={1.9} seed={17} />
      <Tree pos={[rcx(vb), 0.45, vb.z1 - 2.5]} h={6.0} spread={2.1} seed={23} />

      {/* low hedge along west boundary */}
      <Block x0={s.x0 + 0.22} x1={L.westLane.x0 - 0.02} y0={0.15} y1={0.75} z0={L.main.z0 + 0.4} z1={s.z1 - 0.4} m="foliageDark" />

    </group>
  )
}

/** Street trees (hidden in elevations so they never block the drawing). */
export function StreetTrees() {
  const s = L.site
  const elevation = useStore((st) => st.view === 'front' || st.view === 'side')
  return (
    <group>
      {/* street trees on the public sidewalk */}
      {!elevation && [L.bar.x0 + 5.5, s.x0 - 6, s.x1 + 6].map((x, i) => (
        <group key={x}>
          <Block x0={x - 0.6} x1={x + 0.6} y0={0.15} y1={0.17} z0={L.sidewalk.z0 + 0.7} z1={L.sidewalk.z0 + 1.9} m="mulch" cast={false} />
          <Tree pos={[x, 0.15, L.sidewalk.z0 + 1.3]} h={6.2} spread={2.1} seed={31 + i * 7} />
        </group>
      ))}
      {!elevation && [-28, -9, 10, 29].map((x, i) => (
        <Tree key={x} pos={[x, 0.15, L.street.z1 + 1.5]} h={6.5} spread={2.2} seed={50 + i * 3} />
      ))}
    </group>
  )
}
