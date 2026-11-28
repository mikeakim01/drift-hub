import { LAYOUT as L, rcx, rcz, rw, rd, type WashroomBlock } from '../config/layout'
import { Ball, Block, Box, Cyl, Layer, Panel } from '../components/primitives'
import { Planter } from '../objects/Trees'
import { useSelectHandlers } from '../annotations/Hotspots'

const H = 3.3
const T = 0.2
const FLOOR = 0.15
const DOOR_H = 2.2

const SIGN: Record<WashroomBlock['rooms'][number], string> = {
  LADIES: 'signLadies', GENTS: 'signGents', ACCESSIBLE: 'accessibleSymbol', BABY: 'signBaby', STAFF: 'signStaff',
}

/** All washroom blocks of the active plan. */
export function Washrooms() {
  if (!L.washrooms.length) return null
  return <>{L.washrooms.map((w) => <WashroomPod key={w.id} w={w} />)}</>
}

/**
 * One washroom block, modelled in a local frame (doors on local +z) and turned
 * to face the walkway it opens onto. Rooms run the full depth of the block.
 */
function WashroomPod({ w }: { w: WashroomBlock }) {
  const sel = useSelectHandlers('wc')
  const west = w.door === 'west'
  // local width (along the door face) and depth
  const W = west ? rd(w.rect) : rw(w.rect)
  const D = west ? rw(w.rect) : rd(w.rect)
  const rot = west ? -Math.PI / 2 : 0
  const x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2
  const n = w.rooms.length
  const rw_ = W / n
  const rooms = w.rooms.map((kind, i) => ({ kind, a: x0 + i * rw_, b: x0 + (i + 1) * rw_ }))
  const doorW = Math.min(1.0, rw_ - 0.5)

  return (
    <group position={[rcx(w.rect), 0, rcz(w.rect)]} rotation={[0, rot, 0]} {...sel}>
      <Block x0={x0} x1={x1} y0={0} y1={FLOOR} z0={z0} z1={z1} m="concreteGrey" cast={false} />

      <Layer k="buildings">
        {/* back and end walls */}
        <Block x0={x0} x1={x1} y0={0} y1={H} z0={z0} z1={z0 + T} m="plaster" />
        <Block x0={x0} x1={x0 + T} y0={0} y1={H} z0={z0} z1={z1} m="plaster" />
        <Block x0={x1 - T} x1={x1} y0={0} y1={H} z0={z0} z1={z1} m="plaster" />
        {/* front wall with one door per room */}
        {rooms.map((r, i) => {
          const c = (r.a + r.b) / 2
          return (
            <group key={i}>
              <Block x0={r.a} x1={c - doorW / 2} y0={0} y1={H} z0={z1 - T} z1={z1} m="cladAnthracite" />
              <Block x0={c + doorW / 2} x1={r.b} y0={0} y1={H} z0={z1 - T} z1={z1} m="cladAnthracite" />
              <Block x0={c - doorW / 2} x1={c + doorW / 2} y0={DOOR_H} y1={H} z0={z1 - T} z1={z1} m="cladAnthracite" />
              {/* door leaf, slightly open */}
              <Block x0={c - doorW / 2 + 0.03} x1={c + doorW / 2 - 0.03} y0={FLOOR} y1={DOOR_H - 0.02} z0={z1 - T / 2 - 0.02} z1={z1 - T / 2 + 0.02} m="timberDark" />
              <Box size={[0.04, 0.25, 0.04]} pos={[c + doorW / 2 - 0.12, 1.05, z1 + 0.02]} m="brushed" />
              {/* room sign */}
              <Panel w={Math.min(1.0, rw_ - 0.2)} h={r.kind === 'ACCESSIBLE' ? Math.min(1.0, rw_ - 0.2) * 0.9 : 0.3} pos={[c, DOOR_H + 0.45, z1 + 0.02]} m={SIGN[r.kind] as never} depth={0.02} />
              {/* internal partition */}
              {i > 0 && <Block x0={r.a - 0.05} x1={r.a + 0.05} y0={FLOOR} y1={H - 0.4} z0={z0 + T} z1={z1 - T} m="whitePanel" />}
            </group>
          )
        })}
        {/* lime reveal + coping */}
        <Box size={[W + 0.1, 0.05, 0.05]} pos={[0, H - 0.25, z1 + 0.03]} m="ledLime" cast={false} />
        <Block x0={x0 - 0.04} x1={x1 + 0.04} y0={H} y1={H + 0.06} z0={z0 - 0.04} z1={z1 + 0.04} m="blackMetal" />
        {/* block name sign over the doors, where there is room */}
        {W >= 4 && <Panel w={Math.min(3.2, W - 0.6)} h={0.6} pos={[0, H + 0.45, z1 - 0.1]} m="signWC" depth={0.03} />}
        {/* canopy over the doors */}
        <Block x0={x0} x1={x1} y0={DOOR_H + 0.85} y1={DOOR_H + 0.95} z0={z1} z1={z1 + 0.9} m="blackMetal" />
      </Layer>

      <Layer k="roofs">
        <Block x0={x0 + T} x1={x1 - T} y0={H - 0.35} y1={H - 0.05} z0={z0 + T} z1={z1 - T} m="concreteGrey" />
        <Block x0={x0 + T} x1={x1 - T} y0={H - 0.05} y1={H - 0.01} z0={z0 + T} z1={z1 - T} m="roofSheet" />
      </Layer>

      <Layer k="interior">
        <Block x0={x0 + T} x1={x1 - T} y0={FLOOR} y1={FLOOR + 0.01} z0={z0 + T} z1={z1 - T} m="whitePanel" cast={false} />
        {rooms.map((r, i) => <RoomFit key={i} kind={r.kind} a={r.a + (i > 0 ? 0.05 : T)} b={r.b - (i < n - 1 ? 0.05 : T)} z0={z0 + T} z1={z1 - T} />)}
      </Layer>
    </group>
  )
}

