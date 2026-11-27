import { LAYOUT as L } from '../config/layout'
import { STANDARDS as S } from '../config/site'
import { Block, Box, Panel } from '../components/primitives'

const T = 0.2

/** Perimeter: 2.4 m charcoal concrete walls on three sides, low wall + railing to the street, gates and entrance pylon. */
export function Boundary() {
  const s = L.site
  const H = S.boundaryWallHeight
  const fz0 = s.z1 - T
  const { vehicleIn: vin, vehicleOut: vout, pedestrian: ped } = L.gates
  const frontRuns: [number, number][] = [
    [s.x0, vin[0]],
    [vin[1], vout[0]],
    [vout[1], ped[0]],
    [ped[1], s.x1],
  ].filter(([a, b]) => b - a > 0.05) as [number, number][]

  return (
    <group>
      {/* west / east / rear walls with coping */}
      <Block x0={s.x0} x1={s.x0 + T} y0={0} y1={H} z0={s.z0} z1={fz0} m="concreteCharcoal" />
      <Block x0={s.x1 - T} x1={s.x1} y0={0} y1={H} z0={s.z0} z1={fz0} m="concreteCharcoal" />
      <Block x0={s.x0} x1={s.x1} y0={0} y1={H} z0={s.z0} z1={s.z0 + T} m="concreteCharcoal" />
      <Block x0={s.x0 - 0.03} x1={s.x0 + T + 0.03} y0={H} y1={H + 0.06} z0={s.z0} z1={fz0} m="blackMetal" />
      <Block x0={s.x1 - T - 0.03} x1={s.x1 + 0.03} y0={H} y1={H + 0.06} z0={s.z0} z1={fz0} m="blackMetal" />
      <Block x0={s.x0} x1={s.x1} y0={H} y1={H + 0.06} z0={s.z0 - 0.03} z1={s.z0 + T + 0.03} m="blackMetal" />

      {/* street frontage: low wall + horizontal-bar railing */}
      {frontRuns.map(([a, b], i) => (
        <group key={i}>
          <Block x0={a} x1={b} y0={0} y1={S.frontWallHeight} z0={fz0} z1={s.z1} m="concreteCharcoal" />
          <Block x0={a} x1={b} y0={S.frontWallHeight} y1={S.frontWallHeight + 0.05} z0={fz0 - 0.02} z1={s.z1 + 0.02} m="blackMetal" />
          {[1.15, 1.4, 1.65].map((y) => (
            <Block key={y} x0={a} x1={b} y0={y} y1={y + 0.05} z0={s.z1 - 0.12} z1={s.z1 - 0.08} m="blackMetal" />
          ))}
          {Array.from({ length: Math.max(2, Math.ceil((b - a) / 2) + 1) }, (_, k) => {
            const n = Math.max(2, Math.ceil((b - a) / 2) + 1)
            const x = a + 0.05 + ((b - a - 0.1) * k) / (n - 1)
            return <Box key={k} size={[0.06, 0.85, 0.06]} pos={[x, S.frontWallHeight + 0.42, s.z1 - 0.1]} m="blackMetal" />
          })}
        </group>
      ))}

      {/* gate posts with IN / OUT signage */}
      <GatePost x={vin[0] + 0.2} sign="signIn" />
      <GatePost x={vin[1] - 0.2} sign="signIn" />
      <GatePost x={vout[0] + 0.2} sign="signOut" />
      <GatePost x={vout[1] - 0.2} sign="signOut" />

      {/* sliding gate leaves (open, parked behind the frontage) */}
      <GateLeaf x0={vin[1]} len={vin[1] - vin[0] + 0.2} z={s.z1 - 0.32} />
      <GateLeaf x0={vout[0] - (vout[1] - vout[0] + 0.2)} len={vout[1] - vout[0] + 0.2} z={s.z1 - 0.45} />

      {/* pedestrian entrance portal */}
      <PedestrianPortal x0={ped[0]} x1={ped[1]} z={s.z1 - 0.1} />

      {/* entrance pylon in front planter */}
      <Pylon x={(L.frontPlanter.x0 + L.frontPlanter.x1) / 2} z={(L.frontPlanter.z0 + L.frontPlanter.z1) / 2} />
    </group>
  )
}

