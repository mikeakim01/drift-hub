import { LAYOUT as L, rcx } from '../config/layout'
import { STANDARDS as S } from '../config/site'
import { Block, Box, CurtainWall, Layer, Panel, Wall } from '../components/primitives'
import { RacingRig } from '../objects/RacingRig'
import { Sofa, CoffeeTable, ReceptionDesk, Shelving } from '../objects/Furniture'
import { LedStrip } from '../objects/Fixtures'
import { useSelectHandlers } from '../annotations/Hotspots'

const H = S.simHeight
const CEIL = H - 0.6
const T = S.wallThickness
const FLOOR = 0.15

/** Sim Lounge — acoustically treated box with three rigs, spectator tier and leaderboard. */
export function SimLounge() {
  const r = L.sim
  const cx = rcx(r)
  const doorZ: [number, number] = [r.z1 - 2.6, r.z1 - 0.8]
  const winZ: [number, number] = [r.z0 + 3.0, doorZ[0] - 0.6]
  const sel = useSelectHandlers('sim')
  const ix0 = r.x0 + T, ix1 = r.x1 - T, iz0 = r.z0 + T, iz1 = r.z1 - T
  const rigZ = iz0 + 2.6
  const rigXs = [cx - 2.6, cx, cx + 2.6]

  return (
    <group {...sel}>
      {/* slab + rubber sports floor */}
      <Block x0={r.x0} x1={r.x1} y0={0} y1={FLOOR} z0={r.z0} z1={r.z1} m="polishedDark" cast={false} />
      <Block x0={ix0} x1={ix1} y0={FLOOR} y1={FLOOR + 0.01} z0={iz0} z1={iz1 - 2.6} m="rubberFloor" cast={false} />

      <Layer k="buildings">
        {/* north, east, south: solid insulated walls (clad exterior) */}
        <Block x0={r.x0} x1={r.x1} y0={0} y1={H} z0={r.z0} z1={r.z0 + T} m="cladAnthracite" />
        <Block x0={r.x1 - T} x1={r.x1} y0={0} y1={H} z0={r.z0} z1={r.z1} m="cladAnthracite" />
        <Block x0={r.x0} x1={r.x1} y0={0} y1={H} z0={r.z1 - T} z1={r.z1} m="cladAnthracite" />
        {/* west façade: concrete plinth, dark ribbon window, glazed entrance */}
        <Wall axis="z" from={r.z0} to={r.z1 - T} at={r.x0 + T / 2} t={T} y1={H} m="cladAnthracite"
          openings={[{ a0: winZ[0], a1: winZ[1], top: 2.8, bottom: 0.9 }, { a0: doorZ[0], a1: doorZ[1], top: 2.7 }]} />
        <Block x0={r.x0 - 0.02} x1={r.x0 + 0.02} y0={0} y1={0.9} z0={r.z0} z1={winZ[1]} m="concreteCharcoal" />
        <CurtainWall axis="z" from={winZ[0]} to={winZ[1]} at={r.x0 + 0.1} y0={0.9} y1={2.8} module={1.4} glass="glassDark" />
        <CurtainWall axis="z" from={doorZ[0]} to={doorZ[1]} at={r.x0 + 0.1} y0={FLOOR} y1={2.7} module={0.9} transom={2.25} glass="glassDark" skip={[[doorZ[0], doorZ[1]]]} />
        {/* entrance canopy + signage + LED reveal */}
        <Block x0={r.x0 - 1.4} x1={r.x0} y0={2.95} y1={3.1} z0={doorZ[0] - 0.4} z1={doorZ[1] + 0.4} m="blackMetal" />
        <Box size={[0.03, 0.03, doorZ[1] - doorZ[0] + 0.8]} pos={[r.x0 - 1.39, 2.94, (doorZ[0] + doorZ[1]) / 2]} m="ledLime" cast={false} />
        <Panel w={4.6} h={0.9} pos={[r.x0 - 0.04, 3.55, (winZ[0] + winZ[1]) / 2]} rot={[0, -Math.PI / 2, 0]} m="signSim" depth={0.03} />
        <Box size={[0.04, 0.04, r.z1 - r.z0]} pos={[r.x0 - 0.02, 3.0, (r.z0 + r.z1) / 2]} m="ledLime" cast={false} />
        {/* parapet coping */}
        <Block x0={r.x0 - 0.03} x1={r.x1 + 0.03} y0={H} y1={H + 0.06} z0={r.z0 - 0.03} z1={r.z1 + 0.03} m="blackMetal" />
      </Layer>

      <Layer k="roofs">
        <Block x0={ix0} x1={ix1} y0={CEIL - 0.04} y1={CEIL} z0={iz0} z1={iz1} m="plaster" cast={false} />
        <Block x0={r.x0 + T} x1={r.x1 - T} y0={CEIL} y1={CEIL + 0.3} z0={r.z0 + T} z1={r.z1 - T} m="concreteGrey" />
        <Block x0={r.x0 + T} x1={r.x1 - T} y0={CEIL + 0.3} y1={CEIL + 0.34} z0={r.z0 + T} z1={r.z1 - T} m="roofSheet" />
        <Block x0={r.x1 - 3.2} x1={r.x1 - 1.6} y0={CEIL + 0.34} y1={CEIL + 0.9} z0={r.z0 + 1} z1={r.z0 + 2} m="galv" />
      </Layer>

      <Layer k="interior">
        {/* acoustic lining (dark) with lime feature panels */}
        <Block x0={ix0} x1={ix1} y0={FLOOR} y1={CEIL} z0={iz0} z1={iz0 + 0.05} m="acoustic" />
        <Block x0={ix1 - 0.05} x1={ix1} y0={FLOOR} y1={CEIL} z0={iz0} z1={iz1} m="acoustic" />
        <Block x0={ix0} x1={ix1} y0={FLOOR} y1={CEIL} z0={iz1 - 0.05} z1={iz1} m="acoustic" />
        {[cx - 1.3, cx + 1.3].map((x) => (
          <Block key={x} x0={x - 0.3} x1={x + 0.3} y0={0.5} y1={CEIL - 0.4} z0={iz0 + 0.05} z1={iz0 + 0.09} m="acousticLime" />
        ))}
        {/* black acoustic ceiling with lime LED rings */}
        {[iz0 + 1.6, iz0 + 3.4, iz1 - 2.0].map((z) => (
          <LedStrip key={z} from={[ix0 + 0.6, CEIL - 0.06, z]} to={[ix1 - 0.6, CEIL - 0.06, z]} m="ledLime" t={0.04} />
        ))}
        <LedStrip from={[ix0 + 0.1, FLOOR + 0.05, iz0 + 0.08]} to={[ix1 - 0.1, FLOOR + 0.05, iz0 + 0.08]} m="ledLime" />
        {/* leaderboard wall */}
        <Panel w={4.4} h={1.65} pos={[cx, 2.75, iz0 + 0.11]} m="leaderboard" depth={0.05} />

        {/* three rigs facing the north wall */}
        {rigXs.map((x, i) => (
          <RacingRig key={i} pos={[x, FLOOR + 0.01, rigZ]} screens={i === 1 ? ['simL2', 'simC2', 'simR2'] : ['simL', 'simC', 'simR']} />
        ))}
        {/* rig bays separated by low acoustic screens */}
        {[cx - 1.3, cx + 1.3].map((x) => (
          <Block key={x} x0={x - 0.03} x1={x + 0.03} y0={FLOOR} y1={1.3} z0={iz0 + 0.9} z1={rigZ + 0.9} m="glassDark" cast={false} />
        ))}
        {/* raised spectator tier */}
        <Block x0={cx - 2.6} x1={ix1} y0={FLOOR} y1={FLOOR + 0.3} z0={iz1 - 2.6} z1={iz1} m="timberDark" />
        <Box size={[ix1 - cx + 2.6, 0.03, 0.03]} pos={[(cx - 2.6 + ix1) / 2, FLOOR + 0.31, iz1 - 2.6]} m="ledLime" cast={false} />
        {/* lockers / merch */}
        <Shelving pos={[ix0 + 0.05, FLOOR, iz0 + 1.2]} rotY={Math.PI / 2} w={1.4} items="plasticBlack" />
      </Layer>

      <Layer k="furniture">
        <Sofa pos={[cx - 1.4, FLOOR + 0.3, iz1 - 1.15]} rotY={Math.PI} seats={3} fabric="leatherBlack" cushion="fabricCharcoal" />
        <Sofa pos={[cx + 1.6, FLOOR + 0.3, iz1 - 1.15]} rotY={Math.PI} seats={3} fabric="leatherBlack" cushion="fabricCharcoal" />
        <CoffeeTable pos={[cx + 0.1, FLOOR + 0.3, iz1 - 1.9]} w={0.9} d={0.5} />
        <ReceptionDesk pos={[ix0 + 1.1, FLOOR, doorZ[0] - 1.1]} w={1.6} />
      </Layer>
    </group>
  )
}
