import { useMemo } from 'react'
import { LAYOUT as L, rcx, rcz } from '../config/layout'
import { Block, Flat, Layer } from '../components/primitives'
import { MergedRects, MergedArrows, Decal, type FlatRect } from '../components/merged'

const WALK = 0.15
const NORTH = 0, EAST = -Math.PI / 2, SOUTH = Math.PI

/** Zebra crossing extent across the centre (outbound) lane. */
export const ZEBRA = { z0: L.crossWalk.z0 - 0.2, z1: L.crossWalk.z0 - 0.2 + 2.4 }

/** Hard surfaces: asphalt lanes, raised pedestrian walkways, kerbs, buffer planters and painted markings. */
export function Circulation() {
  const s = L.site
  const buffSegs: [number, number][] = [
    [L.vehicleBuffer.z0, ZEBRA.z0],
    [ZEBRA.z1, L.vehicleBuffer.z1],
  ]
  return (
    <group>
      {/* vehicle domain asphalt (lanes + bays) */}
      <Flat x0={s.x0 + 0.2} x1={L.centerLane.x1} z0={L.main.z0 + 0.2} z1={s.z1} y={0.02} m="asphalt" />
      {/* west hedge kerb strip */}
      <Block x0={s.x0 + 0.2} x1={L.westLane.x0} y0={0} y1={WALK} z0={L.main.z0 + 0.2} z1={s.z1 - 0.2} m="kerb" cast={false} />

      {/* raised walkways */}
      <Block x0={L.median.x0} x1={L.median.x1} y0={0} y1={WALK} z0={L.median.z0} z1={L.frontPlanter.z0} m="paving" cast={false} />
      <Block x0={L.westLane.x1} x1={L.centerLane.x0} y0={0} y1={WALK} z0={L.crossWalk.z0} z1={L.crossWalk.z1} m="paving" cast={false} />
      {/* pedestrian spine (+ strip to building line) */}
      <Block x0={L.pedestrianSpine.x0} x1={L.stack[0].x0} y0={0} y1={WALK} z0={L.pedestrianSpine.z0} z1={s.z1} m="paving" cast={false} />
      {/* crossing landing through the buffer */}
      <Block x0={L.vehicleBuffer.x0} x1={L.vehicleBuffer.x1} y0={0} y1={WALK} z0={ZEBRA.z0} z1={ZEBRA.z1} m="paving" cast={false} />
      {/* gaps between east buildings */}
      {L.stack.slice(1).map((r, i) => (
        <Block key={i} x0={r.x0} x1={r.x1} y0={0} y1={WALK} z0={L.stack[i].z1} z1={r.z0} m="pavingDark" cast={false} />
      ))}
      {/* street forecourt in front of the street-facing building */}
      {L.forecourt && <Block x0={L.forecourt.x0} x1={L.forecourt.x1} y0={0} y1={WALK} z0={L.forecourt.z0} z1={L.forecourt.z1} m="paving" cast={false} />}
      {/* buffer planter kerbs (planting added in Landscaping) */}
      {buffSegs.map(([a, b], i) => (
        <group key={i}>
          <Block x0={L.vehicleBuffer.x0} x1={L.vehicleBuffer.x1} y0={0} y1={0.45} z0={a} z1={b} m="concreteCharcoal" />
        </group>
      ))}
      {/* front planter kerb */}
      <Block x0={L.frontPlanter.x0} x1={L.frontPlanter.x1} y0={0} y1={0.3} z0={L.frontPlanter.z0} z1={L.frontPlanter.z1} m="concreteCharcoal" />

      {/* raised zebra table across the outbound lane */}
      <Block x0={L.centerLane.x0} x1={L.centerLane.x1} y0={0} y1={0.08} z0={ZEBRA.z0} z1={ZEBRA.z1} m="asphalt" cast={false} />

      {/* service yard slab */}
      <Flat x0={L.serviceYard.x0} x1={L.serviceYard.x1} z0={L.serviceYard.z0} z1={L.serviceYard.z1} y={0.025} m="concreteGrey" />

      <Layer k="parking">
        <LaneMarkings />
      </Layer>
    </group>
  )
}

