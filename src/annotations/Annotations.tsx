import * as THREE from 'three'
import { useMemo } from 'react'
import { LAYOUT as L, rcx, rcz, rw, rd } from '../config/layout'
import { STANDARDS as S } from '../config/site'
import { ZEBRA } from '../site/Circulation'
import { useStore } from '../state/store'
import { Anchor } from './overlay'
import { useAnnotationVisibility } from './Hotspots'

type V3 = [number, number, number]

/* ------------------------------------------------------------------ */
/* Zone labels                                                          */
/* ------------------------------------------------------------------ */

const acc = L.bays.find((b) => b.accessible)
const vac = L.bays.find((b) => b.vacuum)

export const LABELS: { text: string; pos: V3; kind?: 'zone' | 'flow' | 'note' }[] = [
  { text: 'IN', pos: [rcx(L.westLane), 0.6, L.site.z1 + 1.3], kind: 'flow' },
  { text: 'OUT', pos: [rcx(L.centerLane), 0.6, L.site.z1 + 1.3], kind: 'flow' },
  { text: 'PEDESTRIAN GATE', pos: [rcx(L.pedestrianSpine) + 1, 0.6, L.site.z1 + 1.3], kind: 'flow' },
  { text: 'INBOUND LANE ↑', pos: [rcx(L.westLane), 0.4, rcz(L.westRow) - 1], kind: 'flow' },
  { text: 'OUTBOUND LANE ↓', pos: [rcx(L.centerLane), 0.4, rcz(L.eastRow) - 3], kind: 'flow' },
  { text: 'REAR BYPASS · SERVICE · EMERGENCY →', pos: [(L.westLane.x0 + L.rearLane.x1) / 2, 0.4, rcz(L.rearLane) + 0.6], kind: 'flow' },
  { text: `PARKING · ${L.bays.length} BAYS (MAX ${L.parkingCap})`, pos: [rcx(L.median), 0.5, rcz(L.westRow) + 2.4], kind: 'zone' },
  { text: 'ACCESSIBLE', pos: [rcx(L.eastRow), 0.4, acc?.z ?? 2], kind: 'note' },
  { text: 'VACUUM', pos: [rcx(L.median), 1.6, (vac?.z ?? 5) + 0.9], kind: 'note' },
  { text: 'ZEBRA', pos: [rcx(L.centerLane), 0.4, (ZEBRA.z0 + ZEBRA.z1) / 2], kind: 'note' },
  { text: 'PEDESTRIAN SPINE', pos: [rcx(L.pedestrianSpine), 0.5, rcz(L.pedestrianSpine) - 6], kind: 'zone' },
  { text: 'BUFFER + BOLLARDS', pos: [rcx(L.vehicleBuffer), 1.4, -4], kind: 'note' },
  { text: 'CAR WASH · 2 BAYS', pos: [rcx(L.carWash), 7.2, rcz(L.carWash)], kind: 'zone' },
  { text: 'SIM LOUNGE · 3 RIGS', pos: [rcx(L.sim) + 1, 5.4, rcz(L.sim) - 1], kind: 'zone' },
  { text: 'BARBERSHOP · 3 CHAIRS', pos: [rcx(L.barber) + 1, 5.0, rcz(L.barber)], kind: 'zone' },
  { text: 'CHILL & GRILL', pos: [rcx(L.bar), 4.2, rcz(L.bar) + 1.5], kind: 'zone' },
  { text: 'GRILL · STAFF ONLY', pos: [L.bar.x1 - 1.2, 2.4, L.bar.z0 + 1.6], kind: 'note' },
  { text: 'SERVICE YARD', pos: [rcx(L.serviceYard), 3.3, rcz(L.serviceYard)], kind: 'zone' },
  ...L.washrooms.map((w) => ({ text: w.id === 'wc-court' ? 'WASHROOMS · L / G / ACC / BABY' : 'WC', pos: [rcx(w.rect), 4.2, rcz(w.rect)] as V3, kind: 'zone' as const })),
  ...(L.forecourt && L.plan.washrooms ? [{ text: 'STREET PLAZA', pos: [(L.forecourt.x0 + L.washrooms.find((w) => w.id === 'wc-plaza')!.rect.x0) / 2, 0.5, rcz(L.forecourt)] as V3, kind: 'zone' as const }] : []),
  ...(L.washrooms.some((w) => w.id === 'wc-court') ? [{ text: 'FEATURE WALL · GREEN WALL', pos: [rcx(L.bar) + 1, 3.0, L.bar.z1 - 0.3] as V3, kind: 'note' as const }] : []),
  { text: 'STREET · LEFT-HAND TRAFFIC →', pos: [-6, 0.3, rcz(L.street) + 1.6], kind: 'flow' },
  ...(L.garage
    ? ([
        ...L.garage.bays.map((b) => ({ text: b.id === 'store' ? 'PARTS STORE' : b.label, pos: [(b.x0 + b.x1) / 2, 6.4, rcz(L.garage!.workshop)] as V3, kind: 'zone' as const })),
        { text: 'GARAGE APRON · DROP-OFF', pos: [rcx(L.garage.apron), 0.4, rcz(L.garage.apron)], kind: 'flow' },
        { text: 'CUSTOMER PATH', pos: [rcx(L.garage.path), 0.5, rcz(L.garage.path)], kind: 'flow' },
        { text: '3D PRINT LAB', pos: [rcx(L.garage.lab), 4.8, rcz(L.garage.lab)], kind: 'zone' },
        { text: 'GARAGE RECEPTION', pos: [rcx(L.garage.reception), 4.8, rcz(L.garage.reception)], kind: 'zone' },
        { text: 'CUSTOMER WALKWAY', pos: [rcx(L.garage.walkway), 0.5, rcz(L.garage.walkway)], kind: 'flow' },
      ] as typeof LABELS)
    : []),
]

