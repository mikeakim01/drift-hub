import { LAYOUT as L } from '../config/layout'
import { Block, Flat, Box } from '../components/primitives'
import { useStore } from '../state/store'

/** Off-site context: surrounding ground, public sidewalk, street and neighbour massing. */
export function Terrain() {
  const s = L.site
  return (
    <group>
      {/* surrounding ground */}
      <Flat x0={s.x0 - 260} x1={s.x1 + 260} z0={s.z0 - 260} z1={L.street.z1 + 260} y={-0.01} m="groundOff" />
      {/* site base (compacted sub-base under all finishes) */}
      <Flat x0={s.x0} x1={s.x1} z0={s.z0} z1={s.z1} y={0.005} m="concreteGrey" />
      {/* public sidewalk + kerb */}
      <Block x0={L.sidewalk.x0} x1={L.sidewalk.x1} y0={0} y1={0.15} z0={L.sidewalk.z0} z1={L.sidewalk.z1 - 0.15} m="pavingDark" cast={false} />
      <Block x0={L.sidewalk.x0} x1={L.sidewalk.x1} y0={0} y1={0.15} z0={L.sidewalk.z1 - 0.15} z1={L.sidewalk.z1} m="kerb" cast={false} />
      {/* street */}
      <Flat x0={L.street.x0} x1={L.street.x1} z0={L.street.z0} z1={L.street.z1} y={0.01} m="asphaltStreet" />
      {/* street centre line (dashed) + edge lines */}
      {Array.from({ length: 22 }, (_, i) => {
        const x = L.street.x0 + 2 + i * 4.5
        return <Box key={i} size={[2.5, 0.01, 0.12]} pos={[x, 0.016, (L.street.z0 + L.street.z1) / 2]} m="paintWhite" cast={false} />
      })}
      <Box size={[L.street.x1 - L.street.x0, 0.01, 0.1]} pos={[(L.street.x0 + L.street.x1) / 2, 0.016, L.street.z0 + 0.35]} m="paintWhite" cast={false} />
      <Box size={[L.street.x1 - L.street.x0, 0.01, 0.1]} pos={[(L.street.x0 + L.street.x1) / 2, 0.016, L.street.z1 - 0.35]} m="paintWhite" cast={false} />
      {/* far sidewalk */}
      <Block x0={L.street.x0} x1={L.street.x1} y0={0} y1={0.15} z0={L.street.z1} z1={L.street.z1 + 3} m="pavingDark" cast={false} />
      {/* dropped kerbs at gates (vehicle crossovers) */}
      {[L.gates.vehicleIn, L.gates.vehicleOut].map(([a, b], i) => (
        <Flat key={i} x0={a} x1={b} z0={L.sidewalk.z0} z1={L.sidewalk.z1} y={0.16} m="concreteGrey" />
      ))}
      <Neighbours />
    </group>
  )
}

/** Simple neighbour massing so the plot reads in context (kept neutral). */
function Neighbours() {
  const s = L.site
  const view = useStore((st) => st.view)
  if (view === 'top') return null
  const front = view !== 'front'
  const east = view !== 'side'
  return (
    <group>
      <Block x0={s.x0 - 22} x1={s.x0 - 4} y0={0} y1={6.0} z0={s.z0 + 2} z1={s.z1 - 6} m="context" />
      <Block x0={s.x0 - 22} x1={s.x0 - 4} y0={6.0} y1={6.3} z0={s.z0 + 2} z1={s.z1 - 6} m="concreteGrey" />
      {east && <Block x0={s.x1 + 5} x1={s.x1 + 24} y0={0} y1={4.2} z0={s.z0 + 4} z1={s.z1 - 3} m="context" />}
      <Block x0={s.x0 + 3} x1={s.x1 - 6} y0={0} y1={7} z0={s.z0 - 20} z1={s.z0 - 6} m="context" />
      {/* across the street */}
      {front && <Block x0={s.x0 - 10} x1={s.x0 + 14} y0={0} y1={6} z0={L.street.z1 + 6} z1={L.street.z1 + 18} m="context" />}
      {front && <Block x0={s.x0 + 18} x1={s.x1 + 12} y0={0} y1={3.6} z0={L.street.z1 + 7} z1={L.street.z1 + 16} m="context" />}
    </group>
  )
}