function Toilet({ x, z, face = 1 }: { x: number; z: number; face?: 1 | -1 }) {
  return (
    <group position={[x, FLOOR, z]} rotation={[0, face === 1 ? 0 : Math.PI, 0]}>
      <Box size={[0.38, 0.4, 0.5]} pos={[0, 0.2, 0.05]} m="white" />
      <Box size={[0.42, 0.42, 0.18]} pos={[0, 0.55, -0.2]} m="white" />
    </group>
  )
}

function Basin({ x, z, w = 0.6 }: { x: number; z: number; w?: number }) {
  return (
    <group position={[x, FLOOR, z]}>
      <Box size={[w, 0.12, 0.45]} pos={[0, 0.82, 0]} m="concreteLight" />
      <Box size={[w * 0.6, 0.06, 0.32]} pos={[0, 0.89, 0.02]} m="white" />
      <Box size={[w, 0.7, 0.02]} pos={[0, 1.4, -0.23]} m="mirror" cast={false} />
    </group>
  )
}

/** Fittings for one room: stalls + basins, or a single accessible / baby / staff room. */
function RoomFit({ kind, a, b, z0, z1 }: { kind: WashroomBlock['rooms'][number]; a: number; b: number; z0: number; z1: number }) {
  const w = b - a
  const D = z1 - z0
  if (kind === 'LADIES' || kind === 'GENTS') {
    // basins by the door wall, cubicles along one side going back
    const stalls = Math.max(1, Math.floor((D - 1.9) / 1.1))
    const cx = a + 0.5
    return (
      <group>
        <Basin x={b - 0.35} z={z1 - 1.0} w={0.5} />
        {Array.from({ length: stalls }, (_, i) => {
          const sz = z0 + 0.1 + i * 1.1
          return (
            <group key={i}>
              <Toilet x={cx} z={sz + 0.55} face={1} />
              <Block x0={a} x1={a + 1.0} y0={FLOOR + 0.15} y1={2.1} z0={sz + 1.08} z1={sz + 1.12} m="cladAnthracite" />
              <Block x0={a + 1.0} x1={a + 1.04} y0={FLOOR + 0.15} y1={2.1} z0={sz + 0.1} z1={sz + 0.85} m="timberDark" />
            </group>
          )
        })}
        {kind === 'GENTS' && w > 1.9 && Array.from({ length: Math.min(3, stalls) }, (_, i) => (
          <Box key={i} size={[0.36, 0.55, 0.3]} pos={[b - 0.2, FLOOR + 0.85, z0 + 0.5 + i * 0.8]} m="white" />
        ))}
      </group>
    )
  }
  if (kind === 'ACCESSIBLE') {
    return (
      <group>
        <Toilet x={a + 0.5} z={z0 + 0.45} face={1} />
        <Cyl r={0.02} h={0.7} pos={[a + 0.05, FLOOR + 0.75, z0 + 0.6]} rot={[Math.PI / 2, 0, 0]} m="brushed" seg={8} />
        <Basin x={b - 0.35} z={z0 + 0.35} w={0.5} />
      </group>
    )
  }
  if (kind === 'BABY') {
    return (
      <group>
        <Box size={[Math.min(1.2, w - 0.2), 0.08, 0.7]} pos={[(a + b) / 2, FLOOR + 0.9, z0 + 0.4]} m="white" />
        <Box size={[Math.min(1.2, w - 0.2), 0.85, 0.6]} pos={[(a + b) / 2, FLOOR + 0.43, z0 + 0.35]} m="timber" />
        <Toilet x={(a + b) / 2} z={z1 - 1.6} face={-1} />
      </group>
    )
  }
  // STAFF: WC + shower
  return (
    <group>
      <Toilet x={a + 0.45} z={z0 + 0.45} face={1} />
      <Block x0={b - 1.0} x1={b} y0={FLOOR} y1={FLOOR + 0.05} z0={z0} z1={z0 + 1.0} m="whitePanel" cast={false} />
      <Block x0={b - 1.04} x1={b - 1.0} y0={FLOOR} y1={2.1} z0={z0} z1={z0 + 1.0} m="glassClear" cast={false} />
      <Cyl r={0.1} h={0.03} pos={[b - 0.5, 2.1, z0 + 0.3]} m="brushed" seg={12} />
      <Basin x={a + 0.4} z={z1 - 1.0} w={0.5} />
    </group>
  )
}

