import { LAYOUT as L, rcx } from '../config/layout'
import { STANDARDS as S } from '../config/site'
import { bayAz, bayBz } from '../config/views'
import { Block, Box, CurtainWall, Layer, Panel, SteelColumn, Wall } from '../components/primitives'
import { PressureWasher, FoamStation, SwingBoom, ChemicalDrums, HighBay } from '../objects/WashEquipment'
import { useSelectHandlers } from '../annotations/Hotspots'

const T = S.washWall
const EAVE = S.washEaveHeight
const DOOR_W = 3.6
const DOOR_H = 4.2

/** DRIFT HUB Wash — two-bay west→east drive-through, steel portal frame, monopitch roof. */
export function CarWash() {
  const c = L.carWash
  const cx = rcx(c)
  const midZ0 = bayAz + S.washBayClearWidth / 2
  const midZ1 = midZ0 + T
  const doors = [bayAz, bayBz].map((z) => ({ a0: z - DOOR_W / 2, a1: z + DOOR_W / 2, top: DOOR_H }))
  const frames = [c.x0 + T + 0.15, c.x0 + 4.0, c.x1 - 4.0, c.x1 - T - 0.15]
  const sel = useSelectHandlers('carwash')

  return (
    <group {...sel}>
      {/* floor: epoxy sealed slab with trench drains */}
      <Block x0={c.x0} x1={c.x1} y0={0} y1={0.06} z0={c.z0} z1={c.z1} m="epoxy" cast={false} />
      {[bayAz, bayBz].map((z) => (
        <group key={z}>
          <Block x0={c.x0 + 0.5} x1={c.x1 - 0.5} y0={0.06} y1={0.065} z0={z - 0.14} z1={z + 0.14} m="drainGrate" cast={false} />
          <Block x0={c.x0 + 0.35} x1={c.x0 + 0.6} y0={0.06} y1={0.065} z0={z - 1.8} z1={z + 1.8} m="drainGrate" cast={false} />
          <Block x0={c.x1 - 0.6} x1={c.x1 - 0.35} y0={0.06} y1={0.065} z0={z - 1.8} z1={z + 1.8} m="drainGrate" cast={false} />
        </group>
      ))}

      <Layer k="buildings">
        {/* north wall (rear lane side) */}
        <Block x0={c.x0} x1={c.x1} y0={0} y1={EAVE} z0={c.z0} z1={c.z0 + T} m="concreteCharcoal" />
        <Block x0={c.x0 + T} x1={c.x1 - T} y0={0.06} y1={2.4} z0={c.z0 + T} z1={c.z0 + T + 0.02} m="whitePanel" />
        {/* end walls with two 3.6 × 4.2 m openings each */}
        <Wall axis="z" from={c.z0} to={c.z1} at={c.x0 + T / 2} t={T} y1={EAVE} m="concreteCharcoal" openings={doors} />
        <Wall axis="z" from={c.z0} to={c.z1} at={c.x1 - T / 2} t={T} y1={EAVE} m="concreteCharcoal" openings={doors} />
        {/* cladding fascia bands above doors */}
        <Block x0={c.x0 - 0.06} x1={c.x0} y0={DOOR_H + 0.2} y1={EAVE} z0={c.z0} z1={c.z1} m="cladBlack" />
        <Block x0={c.x1} x1={c.x1 + 0.06} y0={DOOR_H + 0.2} y1={EAVE} z0={c.z0} z1={c.z1} m="cladBlack" />
        {/* lime door surrounds (entry guidance) + shutter boxes */}
        {[bayAz, bayBz].map((z) => (
          <group key={z}>
            {[c.x0 - 0.03, c.x1 + 0.03].map((x) => (
              <group key={x}>
                <Box size={[0.04, DOOR_H, 0.06]} pos={[x, DOOR_H / 2, z - DOOR_W / 2 - 0.03]} m="ledLime" cast={false} />
                <Box size={[0.04, DOOR_H, 0.06]} pos={[x, DOOR_H / 2, z + DOOR_W / 2 + 0.03]} m="ledLime" cast={false} />
                <Box size={[0.04, 0.06, DOOR_W + 0.12]} pos={[x, DOOR_H + 0.03, z]} m="ledLime" cast={false} />
              </group>
            ))}
            {[c.x0 + T + 0.25, c.x1 - T - 0.25].map((x) => (
              <group key={x}>
                <Box size={[0.42, 0.42, DOOR_W + 0.3]} pos={[x, DOOR_H + 0.3, z]} m="galv" />
                <Box size={[0.08, DOOR_H, 0.1]} pos={[x - 0.1, DOOR_H / 2, z - DOOR_W / 2 + 0.05]} m="galv" />
                <Box size={[0.08, DOOR_H, 0.1]} pos={[x - 0.1, DOOR_H / 2, z + DOOR_W / 2 - 0.05]} m="galv" />
              </group>
            ))}
          </group>
        ))}

        {/* central partition: solid ends for equipment, glazed middle */}
        <Block x0={c.x0 + T} x1={c.x1 - T} y0={0.06} y1={1.2} z0={midZ0} z1={midZ1} m="concreteGrey" />
        <Block x0={c.x0 + T} x1={c.x0 + 2.0} y0={1.2} y1={EAVE} z0={midZ0} z1={midZ1} m="concreteGrey" />
        <Block x0={c.x1 - 2.0} x1={c.x1 - T} y0={1.2} y1={EAVE} z0={midZ0} z1={midZ1} m="concreteGrey" />
        <CurtainWall axis="x" from={c.x0 + 2.0} to={c.x1 - 2.0} at={(midZ0 + midZ1) / 2} y0={1.2} y1={4.2} module={1.25} glass="glassClear" />
        <Block x0={c.x0 + 2.0} x1={c.x1 - 2.0} y0={4.2} y1={EAVE} z0={midZ0 + 0.1} z1={midZ1 - 0.1} m="whitePanel" />

        {/* south façade: plinth, full-width glazing, clad band with signage */}
        <Block x0={c.x0} x1={c.x1} y0={0} y1={1.0} z0={c.z1 - T} z1={c.z1} m="concreteCharcoal" />
        <CurtainWall axis="x" from={c.x0 + T} to={c.x1 - T} at={c.z1 - T / 2} y0={1.0} y1={3.9} module={1.45} transom={3.2} glass="glassDark" />
        <Block x0={c.x0} x1={c.x1} y0={3.9} y1={EAVE} z0={c.z1 - T} z1={c.z1} m="cladAnthracite" />
        <Box size={[c.x1 - c.x0, 0.05, 0.05]} pos={[cx, 3.93, c.z1 + 0.03]} m="ledLime" cast={false} />
        <Panel w={6.4} h={1.5} pos={[cx, 4.95, c.z1 + 0.04]} m="signLogoTag" depth={0.04} />
        <Panel w={4.4} h={1.29} pos={[c.x0 - 0.1, 5.1, (bayAz + bayBz) / 2]} rot={[0, -Math.PI / 2, 0]} m="signLogoWash" depth={0.04} />

        {/* exposed steel portal frames + purlins */}
        {frames.map((x) => (
          <group key={x}>
            <SteelColumn x={x} z={c.z0 + T + 0.12} h={EAVE - 0.3} y0={0.06} />
            <SteelColumn x={x} z={c.z1 - T - 0.12} h={EAVE - 0.3} y0={0.06} />
            <Block x0={x - 0.08} x1={x + 0.08} y0={EAVE - 0.4} y1={EAVE - 0.05} z0={c.z0 + T} z1={c.z1 - T} m="blackMetal" />
          </group>
        ))}
        {[c.z0 + 1.6, bayAz + 1.8, midZ1 + 1.0, bayBz + 1.6].map((z) => (
          <Block key={z} x0={c.x0 + T} x1={c.x1 - T} y0={EAVE - 0.18} y1={EAVE - 0.05} z0={z - 0.05} z1={z + 0.05} m="blackMetal" />
        ))}
      </Layer>

      <Layer k="roofs">
        <WashRoof />
      </Layer>

      <Layer k="interior">
        {/* bay A equipment on north wall */}
        <PressureWasher pos={[cx - 2.4, 0.06, c.z0 + T + 0.02]} />
        <FoamStation pos={[cx + 2.6, 0.06, c.z0 + T + 0.55]} />
        <SwingBoom pos={[cx, EAVE - 0.35, bayAz]} angle={0.6} len={2.2} />
        {/* bay B equipment on solid partition end */}
        <PressureWasher pos={[c.x0 + 1.15, 0.06, midZ1]} />
        <FoamStation pos={[c.x1 - 1.6, 0.06, midZ1 + 0.5]} />
        <SwingBoom pos={[cx, EAVE - 0.35, bayBz]} angle={-2.4} len={2.2} />
        <ChemicalDrums pos={[c.x1 - 1.2, 0.06, c.z0 + T + 0.45]} />
        {[bayAz, bayBz].map((z) =>
          [-1, 1].map((s) => [c.x0 + 2.6, cx, c.x1 - 2.6].map((x) => <HighBay key={`${z}${s}${x}`} pos={[x, EAVE - 0.55, z + s * 1.3]} len={2.0} />)),
        )}
        {/* wet floor sheen + foam around the washing car */}
        <Block x0={cx - 2.9} x1={cx + 2.9} y0={0.06} y1={0.068} z0={bayAz - 1.7} z1={bayAz + 1.7} m="water" cast={false} />
      </Layer>
    </group>
  )
}