function LaneMarkings() {
  const { white, zebra, yellow, lime, arrows } = useMemo(() => {
    const white: FlatRect[] = []
    const zebra: FlatRect[] = []
    const yellow: FlatRect[] = []
    const lime: FlatRect[] = []
    const cl = L.centerLane
    // zebra stripes (parallel to traffic)
    for (let x = cl.x0 + 0.25; x + 0.5 <= cl.x1 - 0.2; x += 1.0) zebra.push({ x0: x, x1: x + 0.5, z0: ZEBRA.z0 + 0.15, z1: ZEBRA.z1 - 0.15 })
    // stop line at exit
    white.push({ x0: cl.x0 + 0.2, x1: cl.x1 - 0.2, z0: L.site.z1 - 0.9, z1: L.site.z1 - 0.6 })
    // give-way dashes before zebra (southbound traffic approaches from north)
    for (let x = cl.x0 + 0.2; x < cl.x1 - 0.4; x += 0.9) white.push({ x0: x, x1: x + 0.5, z0: ZEBRA.z0 - 1.2, z1: ZEBRA.z0 - 1.0 })
    // no-stopping double yellow along rear boundary (emergency / service route)
    for (const z of [L.rearLane.z0 + 0.12, L.rearLane.z0 + 0.32]) yellow.push({ x0: L.westLane.x1, x1: L.rearLane.x1, z0: z, z1: z + 0.1 })
    // keep-clear box at the wash exit
    // lime lead-in guides to wash bays
    const cw = L.carWash
    const bayA = cw.z0 + 0.3 + 2.2
    const bayB = bayA + 4.7
    for (const bz of [bayA, bayB]) for (const dz of [-1.75, 1.75]) {
      lime.push({ x0: L.westLane.x0 + 2.2, x1: cw.x0, z0: bz + dz - 0.06, z1: bz + dz + 0.06 })
      lime.push({ x0: cw.x1, x1: cl.x0 + 1.5, z0: bz + dz - 0.06, z1: bz + dz + 0.06 })
    }
    const arrows = [
      { x: rcx(L.westLane), z: L.site.z1 - 4.5, angle: NORTH },
      { x: rcx(L.westLane), z: rcz(L.westRow), angle: NORTH },
      { x: rcx(L.westLane) - 1.6, z: L.carWash.z0 + 1.2, angle: NORTH },
      { x: -10, z: rcz(L.rearLane), angle: EAST },
      { x: L.carWash.x1 - 3, z: rcz(L.rearLane), angle: EAST },
      { x: rcx(cl), z: L.carWash.z0 + 1.8, angle: SOUTH },
      { x: rcx(cl), z: rcz(L.eastRow) - 2.5, angle: SOUTH },
    ]
    return { white, zebra, yellow, lime, arrows }
  }, [])
  return (
    <group>
      <MergedRects rects={white} y={0.031} m="paintWhite" />
      <MergedRects rects={yellow} y={0.031} m="paintYellow" />
      <MergedRects rects={lime} y={0.031} m="paintLime" />
      <MergedArrows arrows={arrows} y={0.032} />
      {/* raised table stripes sit on top of the 80 mm table */}
      <MergedRects rects={zebra} y={0.082} m="paintWhite" />
      <Decal x={rcx(L.westLane)} z={L.site.z1 - 1.9} w={2.4} d={1.2} angle={NORTH} m="paintIn" />
      <Decal x={rcx(L.centerLane)} z={L.site.z1 - 5.0} w={2.4} d={1.2} angle={SOUTH} m="paintOut" />
      <Decal x={rcx(L.centerLane)} z={L.site.z1 - 2.1} w={3.2} d={0.8} angle={SOUTH} m="paintStop" />
    </group>
  )
}
