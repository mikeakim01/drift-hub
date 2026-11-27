import { LAYOUT as L, rcx, rcz, type GarageBay } from '../config/layout'
import { GARAGE, STANDARDS as S } from '../config/site'
import { Block, Box, CurtainWall, Flat, Layer, Panel, SteelColumn, Wall } from '../components/primitives'
import { MergedRects, Decal, type FlatRect } from '../components/merged'
import { HighBay } from '../objects/WashEquipment'
import { Bollard, Pendant } from '../objects/Fixtures'
import { Vehicle } from '../objects/Vehicle'
import { Sofa, CoffeeTable, ReceptionDesk, Shelving, DiningChair } from '../objects/Furniture'
import {
  TwoPostLift, TyreChanger, WheelBalancer, TyreRack, EngineHoist, EngineStand, DiagCart, ToolChest, Workbench,
  OilCaddy, Compressor, VinylPlotter, WrapRack, PartsWall, BigPrinter, DeskPrinter, ResinPrinter, ScanStation, CadDesk, PrintedPartsShelf,
} from '../objects/GarageEquipment'
import { useSelectHandlers } from '../annotations/Hotspots'

const T = S.wallThickness
const EAVE = GARAGE.eave
const DOOR_W = 3.6
const DOOR_H = 4.0
const FLOOR = 0.08
export const LIFT_HEIGHT = 1.7

/** Helpers shared with the people/tour scripts. */
export function garagePlan() {
  const G = L.garage!
  const bay = (id: GarageBay['id']) => G.bays.find((b) => b.id === id)!
  const mid = (b: GarageBay) => (b.x0 + b.x1) / 2
  const carZ = G.workshop.z0 + 4.7
  return { G, bay, mid, carZ, partitionZ: G.reception.z0 - 0.2 }
}

/**
 * DRIFT HUB Garage — three vehicle bays (tyres · engine · customization) and
 * a parts store under one steel-portal shed, plus a glazed 3D print lab with
 * customer reception. Vehicles use the rear lane + apron only.
 */