function GatePost({ x, sign }: { x: number; sign: 'signIn' | 'signOut' }) {
  const z = L.site.z1 - 0.15
  return (
    <group>
      <Box size={[0.4, 2.6, 0.4]} pos={[x, 1.3, z]} m="blackMetal" />
      <Box size={[0.42, 0.04, 0.42]} pos={[x, 2.62, z]} m="ledLime" cast={false} />
      <Panel w={0.34} h={0.17} pos={[x, 2.1, z + 0.205]} m={sign} />
    </group>
  )
}

function GateLeaf({ x0, len, z }: { x0: number; len: number; z: number }) {
  const h = 1.8
  return (
    <group>
      <Block x0={x0} x1={x0 + len} y0={0.08} y1={0.14} z0={z - 0.03} z1={z + 0.03} m="blackMetal" />
      <Block x0={x0} x1={x0 + len} y0={h - 0.06} y1={h} z0={z - 0.03} z1={z + 0.03} m="blackMetal" />
      {Array.from({ length: Math.floor(len / 0.14) }, (_, i) => (
        <Box key={i} size={[0.04, h - 0.2, 0.04]} pos={[x0 + 0.07 + i * 0.14, h / 2 + 0.04, z]} m="blackMetal" />
      ))}
    </group>
  )
}

function PedestrianPortal({ x0, x1, z }: { x0: number; x1: number; z: number }) {
  const h = 3.4
  const cx = (x0 + x1) / 2
  return (
    <group>
      <Box size={[0.25, h, 0.25]} pos={[x0 + 0.13, h / 2, z]} m="blackMetal" />
      <Box size={[0.25, h, 0.25]} pos={[x1 - 0.13, h / 2, z]} m="blackMetal" />
      <Box size={[x1 - x0 + 0.3, 0.5, 0.3]} pos={[cx, h + 0.1, z]} m="blackMetal" />
      <Panel w={x1 - x0 - 0.2} h={0.42} pos={[cx, h + 0.1, z + 0.16]} m="signLogo" depth={0.02} />
      <Panel w={x1 - x0 - 0.2} h={0.42} pos={[cx, h + 0.1, z - 0.16]} rot={[0, Math.PI, 0]} m="signLogo" depth={0.02} />
      <Box size={[x1 - x0 + 0.3, 0.03, 0.32]} pos={[cx, h - 0.16, z]} m="ledLime" cast={false} />
    </group>
  )
}

function Pylon({ x, z }: { x: number; z: number }) {
  const h = 6.2
  return (
    <group position={[x, 0, z]}>
      <Box size={[1.9, 0.4, 0.9]} pos={[0, 0.2, 0]} m="concreteCharcoal" />
      <Box size={[1.5, h, 0.5]} pos={[0, h / 2 + 0.4, 0]} m="blackMetal" />
      <Box size={[0.06, h - 0.3, 0.52]} pos={[-0.78, h / 2 + 0.4, 0]} m="ledLime" cast={false} />
      {/* vertical wordmark, both faces */}
      <Panel w={5.0} h={1.17} pos={[0, 3.6, 0.255]} rot={[0, 0, Math.PI / 2]} m="signLogo" depth={0.01} />
      <Panel w={5.0} h={1.17} pos={[0, 3.6, -0.255]} rot={[0, Math.PI, Math.PI / 2]} m="signLogo" depth={0.01} />
      <Box size={[1.56, 0.08, 0.56]} pos={[0, h + 0.44, 0]} m="ledLime" cast={false} />
    </group>
  )
}
