import { LAYOUT as L, rcx } from '../config/layout'
import { STANDARDS as S } from '../config/site'
import { Block, Box, CurtainWall, Layer, Panel } from '../components/primitives'
import { BarberStation, Backwash } from '../objects/BarberStation'
import { Sofa, CoffeeTable, ReceptionDesk, Shelving } from '../objects/Furniture'
import { Pendant } from '../objects/Fixtures'
import { Planter } from '../objects/Trees'
import { useSelectHandlers } from '../annotations/Hotspots'

const H = S.barberHeight
const CEIL = H - 0.6
const T = S.wallThickness
const FLOOR = 0.15
const GLASS_TOP = 3.0

/** Groom Room — glazed corner barbershop with independent entrance off the pedestrian spine. */
export function Barbershop() {
  const r = L.barber
  const ix0 = r.x0 + T, ix1 = r.x1 - T, iz0 = r.z0 + T, iz1 = r.z1 - T
  const door: [number, number] = [-0.2, 0.85].map((d) => Math.min(Math.max(d, iz0 + 1), iz1 - 1.2)) as [number, number]
  const stations = [iz0 + 1.25, (iz0 + iz1) / 2 + 0.15, iz1 - 1.05]
  const sel = useSelectHandlers('barber')

  return (
    <group {...sel}>
      <Block x0={r.x0} x1={r.x1} y0={0} y1={FLOOR} z0={r.z0} z1={r.z1} m="polishedDark" cast={false} />

      <Layer k="buildings">
        {/* solid north + east walls */}
        <Block x0={r.x0} x1={r.x1} y0={0} y1={H} z0={r.z0} z1={r.z0 + T} m="plaster" />
        <Block x0={r.x1 - T} x1={r.x1} y0={0} y1={H} z0={r.z0} z1={r.z1} m="plaster" />
        {/* west façade: frameless-look glazing + glazed entrance door */}
        <CurtainWall axis="z" from={r.z0 + T} to={door[0]} at={r.x0 + 0.08} y0={FLOOR} y1={GLASS_TOP} module={1.6} glass="glassClear" />
        <CurtainWall axis="z" from={door[1]} to={r.z1} at={r.x0 + 0.08} y0={FLOOR} y1={GLASS_TOP} module={1.6} glass="glassClear" />
        <CurtainWall axis="z" from={door[0]} to={door[1]} at={r.x0 + 0.08} y0={2.35} y1={GLASS_TOP} module={2} glass="glassClear" />
        {/* door leaf (closed) with pull handle */}
        <Block x0={r.x0 + 0.05} x1={r.x0 + 0.11} y0={FLOOR} y1={2.33} z0={door[0] + 0.04} z1={door[1] - 0.04} m="glassClear" cast={false} />
        <Box size={[0.04, 1.2, 0.04]} pos={[r.x0 - 0.02, 1.15, door[1] - 0.15]} m="brushed" />
        {/* south façade glazing */}
        <CurtainWall axis="x" from={r.x0} to={r.x1 - T} at={r.z1 - 0.08} y0={FLOOR} y1={GLASS_TOP} module={1.6} glass="glassClear" />
        {/* solid band above glazing */}
        <Block x0={r.x0} x1={r.x1} y0={GLASS_TOP} y1={H} z0={r.z1 - T} z1={r.z1} m="cladAnthracite" />
        <Block x0={r.x0} x1={r.x0 + T} y0={GLASS_TOP} y1={H} z0={r.z0} z1={r.z1} m="cladAnthracite" />
        <Block x0={r.x0 - 0.03} x1={r.x1 + 0.03} y0={H} y1={H + 0.06} z0={r.z0 - 0.03} z1={r.z1 + 0.03} m="blackMetal" />
        {/* timber-soffit canopy wrapping west + south */}
        <Block x0={r.x0 - 1.3} x1={r.x0} y0={GLASS_TOP + 0.1} y1={GLASS_TOP + 0.35} z0={r.z0 + 0.8} z1={r.z1 + 1.0} m="blackMetal" />
        <Block x0={r.x0 - 1.28} x1={r.x0} y0={GLASS_TOP + 0.08} y1={GLASS_TOP + 0.1} z0={r.z0 + 0.82} z1={r.z1 + 0.98} m="timber" cast={false} />
        <Block x0={r.x0} x1={r.x1 - T} y0={GLASS_TOP + 0.1} y1={GLASS_TOP + 0.35} z0={r.z1} z1={r.z1 + 1.0} m="blackMetal" />
        <Block x0={r.x0} x1={r.x1 - T} y0={GLASS_TOP + 0.08} y1={GLASS_TOP + 0.1} z0={r.z1} z1={r.z1 + 0.98} m="timber" cast={false} />
        <Box size={[0.03, 0.03, r.z1 - r.z0 + 0.2]} pos={[r.x0 - 1.29, GLASS_TOP + 0.08, (r.z0 + r.z1) / 2 + 0.5]} m="ledWarm" cast={false} />
        <Panel w={3.4} h={0.73} pos={[r.x0 - 0.04, GLASS_TOP + 0.75, (r.z0 + r.z1) / 2 - 0.6]} rot={[0, -Math.PI / 2, 0]} m="signBarber" depth={0.03} />
        {/* barber pole style lime / amber blade sign at entrance */}
        <Box size={[0.06, 0.9, 0.5]} pos={[r.x0 - 0.1, 2.1, door[0] - 0.5]} m="blackMetal" />
        <Box size={[0.07, 0.8, 0.06]} pos={[r.x0 - 0.1, 2.1, door[0] - 0.3]} m="ledWarm" cast={false} />
      </Layer>

      <Layer k="roofs">
        <Block x0={ix0} x1={ix1} y0={CEIL - 0.04} y1={CEIL} z0={iz0} z1={iz1} m="plaster" cast={false} />
        <Block x0={r.x0 + 0.01} x1={r.x1 - 0.01} y0={CEIL} y1={CEIL + 0.3} z0={r.z0 + 0.01} z1={r.z1 - 0.01} m="concreteGrey" />
        <Block x0={r.x0 + T} x1={r.x1 - T} y0={CEIL + 0.3} y1={CEIL + 0.34} z0={r.z0 + T} z1={r.z1 - T} m="roofSheet" />
      </Layer>

      <Layer k="interior">
        {/* feature walls: timber slats behind mirrors, dark plaster ceiling */}
        <Block x0={ix1 - 0.05} x1={ix1} y0={FLOOR} y1={CEIL} z0={iz0} z1={iz1} m="timberDark" />
        {stations.map((z) => (
          <BarberStation key={z} pos={[ix1 - 1.42, FLOOR, z]} rotY={-Math.PI / 2} leather="leatherCognac" />
        ))}
        <Backwash pos={[rcx(r) + 0.8, FLOOR, iz0 + 0.75]} />
        <Shelving pos={[rcx(r) - 1.0, FLOOR, iz0 + 0.02]} w={1.4} items="leatherTan" />
        {stations.map((z) => <Pendant key={z} pos={[ix1 - 1.42, CEIL - 0.04, z]} drop={0.9} />)}
        {[ix0 + 1.3, ix0 + 2.6].map((x) => <Pendant key={x} pos={[x, CEIL - 0.04, iz0 + 1.4]} drop={1.1} />)}
      </Layer>

      <Layer k="furniture">
        <Sofa pos={[ix0 + 1.35, FLOOR, iz0 + 0.5]} seats={2} fabric="leatherCognac" cushion="leatherCognac" />
        <CoffeeTable pos={[ix0 + 1.35, FLOOR, iz0 + 1.45]} w={0.9} d={0.5} />
        <ReceptionDesk pos={[ix0 + 1.3, FLOOR, iz1 - 0.55]} rotY={Math.PI} w={1.4} accent="ledWarm" />
      </Layer>

      <Layer k="landscaping">
        <Planter x0={r.x0 - 1.2} x1={r.x0 - 0.3} z0={r.z0 + 0.3} z1={door[0] - 1.0} h={0.45} shrubs={2} seed={4} />
      </Layer>
    </group>
  )
}