function WashRoof() {
  const c = L.carWash
  const ov = 0.45 // overhang
  const z0 = c.z0 - 0.2
  const z1 = c.z1 + ov + 0.6
  const yLow = EAVE + 0.05
  const yHigh = EAVE + 0.55
  const run = z1 - z0
  const ang = Math.atan2(yHigh - yLow, run)
  const len = Math.hypot(run, yHigh - yLow)
  const cz = (z0 + z1) / 2
  const cy = (yLow + yHigh) / 2
  const w = c.x1 - c.x0 + ov * 2
  return (
    <group>
      <group position={[(c.x0 + c.x1) / 2, cy, cz]} rotation={[-ang, 0, 0]}>
        <Box size={[w, 0.12, len]} m="roofSheet" />
        {/* fascia */}
        <Box size={[w + 0.04, 0.42, 0.06]} pos={[0, -0.1, len / 2]} m="blackMetal" />
        <Box size={[w + 0.04, 0.3, 0.06]} pos={[0, -0.05, -len / 2]} m="blackMetal" />
        <Box size={[0.06, 0.42, len]} pos={[-w / 2, -0.1, 0]} m="blackMetal" />
        <Box size={[0.06, 0.42, len]} pos={[w / 2, -0.1, 0]} m="blackMetal" />
        <Box size={[w, 0.03, 0.04]} pos={[0, -0.32, len / 2 - 0.05]} m="ledLime" cast={false} />
        {/* soffit under the overhang */}
        <Box size={[w, 0.03, ov + 0.6]} pos={[0, -0.09, len / 2 - (ov + 0.6) / 2]} m="timber" />
      </group>
    </group>
  )
}