export function Garage() {
  if (!L.garage) return null
  return (
    <group>
      <Workshop />
      <ApronAndPaths />
      <LabReception />
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Workshop                                                             */
/* ------------------------------------------------------------------ */

function Workshop() {
  const { G, bay, mid, carZ } = garagePlan()
  const w = G.workshop
  const sel = useSelectHandlers('garage')
  const vehicleBays = G.bays.filter((b) => b.id !== 'store')
  const store = bay('store')
  const doors = vehicleBays.map((b) => ({ a0: mid(b) - DOOR_W / 2, a1: mid(b) + DOOR_W / 2, top: DOOR_H }))
  const storeDoor = { a0: store.x0 + 1.0, a1: store.x0 + 2.0, top: 2.2 }
  const storeWin = { a0: store.x0 + 3.0, a1: store.x0 + 5.0, top: 2.1, bottom: 1.0 }
  const lines: FlatRect[] = vehicleBays.slice(1).map((b) => ({ x0: b.x0 - 0.06, x1: b.x0 + 0.06, z0: w.z0 + 0.4, z1: w.z1 - 0.2 }))
  const t = bay('tyre'), e = bay('engine'), c = bay('custom')

  return (
    <group {...sel}>
      {/* epoxy floor, bay lines */}
      <Block x0={w.x0} x1={w.x1} y0={0} y1={FLOOR} z0={w.z0} z1={w.z1} m="polished" cast={false} />
      <MergedRects rects={lines} y={FLOOR + 0.002} m="paintYellow" />

      <Layer k="buildings">
        <Block x0={w.x0} x1={w.x1} y0={0} y1={EAVE} z0={w.z0} z1={w.z0 + T} m="concreteCharcoal" />
        <Block x0={w.x0} x1={w.x0 + T} y0={0} y1={EAVE} z0={w.z0} z1={w.z1} m="concreteCharcoal" />
        <Block x0={w.x1 - T} x1={w.x1} y0={0} y1={EAVE} z0={w.z0} z1={w.z1} m="cladAnthracite" />
        {/* south façade: roller-shutter bays + store door / counter window */}
        <Wall axis="x" from={w.x0} to={w.x1} at={w.z1 - T / 2} t={T} y1={EAVE} m="cladAnthracite" openings={[...doors, storeDoor, storeWin]} />
        <Block x0={w.x0} x1={w.x1} y0={0} y1={0.9} z0={w.z1 - T - 0.02} z1={w.z1 + 0.02} m="concreteCharcoal" />
        <CurtainWall axis="x" from={storeWin.a0} to={storeWin.a1} at={w.z1 - T / 2} y0={1.0} y1={2.1} module={1.0} />
        <Block x0={storeDoor.a0} x1={storeDoor.a1} y0={0.05} y1={2.2} z0={w.z1 - 0.12} z1={w.z1 - 0.08} m="blackMetal" />
        {/* clerestory strip + signage band + lime LED */}
        <CurtainWall axis="x" from={w.x0 + 0.4} to={w.x1 - 0.4} at={w.z0 + T / 2} y0={EAVE - 1.0} y1={EAVE - 0.3} module={1.8} glass="glassDark" />
        <Panel w={6.2} h={1.21} pos={[(e.x0 + c.x1) / 2, DOOR_H + 0.62, w.z1 + 0.03]} m="signGarage" depth={0.03} />
        <Box size={[w.x1 - w.x0, 0.05, 0.05]} pos={[rcx(w), DOOR_H + 0.05, w.z1 + 0.03]} m="ledLime" cast={false} />
        {doors.map((d) => (
          <group key={d.a0}>
            <Box size={[DOOR_W + 0.3, 0.42, 0.42]} pos={[(d.a0 + d.a1) / 2, DOOR_H + 0.25, w.z1 - T - 0.25]} m="galv" />
            {[d.a0, d.a1].map((x) => <Box key={x} size={[0.06, DOOR_H, 0.06]} pos={[x, DOOR_H / 2, w.z1 + 0.03]} m="yellowSafety" cast={false} />)}
          </group>
        ))}
        {/* store partition */}
        <Block x0={store.x0 - T / 2} x1={store.x0 + T / 2} y0={0} y1={EAVE - 0.3} z0={w.z0 + T} z1={w.z1 - T} m="plasterLight" />
        {/* portal frames */}
        {vehicleBays.map((b) => b.x0).concat([store.x0]).slice(1).map((x) => (
          <group key={x}>
            <SteelColumn x={x} z={w.z0 + T + 0.12} h={EAVE - 0.3} y0={FLOOR} />
            <SteelColumn x={x} z={w.z1 - T - 0.12} h={EAVE - 0.3} y0={FLOOR} />
            <Block x0={x - 0.08} x1={x + 0.08} y0={EAVE - 0.42} y1={EAVE - 0.05} z0={w.z0 + T} z1={w.z1 - T} m="blackMetal" />
          </group>
        ))}
        {/* safety signage on walls: lime bay labels */}
        {vehicleBays.map((b) => <Box key={b.id} size={[1.4, 0.05, 0.03]} pos={[mid(b), 3.3, w.z0 + T + 0.02]} m="ledLime" cast={false} />)}
      </Layer>

      <Layer k="roofs">
        <WorkshopRoof />
      </Layer>

      <Layer k="interior">
        {/* tyre bay */}
        <TyreChanger pos={[t.x0 + 1.0, FLOOR, w.z0 + 1.0]} />
        <WheelBalancer pos={[t.x0 + 2.6, FLOOR, w.z0 + 1.0]} />
        <TyreRack pos={[t.x0 + T + 0.3, FLOOR, carZ + 0.3]} rotY={Math.PI / 2} w={3.4} />
        <Compressor pos={[t.x1 - 1.0, FLOOR, w.z0 + 0.9]} />
        {/* engine bay */}
        <TwoPostLift pos={[mid(e), FLOOR, carZ]} lift={LIFT_HEIGHT} />
        <Workbench pos={[e.x0 + 1.4, FLOOR, w.z0 + T + 0.4]} w={2.0} />
        <ToolChest pos={[e.x1 - 1.0, FLOOR, w.z0 + T + 0.3]} />
        <DiagCart pos={[mid(e) + 0.3, FLOOR, w.z0 + 1.6]} />
        <EngineHoist pos={[e.x1 - 0.6, FLOOR, w.z1 - 1.0]} rotY={Math.PI} />
        <EngineStand pos={[e.x1 - 0.65, FLOOR, carZ - 1.2]} />
        <OilCaddy pos={[mid(e) - 0.2, FLOOR, carZ + 0.6]} />
        {/* customization bay */}
        <VinylPlotter pos={[c.x0 + 1.6, FLOOR, w.z0 + 0.8]} />
        <WrapRack pos={[c.x0 + 3.6, FLOOR, w.z0 + 0.6]} />
        <PartsWall pos={[c.x1 - T / 2 - 0.06, FLOOR, carZ]} rotY={-Math.PI / 2} w={4.4} />
        <Workbench pos={[c.x0 + 1.0, FLOOR, w.z1 - 1.3]} rotY={Math.PI / 2} w={1.6} />
        {/* parts & tyre store */}
        <TyreRack pos={[store.x0 + 1.6, FLOOR, w.z0 + T + 0.35]} w={2.6} />
        <TyreRack pos={[store.x0 + 4.4, FLOOR, w.z0 + T + 0.35]} w={2.6} />
        <Shelving pos={[store.x1 - T - 0.02, FLOOR - 0.1, w.z0 + 3.4]} rotY={-Math.PI / 2} w={3.0} rows={4} items="plasticGrey" />
        <Shelving pos={[store.x1 - T - 0.02, FLOOR - 0.1, w.z0 + 6.6]} rotY={-Math.PI / 2} w={2.6} rows={4} items="toolRed" />
        <Block x0={storeWin.a0 - 0.2} x1={storeWin.a1 + 0.2} y0={FLOOR} y1={1.0} z0={w.z1 - T - 0.7} z1={w.z1 - T} m="blackMetal" />
        <Block x0={storeWin.a0 - 0.25} x1={storeWin.a1 + 0.25} y0={1.0} y1={1.05} z0={w.z1 - T - 0.75} z1={w.z1 - T} m="timber" />
        {/* lighting */}
        {vehicleBays.concat([store]).map((b) => [w.z0 + 2.4, w.z1 - 2.2].map((z) => <HighBay key={`${b.id}${z}`} pos={[mid(b), EAVE - 0.6, z]} len={2.2} />))}
      </Layer>

      <Layer k="vehicles">
        {/* tyre bay: hatch in for a tyre swap */}
        <Vehicle type="hatch" color="#d8dadc" pos={[mid(t) + 0.3, FLOOR, carZ]} rotY={Math.PI / 2} />
        {/* engine bay: SUV raised on the lift */}
        <Vehicle type="suv" color="#2b2e33" pos={[mid(e), FLOOR + LIFT_HEIGHT - 0.36, carZ]} rotY={Math.PI / 2} darkRims />
        {/* customization bay: half-wrapped build car */}
        <Vehicle type="sedan" color="#b8ef00" pos={[mid(c) - 0.4, FLOOR, carZ]} rotY={Math.PI / 2} darkRims />
      </Layer>
    </group>
  )
}

function WorkshopRoof() {
  const w = L.garage!.workshop
  const ov = 1.1
  const z0 = w.z0 - 0.1
  const z1 = w.z1 + ov
  const yLow = EAVE + 0.05
  const yHigh = EAVE + 0.55
  const run = z1 - z0
  const ang = Math.atan2(yHigh - yLow, run)
  const len = Math.hypot(run, yHigh - yLow)
  const wid = w.x1 - w.x0 + 0.4
  return (
    <group position={[rcx(w), (yLow + yHigh) / 2, (z0 + z1) / 2]} rotation={[-ang, 0, 0]}>
      <Box size={[wid, 0.12, len]} m="roofSheet" />
      <Box size={[wid + 0.04, 0.4, 0.06]} pos={[0, -0.1, len / 2]} m="blackMetal" />
      <Box size={[wid, 0.03, ov]} pos={[0, -0.09, len / 2 - ov / 2]} m="timber" />
      <Box size={[wid, 0.03, 0.04]} pos={[0, -0.31, len / 2 - 0.05]} m="ledLime" cast={false} />
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Apron, customer path, walkway                                        */
/* ------------------------------------------------------------------ */

function ApronAndPaths() {
  const { G, mid } = garagePlan()
  const a = G.apron
  const lead: FlatRect[] = G.bays.filter((b) => b.id !== 'store').flatMap((b) => [
    { x0: mid(b) - DOOR_W / 2, x1: mid(b) - DOOR_W / 2 + 0.12, z0: a.z0 + 0.1, z1: a.z1 - 0.6 },
    { x0: mid(b) + DOOR_W / 2 - 0.12, x1: mid(b) + DOOR_W / 2, z0: a.z0 + 0.1, z1: a.z1 - 0.6 },
  ])
  return (
    <group>
      <Flat x0={a.x0} x1={a.x1} z0={a.z0} z1={a.z1} y={0.022} m="concreteGrey" />
      <Layer k="parking">
        <MergedRects rects={lead} y={0.031} m="paintYellow" />
        <Decal x={(a.x0 + a.x1) / 2} z={a.z1 - 1.3} w={6} d={1.2} angle={0} m="signDropoff" />
      </Layer>
      {/* customer path apron → walkway, separated from the lane by bollards */}
      <Block x0={G.path.x0} x1={G.path.x1} y0={0} y1={0.15} z0={G.path.z0} z1={G.path.z1 - 0.05} m="paving" cast={false} />
      <Block x0={G.walkway.x0} x1={G.walkway.x1} y0={0} y1={0.15} z0={G.walkway.z0} z1={G.walkway.z1} m="paving" cast={false} />
      <Layer k="buildings">
        {Array.from({ length: 4 }, (_, i) => <Bollard key={i} pos={[G.path.x0 + 0.4 + i * 1.2, 0.15, G.path.z1 - 0.2]} />)}
        <Block x0={L.serviceYard.x0} x1={L.serviceYard.x1} y0={0} y1={1.2} z0={L.serviceYard.z0 - 0.05} z1={L.serviceYard.z0 + 0.15} m="concreteCharcoal" />
        <Block x0={G.walkway.x0 - 0.05} x1={G.walkway.x0 + 0.1} y0={0} y1={1.1} z0={L.serviceYard.z0} z1={L.serviceYard.z1} m="blackMetal" />
      </Layer>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* 3D print lab + garage reception                                      */
/* ------------------------------------------------------------------ */

function LabReception() {
  const { G, partitionZ } = garagePlan()
  const lab = G.lab, rec = G.reception
  const x0 = lab.x0, x1 = lab.x1, z0 = lab.z0, z1 = rec.z1
  const H = 4.0, CEIL = 3.4, FL = 0.15
  const ix1 = x1 - T, iz0 = z0 + T, iz1 = z1 - T
  const door: [number, number] = [rcz(rec) - 0.6, rcz(rec) + 0.6]
  const sel = useSelectHandlers('lab')
  return (
    <group {...sel}>
      <Block x0={x0} x1={x1} y0={0} y1={FL} z0={z0} z1={z1} m="polishedDark" cast={false} />
      <Layer k="buildings">
        <Block x0={x0} x1={x1} y0={0} y1={H} z0={z0} z1={z0 + T} m="plaster" />
        <Block x0={x1 - T} x1={x1} y0={0} y1={H} z0={z0} z1={z1} m="plaster" />
        <Block x0={x0} x1={x1} y0={0} y1={H} z0={z1 - T} z1={z1} m="plaster" />
        {/* west façade: full glazing onto the walkway, entrance door */}
        <CurtainWall axis="z" from={z0 + T} to={door[0]} at={x0 + 0.08} y0={FL} y1={3.0} module={1.4} glass="glassClear" />
        <CurtainWall axis="z" from={door[1]} to={z1 - T} at={x0 + 0.08} y0={FL} y1={3.0} module={1.4} glass="glassClear" />
        <CurtainWall axis="z" from={door[0]} to={door[1]} at={x0 + 0.08} y0={2.3} y1={3.0} module={2} glass="glassClear" />
        <Block x0={x0} x1={x0 + T} y0={3.0} y1={H} z0={z0} z1={z1} m="cladAnthracite" />
        <Block x0={x0 - 0.03} x1={x1 + 0.03} y0={H} y1={H + 0.06} z0={z0 - 0.03} z1={z1 + 0.03} m="blackMetal" />
        <Panel w={4.4} h={0.77} pos={[x0 - 0.04, 3.5, rcz(lab)]} rot={[0, -Math.PI / 2, 0]} m="signLab" depth={0.03} />
        <Panel w={3.6} h={0.56} pos={[x0 - 0.04, 3.5, rcz(rec)]} rot={[0, -Math.PI / 2, 0]} m="signReception" depth={0.03} />
        <Box size={[0.04, 0.04, z1 - z0]} pos={[x0 - 0.02, 2.98, (z0 + z1) / 2]} m="ledLime" cast={false} />
        {/* glass partition lab | reception with door */}
        <CurtainWall axis="x" from={x0 + T} to={x0 + 1.2} at={partitionZ} y0={FL} y1={CEIL} module={1} glass="glassClear" />
        <CurtainWall axis="x" from={x0 + 2.2} to={ix1} at={partitionZ} y0={FL} y1={CEIL} module={1.6} glass="glassClear" />
        {/* entrance canopy */}
        <Block x0={x0 - 1.4} x1={x0} y0={2.95} y1={3.1} z0={door[0] - 0.5} z1={door[1] + 0.5} m="blackMetal" />
      </Layer>
      <Layer k="roofs">
        <Block x0={x0 + T} x1={ix1} y0={CEIL} y1={CEIL + 0.04} z0={iz0} z1={iz1} m="plaster" cast={false} />
        <Block x0={x0 + 0.01} x1={x1 - 0.01} y0={CEIL + 0.04} y1={CEIL + 0.4} z0={z0 + 0.01} z1={z1 - 0.01} m="concreteGrey" />
        <Block x0={x0 + T} x1={ix1} y0={CEIL + 0.4} y1={CEIL + 0.44} z0={iz0} z1={iz1} m="roofSheet" />
      </Layer>
      <Layer k="interior">
        {/* lab */}
        <BigPrinter pos={[x0 + 1.6, FL, iz0 + 0.8]} />
        <BigPrinter pos={[x0 + 3.2, FL, iz0 + 0.8]} />
        <PrintedPartsShelf pos={[x0 + 5.7, FL, iz0 + 0.02]} w={2.0} />
        <Block x0={ix1 - 0.75} x1={ix1} y0={FL} y1={0.9} z0={iz0 + 0.2} z1={partitionZ - 0.6} m="blackMetal" />
        <Block x0={ix1 - 0.78} x1={ix1} y0={0.9} y1={0.94} z0={iz0 + 0.2} z1={partitionZ - 0.6} m="timber" />
        {[0, 1, 2, 3].map((i) => <DeskPrinter key={i} pos={[ix1 - 0.38, 0.94, iz0 + 0.6 + i * 0.75]} rotY={-Math.PI / 2} filament={i % 2 ? 'printPartBlack' : 'printPart'} />)}
        {[0, 1].map((i) => <ResinPrinter key={i} pos={[ix1 - 0.38, 0.94, iz0 + 3.7 + i * 0.6]} rotY={-Math.PI / 2} />)}
        <ScanStation pos={[x0 + 1.3, FL, partitionZ - 2.3]} rotY={Math.PI / 2} />
        <CadDesk pos={[rcx(lab) + 0.3, FL, partitionZ - 1.2]} rotY={Math.PI} />
        <Pendant pos={[rcx(lab) + 0.3, CEIL, partitionZ - 1.3]} drop={1.2} />
        {[iz0 + 1.2, partitionZ - 2.2].map((z) => <HighBay key={z} pos={[rcx(lab), CEIL - 0.1, z]} len={3.6} />)}
        {/* reception */}
        <Block x0={ix1 - 0.6} x1={ix1} y0={FL} y1={1.0} z0={rec.z0 + 0.4} z1={rec.z0 + 3.0} m="cladBlack" />
        <Block x0={ix1 - 0.65} x1={ix1} y0={1.0} y1={1.05} z0={rec.z0 + 0.4} z1={rec.z0 + 3.0} m="polished" />
        <Box size={[0.35, 0.45, 0.35]} pos={[ix1 - 0.3, 1.27, rec.z0 + 0.9]} m="blackMetal" />
        <Panel w={1.9} h={1.07} pos={[ix1 - 0.03, 2.2, rec.z0 + 1.7]} rot={[0, -Math.PI / 2, 0]} m="tv" depth={0.05} />
        <Shelving pos={[ix1 - 0.02, FL - 0.1, iz1 - 1.1]} rotY={-Math.PI / 2} w={1.6} items="printPart" />
        {[rcx(rec) - 1.2, rcx(rec) + 1.2].map((x) => <Pendant key={x} pos={[x, CEIL, rcz(rec)]} drop={1.0} />)}
      </Layer>
      <Layer k="furniture">
        <ReceptionDesk pos={[x0 + 2.4, FL, rcz(rec)]} rotY={-Math.PI / 2} w={1.8} />
        <DiningChair pos={[rcx(lab) + 0.3, FL, partitionZ - 1.2 - 0.6]} seat="leatherBlack" />
        <Sofa pos={[rcx(rec) + 1.3, FL, iz1 - 0.5]} rotY={Math.PI} seats={3} fabric="leatherBlack" cushion="fabricCharcoal" />
        <CoffeeTable pos={[rcx(rec) + 1.3, FL, iz1 - 1.5]} w={1.0} d={0.5} />
      </Layer>
    </group>
  )
}

