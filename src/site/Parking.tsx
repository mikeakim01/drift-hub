import { useMemo } from 'react'
import { LAYOUT as L, rcx } from '../config/layout'
import { Box, Layer } from '../components/primitives'
import { MergedRects, Decal, type FlatRect } from '../components/merged'
import { VacuumStation } from '../objects/WashEquipment'

/** Parking bays: 10 max, line marking, accessible bay, wheel stops and vacuum pedestals. */
export function Parking() {
  const { lines, blue, hatch } = useMemo(() => {
    const lines: FlatRect[] = []
    const blue: FlatRect[] = []
    const hatch: FlatRect[] = []
    const lw = 0.1
    for (const b of L.bays) {
      const x0 = b.x - b.sizeX / 2
      const x1 = b.x + b.sizeX / 2
      const z0 = b.z - b.sizeZ / 2
      const z1 = b.z + b.sizeZ / 2
      lines.push({ x0, x1, z0: z0 - lw / 2, z1: z0 + lw / 2 }, { x0, x1, z0: z1 - lw / 2, z1: z1 + lw / 2 })
      if (b.accessible) {
        blue.push({ x0, x1, z0, z1 })
        if (b.transfer) {
          const t = b.transfer
          hatch.push(t)
          lines.push({ x0: t.x0, x1: t.x1, z0: t.z0 - lw / 2, z1: t.z0 + lw / 2 })
        }
      }
    }
    return { lines, blue, hatch }
  }, [])

  return (
    <group>
      <Layer k="parking">
        <MergedRects rects={blue} y={0.028} m="paintBlue" />
        <MergedRects rects={lines} y={0.031} m="paintWhite" />
        <MergedRects rects={hatch} y={0.032} m="hatchWhite" />
        {L.bays.filter((b) => b.accessible).map((b) => (
          <Decal key={b.id} x={b.x + b.facing * 0.6} z={b.z} w={1.5} d={1.5} angle={b.facing === 1 ? -Math.PI / 2 : Math.PI / 2} m="accessibleSymbol" y={0.034} />
        ))}
        {/* wheel stops */}
        {L.bays.map((b) => (
          <Box key={b.id} size={[0.15, 0.12, 1.7]} pos={[b.x + b.facing * (b.sizeX / 2 - 0.65), 0.08, b.z]} m="concreteLight" />
        ))}
      </Layer>
      <Layer k="interior">
        {L.bays.filter((b) => b.vacuum).map((b) => (
          <VacuumStation key={b.id} pos={[rcx(L.median), 0.15, b.z]} />
        ))}
      </Layer>
    </group>
  )
}
