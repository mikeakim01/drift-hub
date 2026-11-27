import { LAYOUT as L } from '../config/layout'
import { Block, Box, Cyl, Layer, Panel, SteelColumn } from '../components/primitives'
import { DiningSet, BarStool, Sofa, CoffeeTable, FireTable, Shelving } from '../objects/Furniture'
import { StringLights, Pendant } from '../objects/Fixtures'
import { Planter, Tree, Palm } from '../objects/Trees'
import { useSelectHandlers } from '../annotations/Hotspots'

const FLOOR = 0.15
const DECK = 0.25
const PERGOLA_H = 3.2

/**
 * Chill & Grill — open-air lounge. Zoning (west→east): spine edge planter →
 * pergola dining → bar counter → staff aisle/back bar → grill line on the
 * boundary wall. Guests never pass the cooking line.
 */
export function ChillGrill() {
  const b = L.bar
  const x0 = b.x0, x1 = b.x1 - 0.2, z0 = b.z0, z1 = b.z1
  // zone lines
  const counterX: [number, number] = [x1 - 4.1, x1 - 3.4]
  const backBarX: [number, number] = [x1 - 2.6, x1 - 2.1]
  const grillX: [number, number] = [x1 - 0.75, x1]
  const kz0 = z0 + 0.3, kz1 = z0 + 7.2
  const pergola = { x0: x0 + 0.4, x1: counterX[0] - 0.8, z0: z0 + 1.0, z1: kz1 }
  const deckZ0 = kz1 + 0.4
  const deckZ1 = z1 - 0.65
  const sel = useSelectHandlers('bar')

  return (
    <group {...sel}>
      {/* hard landscape */}
      <Block x0={x0} x1={x1} y0={0} y1={FLOOR} z0={z0} z1={z1} m="pavingDark" cast={false} />
      <Block x0={counterX[1]} x1={x1} y0={FLOOR} y1={FLOOR + 0.01} z0={kz0} z1={kz1} m="polishedDark" cast={false} />
      <Block x0={x0 + 0.3} x1={x1 - 0.1} y0={FLOOR} y1={DECK} z0={deckZ0} z1={deckZ1} m="timber" />

      <Layer k="buildings">
        {/* steel pergola with timber slats over dining */}
        {[pergola.x0, pergola.x1].map((x) => [pergola.z0, pergola.z1].map((z) => <SteelColumn key={`${x}${z}`} x={x} z={z} h={PERGOLA_H - FLOOR} y0={FLOOR} size={0.15} />))}
        {[pergola.x0, pergola.x1].map((x) => (
          <Block key={x} x0={x - 0.08} x1={x + 0.08} y0={PERGOLA_H - 0.3} y1={PERGOLA_H} z0={pergola.z0 - 0.2} z1={pergola.z1 + 0.2} m="blackMetal" />
        ))}
        {[pergola.z0, pergola.z1].map((z) => (
          <Block key={z} x0={pergola.x0 - 0.2} x1={pergola.x1 + 0.2} y0={PERGOLA_H - 0.25} y1={PERGOLA_H - 0.05} z0={z - 0.06} z1={z + 0.06} m="blackMetal" />
        ))}
        {/* kitchen + bar canopy (solid roof) */}
        {[counterX[0] + 0.1, x1 - 0.1].map((x) => [kz0, kz1].map((z) => <SteelColumn key={`${x}${z}`} x={x} z={z} h={3.0} y0={FLOOR} size={0.15} />))}
        {/* back-bar smoke / splash screen */}
        <Block x0={backBarX[0] + 0.2} x1={backBarX[0] + 0.23} y0={1.1} y1={1.9} z0={kz0 + 0.3} z1={kz1 - 0.3} m="glassClear" cast={false} />
      </Layer>

      <Layer k="roofs">
        {Array.from({ length: 17 }, (_, i) => {
          const z = pergola.z0 + 0.15 + (i * (pergola.z1 - pergola.z0 - 0.3)) / 16
          return <Block key={i} x0={pergola.x0 - 0.3} x1={pergola.x1 + 0.3} y0={PERGOLA_H} y1={PERGOLA_H + 0.16} z0={z - 0.035} z1={z + 0.035} m="timber" />
        })}
        <Block x0={counterX[0] - 0.6} x1={x1 + 0.1} y0={3.15} y1={3.35} z0={kz0 - 0.4} z1={kz1 + 0.4} m="blackMetal" />
        <Block x0={counterX[0] - 0.58} x1={x1 + 0.08} y0={3.14} y1={3.15} z0={kz0 - 0.38} z1={kz1 + 0.38} m="timber" cast={false} />
        <Box size={[0.03, 0.03, kz1 - kz0 + 0.8]} pos={[counterX[0] - 0.6, 3.14, (kz0 + kz1) / 2]} m="ledWarm" cast={false} />
        <Panel w={3.8} h={0.82} pos={[counterX[0] - 0.62, 3.8, (kz0 + kz1) / 2]} rot={[0, -Math.PI / 2, 0]} m="signGrill" back="screenOff" depth={0.02} />
        {/* grill extract duct through canopy */}
        <Block x0={grillX[0] + 0.15} x1={grillX[1] - 0.15} y0={3.35} y1={4.3} z0={kz0 + 1.0} z1={kz0 + 1.45} m="galv" />
      </Layer>

      <Layer k="interior">
        {/* bar counter: black ribbed front, polished-concrete top, lime under-glow */}
        <Block x0={counterX[0]} x1={counterX[1]} y0={FLOOR} y1={1.05} z0={kz0 + 0.3} z1={kz1 - 0.3} m="cladBlack" />
        <Block x0={counterX[0] - 0.28} x1={counterX[1] + 0.05} y0={1.05} y1={1.12} z0={kz0 + 0.25} z1={kz1 - 0.25} m="polished" />
        <Block x0={counterX[0] - 0.02} x1={counterX[0]} y0={FLOOR + 0.05} y1={FLOOR + 0.08} z0={kz0 + 0.3} z1={kz1 - 0.3} m="ledLime" cast={false} />
        <Block x0={counterX[0] - 0.25} x1={counterX[0] - 0.22} y0={0.3} y1={0.33} z0={kz0 + 0.3} z1={kz1 - 0.3} m="brushed" />
        {/* back bar cabinet + shelving */}
        <Block x0={backBarX[0]} x1={backBarX[1]} y0={FLOOR} y1={1.0} z0={kz0 + 0.3} z1={kz1 - 0.3} m="blackMetal" />
        <Block x0={backBarX[0]} x1={backBarX[1]} y0={1.0} y1={1.04} z0={kz0 + 0.3} z1={kz1 - 0.3} m="brushed" />
        <Shelving pos={[backBarX[1] - 0.02, FLOOR - 0.6, (kz0 + kz1) / 2 - 1.3]} rotY={-Math.PI / 2} w={2.2} rows={2} items="glassDark" />
        <Shelving pos={[backBarX[1] - 0.02, FLOOR - 0.6, (kz0 + kz1) / 2 + 1.3]} rotY={-Math.PI / 2} w={2.2} rows={2} items="glassDark" />
        {/* grill line on boundary wall */}
        <Block x0={grillX[0]} x1={grillX[1]} y0={FLOOR} y1={0.85} z0={kz0 + 0.4} z1={kz0 + 2.0} m="concreteCharcoal" />
        <Block x0={grillX[0] + 0.05} x1={grillX[1] - 0.05} y0={0.85} y1={1.0} z0={kz0 + 0.45} z1={kz0 + 1.95} m="blackMetal" />
        <Block x0={grillX[0] + 0.12} x1={grillX[1] - 0.12} y0={0.95} y1={1.0} z0={kz0 + 0.55} z1={kz0 + 1.85} m="fire" cast={false} />
        {Array.from({ length: 12 }, (_, i) => (
          <Box key={i} size={[0.5, 0.015, 0.015]} pos={[(grillX[0] + grillX[1]) / 2, 1.02, kz0 + 0.6 + i * 0.11]} m="steel" cast={false} />
        ))}
        <Block x0={grillX[0] - 0.15} x1={grillX[1]} y0={2.05} y1={2.5} z0={kz0 + 0.3} z1={kz0 + 2.1} m="brushed" />
        <Block x0={grillX[0] + 0.1} x1={grillX[1] - 0.1} y0={2.5} y1={3.15} z0={kz0 + 0.9} z1={kz0 + 1.5} m="galv" />
        {/* prep counter, sink, fridge */}
        <Block x0={grillX[0]} x1={grillX[1]} y0={FLOOR} y1={0.88} z0={kz0 + 2.2} z1={kz1 - 1.2} m="blackMetal" />
        <Block x0={grillX[0] - 0.02} x1={grillX[1]} y0={0.88} y1={0.92} z0={kz0 + 2.2} z1={kz1 - 1.2} m="brushed" />
        <Block x0={grillX[0] + 0.12} x1={grillX[1] - 0.12} y0={0.86} y1={0.925} z0={kz0 + 3.0} z1={kz0 + 3.6} m="chrome" cast={false} />
        <Block x0={grillX[0]} x1={grillX[1]} y0={FLOOR} y1={2.0} z0={kz1 - 1.05} z1={kz1 - 0.35} m="brushed" />
        <Block x0={grillX[0] - 0.01} x1={grillX[0]} y0={0.3} y1={1.9} z0={kz1 - 1.0} z1={kz1 - 0.4} m="glassDark" cast={false} />
        {/* TV wall (freestanding), DJ corner + speakers */}
        <MotorsportScreen x={(pergola.x0 + pergola.x1) / 2 + 0.5} z={z0 + 0.75} />
        <DJBooth x={x0 + 0.75} z={z0 + 0.95} />
      </Layer>

      <Layer k="furniture">
        {[pergola.x0 + 1.5, pergola.x1 - 1.5].map((x) => [pergola.z0 + 1.9, pergola.z1 - 1.5].map((z) => <DiningSet key={`${x}${z}`} pos={[x, FLOOR, z]} />))}
        {Array.from({ length: 6 }, (_, i) => (
          <BarStool key={i} pos={[counterX[0] - 0.55, FLOOR, kz0 + 0.8 + i * ((kz1 - kz0 - 1.6) / 5)]} rotY={Math.PI / 2} />
        ))}
        {/* lounge group facing the screen */}
        <Sofa pos={[(pergola.x0 + pergola.x1) / 2, DECK, deckZ1 - 0.55]} rotY={Math.PI} seats={3} fabric="fabricCharcoal" cushion="cushionCream" />
        <Sofa pos={[pergola.x0 + 0.25, DECK, deckZ0 + 1.6]} rotY={Math.PI / 2} seats={1} fabric="fabricCharcoal" cushion="cushionCream" />
        <Sofa pos={[pergola.x1 - 0.3, DECK, deckZ0 + 1.6]} rotY={-Math.PI / 2} seats={1} fabric="fabricCharcoal" cushion="cushionCream" />
        <CoffeeTable pos={[(pergola.x0 + pergola.x1) / 2, DECK, deckZ0 + 1.55]} w={1.2} />
        {/* fire-table group */}
        <FireTable pos={[x1 - 2.4, DECK, deckZ0 + 1.7]} />
        <Sofa pos={[x1 - 2.4, DECK, deckZ1 - 0.5]} rotY={Math.PI} seats={2} fabric="fabricOlive" cushion="cushionCream" />
        <Sofa pos={[x1 - 2.4, DECK, deckZ0 + 0.5]} seats={2} fabric="fabricOlive" cushion="cushionCream" />
        <Sofa pos={[x1 - 4.2, DECK, deckZ0 + 1.7]} rotY={Math.PI / 2} seats={1} fabric="fabricOlive" cushion="cushionCream" />
      </Layer>

      <Layer k="landscaping">
        {/* spine-edge planter with gaps for entry */}
        <Planter x0={x0 - 0.35} x1={x0 + 0.3} z0={z0 + 2.2} z1={kz1 - 0.2} h={0.6} shrubs={5} seed={9} />
        {/* street-edge planter */}
        <Planter x0={x0 + 1.6} x1={x1 - 0.1} z0={z1 - 0.6} z1={z1} h={0.6} shrubs={9} seed={12} />
        <Tree pos={[x0, 0.6, z0 + 3.2]} h={5.2} spread={1.9} seed={3} />
        <Palm pos={[x1 - 0.5, 0.6, z1 - 0.3]} h={7.5} seed={5} />
        <Palm pos={[x0 + 2.4, 0.6, z1 - 0.3]} h={6.6} seed={8} lean={0.18} />
      </Layer>

      <Layer k="interior">
        <StringLights
          spans={[
            [[pergola.x0, 3.05, pergola.z1], [pergola.x1 - 1.5, 3.0, deckZ1]],
            [[pergola.x1, 3.05, pergola.z1], [pergola.x0 + 1.5, 3.0, deckZ1]],
            [[counterX[0] - 0.6, 3.1, kz1 + 0.4], [x1 - 0.4, 3.0, deckZ1]],
            [[x1 - 0.1, 3.1, kz1 + 0.4], [counterX[0], 3.0, deckZ1]],
            [[pergola.x0, 3.0, pergola.z0], [pergola.x1, 3.0, pergola.z0]],
            [[pergola.x0, 3.0, (pergola.z0 + pergola.z1) / 2], [pergola.x1, 3.0, (pergola.z0 + pergola.z1) / 2]],
          ]}
        />
        {/* festoon poles at street edge */}
        {[pergola.x1 - 1.5, pergola.x0 + 1.5, x1 - 0.4, counterX[0]].map((x) => (
          <group key={x}>
            <Cyl r={0.04} h={3.1} pos={[x, DECK + 1.55 - 0.1, deckZ1 + 0.05]} m="blackMetal" seg={8} />
          </group>
        ))}
        {[pergola.x0 + 1.5, pergola.x1 - 1.5].map((x) => <Pendant key={x} pos={[x, PERGOLA_H - 0.05, (pergola.z0 + pergola.z1) / 2 + 1.0]} drop={0.8} />)}
      </Layer>
    </group>
  )
}