/** Street plaza in front of the barbershop: benches and planters beside the plaza washrooms. */
export function Plaza() {
  const f = L.forecourt
  const wc = L.washrooms.find((w) => w.id === 'wc-plaza')
  if (!f || !wc) return null
  const x0 = f.x0 + 0.6, x1 = wc.rect.x0 - 0.6
  const zc = rcz(wc.rect)
  const benches = [x0 + 0.9, (x0 + x1) / 2 + 0.6].filter((x) => x + 0.9 < x1)
  return (
    <group>
      <Layer k="furniture">
        {benches.map((x) => (
          <group key={x}>
            <Block x0={x - 0.9} x1={x + 0.9} y0={0.42} y1={0.47} z0={zc - 0.25} z1={zc + 0.25} m="timber" />
            {[-0.7, 0.7].map((d) => <Block key={d} x0={x + d - 0.06} x1={x + d + 0.06} y0={0.15} y1={0.42} z0={zc - 0.2} z1={zc + 0.2} m="concreteCharcoal" />)}
          </group>
        ))}
      </Layer>
      <Layer k="landscaping">
        <Planter x0={x0} x1={x1} z0={wc.rect.z0 + 0.1} z1={wc.rect.z0 + 0.9} h={0.45} shrubs={4} seed={12} />
      </Layer>
    </group>
  )
}

/**
 * Feature screen wall between the Chill & Grill deck and the courtyard
 * washrooms: a 3.6 m concrete wall (taller than the washroom parapet, so the
 * deck never sees the toilet block) dressed on the bar side with vertical
 * timber fins, a living green wall framed in lime LED, a backlit DRIFT HUB
 * sign and warm uplights rising from the deck planter.
 */