export function LabelsOverlay() {
  const show = useAnnotationVisibility().labels
  const elevation = useStore((s) => s.view === 'front' || s.view === 'side')
  if (!show || elevation) return null
  return (
    <>
      {LABELS.map((l, i) => (
        <Anchor key={i} id={`lb-${i}`} pos={l.pos}>
          <div className={`zone-label ${l.kind ?? 'zone'}`}>{l.text}</div>
        </Anchor>
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Dimension lines                                                      */
/* ------------------------------------------------------------------ */

interface Dim { a: V3; b: V3; label?: string; tick?: 'x' | 'y' | 'z'; vertical?: boolean; elev?: boolean }

function buildDims(): Dim[] {
  const s = L.site
  const y = 0.25
  const cw = L.carWash
  const w3 = L.bays.find((b) => b.id === 'W3') ?? L.bays[0]
  const w5 = L.bays.filter((b) => b.row === 'west').slice(-1)[0] ?? L.bays[0]
  return [
    // plot
    { a: [s.x0, y, s.z1 + 5.5], b: [s.x1, y, s.z1 + 5.5], label: `PLOT ${rw(s).toFixed(1)} m`, tick: 'z', elev: true },
    { a: [s.x1 + 1.5, y, s.z0], b: [s.x1 + 1.5, y, s.z1], label: `PLOT ${rd(s).toFixed(1)} m`, tick: 'x', elev: true },
    ...(L.garage
      ? ([
          { a: [s.x1 + 3.5, y, L.main.z0], b: [s.x1 + 3.5, y, L.main.z1], label: `MAIN ${rd(L.main).toFixed(1)} m`, tick: 'x' },
          { a: [L.garage.workshop.x0, y, L.garage.workshop.z0 + 0.6], b: [L.garage.workshop.x1, y, L.garage.workshop.z0 + 0.6], label: `GARAGE ${rw(L.garage.workshop).toFixed(1)} m`, tick: 'z', elev: true },
          { a: [L.garage.workshop.x0 + 0.8, y, L.garage.workshop.z0], b: [L.garage.workshop.x0 + 0.8, y, L.garage.workshop.z1], tick: 'x' },
          { a: [L.garage.apron.x0 + 0.8, y, L.garage.apron.z0], b: [L.garage.apron.x0 + 0.8, y, L.garage.apron.z1], label: `APRON ${rd(L.garage.apron).toFixed(1)} m`, tick: 'x' },
          { a: [L.garage.workshop.x1 + 0.2, 0, L.garage.workshop.z1 + 0.3], b: [L.garage.workshop.x1 + 0.2, 5.2, L.garage.workshop.z1 + 0.3], label: 'EAVE 5.2 m', tick: 'z', vertical: true, elev: true },
        ] as Dim[])
      : []),
    // lanes
    { a: [L.westLane.x0, y, s.z1 - 3.4], b: [L.westLane.x1, y, s.z1 - 3.4], tick: 'z' },
    { a: [L.centerLane.x0, y, s.z1 - 3.4], b: [L.centerLane.x1, y, s.z1 - 3.4], tick: 'z' },
    { a: [L.carWash.x1 - 1.5, y, L.rearLane.z0], b: [L.carWash.x1 - 1.5, y, L.rearLane.z1], tick: 'x' },
    // bays
    { a: [w3.x - w3.sizeX / 2 + 0.4, y, w3.z - w3.sizeZ / 2], b: [w3.x - w3.sizeX / 2 + 0.4, y, w3.z + w3.sizeZ / 2], tick: 'x' },
    { a: [w5.x - w5.sizeX / 2, y + 0.1, w5.z + w5.sizeZ / 2 + 0.35], b: [w5.x + w5.sizeX / 2, y + 0.1, w5.z + w5.sizeZ / 2 + 0.35], label: `BAY ${S.bayDepth.toFixed(1)} m`, tick: 'z' },
    // car wash
    { a: [cw.x0, y, cw.z1 + 0.5], b: [cw.x1, y, cw.z1 + 0.5], label: `WASH ${rw(cw).toFixed(1)} m`, tick: 'z', elev: true },
    { a: [cw.x0 - 0.5, y + 6.6, cw.z0], b: [cw.x0 - 0.5, y + 6.6, cw.z1], tick: 'x' },
    { a: [cw.x0 - 0.6, 0, cw.z1 + 0.6], b: [cw.x0 - 0.6, S.washEaveHeight, cw.z1 + 0.6], label: `EAVE ${S.washEaveHeight.toFixed(1)} m`, tick: 'x', vertical: true, elev: true },
    // east buildings
    { a: [L.sim.x0, S.simHeight + 0.4, L.sim.z1 + 0.25], b: [L.sim.x1, S.simHeight + 0.4, L.sim.z1 + 0.25], tick: 'z' },
    { a: [L.sim.x0 - 0.4, S.simHeight + 0.4, L.sim.z0], b: [L.sim.x0 - 0.4, S.simHeight + 0.4, L.sim.z1], tick: 'x' },
    { a: [L.barber.x0 - 0.4, S.barberHeight + 0.4, L.barber.z0], b: [L.barber.x0 - 0.4, S.barberHeight + 0.4, L.barber.z1], tick: 'x' },
    { a: [L.bar.x0 - 0.3, y + 0.15, L.bar.z0], b: [L.bar.x0 - 0.3, y + 0.15, L.bar.z1], tick: 'x' },
    { a: [L.bar.x0, y + 0.15, L.bar.z1 - 0.3], b: [L.bar.x1, y + 0.15, L.bar.z1 - 0.3], tick: 'z' },
    { a: [L.pedestrianSpine.x0, y + 0.15, rcz(L.bar) - 1], b: [L.pedestrianSpine.x1, y + 0.15, rcz(L.bar) - 1], tick: 'z' },
    { a: [L.sim.x1 - 0.6, 0.15, L.sim.z1 + 0.25], b: [L.sim.x1 - 0.6, S.simHeight, L.sim.z1 + 0.25], label: `${S.simHeight.toFixed(1)} m`, tick: 'x', vertical: true, elev: true },
    { a: [L.barber.x1 - 0.6, 0.15, L.barber.z1 + 0.25], b: [L.barber.x1 - 0.6, S.barberHeight, L.barber.z1 + 0.25], label: `${S.barberHeight.toFixed(1)} m`, tick: 'x', vertical: true, elev: true },
  ]
}
export const DIMS = buildDims()

const lineMat = new THREE.LineBasicMaterial({ color: '#c6ff00', depthTest: false, transparent: true })

/** 3D dimension lines with architectural ticks (inside the Canvas). */
export function DimensionLines() {
  const show = useAnnotationVisibility().dimensions
  const view = useStore((s) => s.view)
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (const { a, b, tick, elev } of DIMS) {
      if ((view === 'front' || view === 'side') && !elev) continue
      if (view === 'front' && Math.abs(b[2] - a[2]) > 0.1) continue
      if (view === 'side' && Math.abs(b[0] - a[0]) > 0.1) continue
      const A = new THREE.Vector3(...a)
      const B = new THREE.Vector3(...b)
      const dir = B.clone().sub(A).normalize()
      const t = tick === 'x' ? new THREE.Vector3(1, 0, 0) : tick === 'z' ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)
      if (Math.abs(t.dot(dir)) > 0.9) t.set(0, 0, 1)
      const d = dir.clone().multiplyScalar(0.2)
      pts.push(A, B)
      pts.push(A.clone().addScaledVector(t, -0.4), A.clone().addScaledVector(t, 0.4))
      pts.push(B.clone().addScaledVector(t, -0.4), B.clone().addScaledVector(t, 0.4))
      pts.push(A.clone().sub(d).addScaledVector(t, -0.2), A.clone().add(d).addScaledVector(t, 0.2))
      pts.push(B.clone().sub(d).addScaledVector(t, -0.2), B.clone().add(d).addScaledVector(t, 0.2))
    }
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [view])
  if (!show) return null
  return <lineSegments geometry={geo} material={lineMat} renderOrder={10} />
}

/** Dimension value tags (DOM overlay). */
export function DimLabelsOverlay() {
  const show = useAnnotationVisibility().dimensions
  const view = useStore((s) => s.view)
  if (!show) return null
  return (
    <>
      {DIMS.map((d, i) => {
        if (d.vertical && view === 'top') return null
        if ((view === 'front' || view === 'side') && !d.elev) return null
        if (view === 'front' && Math.abs(d.b[2] - d.a[2]) > 0.1) return null
        if (view === 'side' && Math.abs(d.b[0] - d.a[0]) > 0.1) return null
        const len = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1], d.b[2] - d.a[2])
        const mid: V3 = [(d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2, (d.a[2] + d.b[2]) / 2]
        return (
          <Anchor key={i} id={`dm-${i}`} pos={mid}>
            <div className="dim-label">{d.label ?? `${len.toFixed(1)} m`}</div>
          </Anchor>
        )
      })}
    </>
  )
}