function MotorsportScreen({ x, z }: { x: number; z: number }) {
  const w = 3.2, h = 1.8
  const y = 1.35 + h / 2
  return (
    <group>
      {[-1, 1].map((s) => <Box key={s} size={[0.15, y + h / 2 + 0.2, 0.15]} pos={[x + s * (w / 2 + 0.15), (y + h / 2 + 0.2) / 2, z - 0.05]} m="blackMetal" />)}
      <Box size={[w + 0.45, 0.12, 0.2]} pos={[x, y + h / 2 + 0.2, z - 0.05]} m="blackMetal" />
      <Panel w={w} h={h} pos={[x, y, z + 0.08]} m="tv" depth={0.12} />
      <Box size={[w + 0.1, 0.03, 0.03]} pos={[x, y - h / 2 - 0.06, z + 0.1]} m="ledLime" cast={false} />
    </group>
  )
}

function DJBooth({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, FLOOR, z]} rotation={[0, Math.PI / 5, 0]}>
      <Box size={[1.3, 0.95, 0.6]} pos={[0, 0.475, 0]} m="cladBlack" />
      <Box size={[1.36, 0.04, 0.66]} pos={[0, 0.97, 0]} m="timber" />
      <Box size={[1.3, 0.02, 0.02]} pos={[0, 0.1, 0.31]} m="ledLime" cast={false} />
      {[-0.4, 0.4].map((dx) => (
        <group key={dx}>
          <Box size={[0.34, 0.05, 0.38]} pos={[dx, 1.015, 0]} m="plasticBlack" />
          <Cyl r={0.13} h={0.01} pos={[dx, 1.045, 0]} m="plasticGrey" seg={20} />
        </group>
      ))}
      <Box size={[0.3, 0.06, 0.34]} pos={[0, 1.02, 0]} m="blackMetal" />
      <Box size={[0.28, 0.005, 0.1]} pos={[0, 1.053, 0.06]} m="ledLime" cast={false} />
      {[-0.95, 0.95].map((dx) => (
        <group key={dx} position={[dx, 0, -0.1]}>
          <Box size={[0.4, 0.03, 0.4]} pos={[0, 0.015, 0]} m="blackMetal" />
          <Box size={[0.05, 1.3, 0.05]} pos={[0, 0.65, 0]} m="blackMetal" />
          <Box size={[0.4, 0.65, 0.36]} pos={[0, 1.6, 0]} m="plasticBlack" />
          <Cyl r={0.13} h={0.02} pos={[0, 1.52, 0.19]} rot={[Math.PI / 2, 0, 0]} m="plasticGrey" />
        </group>
      ))}
    </group>
  )
}