export function BarScreenWall() {
  const wc = L.washrooms.find((w) => w.id === 'wc-court')
  const sel = useSelectHandlers('bar')
  if (!wc) return null
  const b = L.bar
  const barNorth = b.z1 <= wc.rect.z0 + 0.01
  if (!barNorth && b.z0 < wc.rect.z1 - 0.01) return null
  const gap0 = barNorth ? b.z1 : wc.rect.z1
  const gap1 = barNorth ? wc.rect.z0 : b.z0
  const x0 = b.x0, x1 = b.x1
  const W = x1 - x0
  const HW = 3.6
  // local frame: wall along x, bar side faces local -z
  const cx = (x0 + x1) / 2
  const cz = (gap0 + gap1) / 2
  const lx0 = -W / 2, lx1 = W / 2
  const t0 = -0.12, t1 = 0.12 // core wall
  const green = { a: -1.8, b: 1.8, y0: 0.75, y1: 2.85 }
  const fins: number[] = []
  for (let x = lx0 + 0.25; x < lx1 - 0.2; x += 0.16) if (x < green.a - 0.2 || x > green.b + 0.2) fins.push(x)
  const leaves: [number, number, number][] = []
  for (let y = green.y0 + 0.16; y < green.y1 - 0.1; y += 0.26)
    for (let x = green.a + 0.18; x < green.b - 0.1; x += 0.26) {
      const k = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
      leaves.push([x + (k % 0.05), y, Math.abs(k % 1)])
    }
  const ups = [lx0 + 0.8, -2.6, 2.6, lx1 - 0.8].filter((x, i, a) => a.indexOf(x) === i)

  return (
    <group position={[cx, 0, cz]} rotation={[0, barNorth ? 0 : Math.PI, 0]} {...sel}>
      <Layer k="buildings">
        {/* concrete core + coping */}
        <Block x0={lx0} x1={lx1} y0={0} y1={HW} z0={t0} z1={t1} m="concreteCharcoal" />
        <Block x0={lx0 - 0.03} x1={lx1 + 0.03} y0={HW} y1={HW + 0.08} z0={t0 - 0.12} z1={t1 + 0.03} m="blackMetal" />
        {/* warm LED wash under the coping lip */}
        <Box size={[W - 0.2, 0.03, 0.03]} pos={[0, HW - 0.03, t0 - 0.1]} m="ledWarm" cast={false} />
        {/* west end: steel end plate with a lime LED line */}
        <Block x0={lx0 - 0.04} x1={lx0} y0={0} y1={HW} z0={t0 - 0.06} z1={t1} m="blackMetal" />
        <Box size={[0.03, HW - 0.4, 0.03]} pos={[lx0 - 0.05, HW / 2, t0 - 0.02]} m="ledLime" cast={false} />
        {/* vertical timber fins either side of the green wall */}
        {fins.map((x) => <Block key={x} x0={x - 0.025} x1={x + 0.025} y0={0.62} y1={HW - 0.15} z0={t0 - 0.09} z1={t0} m="timber" />)}
        {/* living wall: dark backing, foliage cushions, lime LED frame */}
        <Block x0={green.a} x1={green.b} y0={green.y0} y1={green.y1} z0={t0 - 0.05} z1={t0} m="cladBlack" />
        {[[green.a, green.b, green.y1, green.y1 + 0.04], [green.a, green.b, green.y0 - 0.04, green.y0]].map(([a, c, y0, y1], i) => (
          <Block key={i} x0={a - 0.04} x1={c + 0.04} y0={y0} y1={y1} z0={t0 - 0.2} z1={t0 - 0.05} m="blackMetal" />
        ))}
        {[green.a - 0.04, green.b].map((x) => <Block key={x} x0={x} x1={x + 0.04} y0={green.y0} y1={green.y1} z0={t0 - 0.2} z1={t0 - 0.05} m="blackMetal" />)}
        <Box size={[green.b - green.a + 0.1, 0.025, 0.025]} pos={[0, green.y1 + 0.05, t0 - 0.2]} m="ledLime" cast={false} />
        {/* backlit tagline above the green wall */}
        <Panel w={3.0} h={0.7} pos={[0, green.y1 + 0.42, t0 - 0.03]} rot={[0, Math.PI, 0]} m="signWall" depth={0.03} />
      </Layer>
      <Layer k="landscaping">
        {leaves.map(([x, y, k], i) => (
          <Box key={i} size={[0.3, 0.3, 0.16 + k * 0.08]} pos={[x, y, t0 - 0.1 - k * 0.04]} m={i % 5 === 0 ? 'foliageLight' : i % 3 === 0 ? 'foliageDark' : 'foliage'} cast={false} />
        ))}
        {/* trailing clumps for depth */}
        {leaves.filter((_, i) => i % 4 === 1).map(([x, y, k], i) => (
          <Ball key={`b${i}`} r={0.16 + k * 0.08} pos={[x + 0.1, y - 0.05, t0 - 0.24]} scale={[1, 0.8, 0.6]} m={i % 2 ? 'foliageLight' : 'foliage'} />
        ))}
      </Layer>
      <Layer k="interior">
        {/* uplights in front of the fins */}
        {ups.map((x) => (
          <group key={x}>
            <Box size={[0.14, 0.06, 0.1]} pos={[x, 0.65, t0 - 0.16]} m="blackMetal" />
            <Box size={[0.1, 0.012, 0.06]} pos={[x, 0.685, t0 - 0.16]} m="ledWarm" cast={false} />
          </group>
        ))}
      </Layer>
    </group>
  )
}
