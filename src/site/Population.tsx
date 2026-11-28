import * as THREE from 'three'
import { useCallback, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { LAYOUT as L, rcx, rcz } from '../config/layout'
import { bayAz, bayBz } from '../config/views'
import { Person, guest, UNIFORM, type Pose, type Outfit, type Joints } from '../objects/Person'
import { garagePlan } from '../buildings/Garage'
import { ZEBRA } from './Circulation'
import { useStore } from '../state/store'
import { liveClock } from '../scene/Live'

type V3 = [number, number, number]
interface P { pos: V3; rotY: number; pose?: Pose; outfit: Outfit; seat?: number; h?: number }

// facing directions: rotY that makes a person face +Z / -Z / +X / -X
const N = 0, S = Math.PI, E = Math.PI / 2, W = -Math.PI / 2

/** Static occupancy scenario — staff on shift + customers. Coordinates follow each building's own layout rules. */
function buildPeople(): P[] {
  const out: P[] = []
  let g = 1
  const add = (pos: V3, rotY: number, pose: Pose, outfit?: Outfit, seat?: number, h?: number) => out.push({ pos, rotY, pose, outfit: outfit ?? guest(g++), seat, h })

  // ---- car wash crew (bay A washing, bay B guiding) ----
  const carX = rcx(L.carWash) + 0.3
  add([carX + 1.2, 0.06, bayAz + 1.6], S, 'lance', UNIFORM.wash(1))
  add([carX - 2.0, 0.06, bayAz - 1.55], N, 'lance', UNIFORM.wash(2))
  add([L.carWash.x0 + 1.3, 0.06, bayBz], W, 'wave', UNIFORM.wash(3))
  // vacuum bay attendant + owner
  const e2 = L.bays.find((b) => b.id === 'E2')
  if (e2) {
    add([e2.x + 0.4, 0.02, e2.z - 1.35], N, 'work', UNIFORM.wash(4))
    add([e2.x - 1.6, 0.02, e2.z - 1.6], E, 'phone')
  }
  // driver walking back to car
  const w4 = L.bays.find((b) => b.id === 'W3')
  if (w4) add([w4.x + 1.5, 0.15, w4.z], W, 'stand')

  // ---- sim lounge ----
  const sim = L.sim
  const scx = rcx(sim)
  const rigZ = sim.z0 + 0.25 + 2.6
  ;[scx - 2.6, scx].forEach((x) => add([x, 0.16, rigZ + 0.47], S, 'drive', undefined, 0.36))
  add([scx + 2.6 - 0.9, 0.16, rigZ + 0.6], S, 'stand', UNIFORM.staff(1))
  const sofaZ = sim.z1 - 0.25 - 1.15 + 0.05
  ;[[scx - 1.4, [0.645, -0.005]], [scx + 1.6, [0.005]]].forEach(([cx, offs]) =>
    (offs as number[]).forEach((o) => add([(cx as number) + o, 0.45, sofaZ], S, 'sit', undefined, 0.46)),
  )
  add([sim.x0 + 1.35, 0.15, sim.z1 - 2.6 - 1.6], N, 'stand', UNIFORM.staff(2)) // reception

  // ---- barbershop ----
  const b = L.barber
  const ix1 = b.x1 - 0.25, iz0 = b.z0 + 0.25, iz1 = b.z1 - 0.25, ix0 = b.x0 + 0.25
  const stations = [iz0 + 1.25, (iz0 + iz1) / 2 + 0.15, iz1 - 1.05]
  const chairX = ix1 - 1.42
  ;[stations[0], stations[1]].forEach((z, i) => {
    add([chairX - 0.05, 0.15, z], E, 'sit', undefined, 0.6)
    add([chairX - 0.25, 0.15, z + 0.62], 2.7, 'work', UNIFORM.barber(i))
  })
  add([chairX - 0.9, 0.15, stations[2]], E, 'stand', UNIFORM.barber(5))
  add([ix0 + 1.03, 0.15, iz0 + 0.45], N, 'sit', undefined, 0.48)
  add([ix0 + 1.3, 0.15, iz1 - 0.2], S, 'stand', UNIFORM.staff(3))

  // ---- chill & grill ----
  const x1 = L.bar.x1 - 0.2, z0 = L.bar.z0
  const kz0 = z0 + 0.3, kz1 = z0 + 7.2
  const counterX0 = x1 - 4.1
  const pg = { x0: L.bar.x0 + 0.4, x1: counterX0 - 0.8, z0: z0 + 1.0, z1: kz1 }
  const deckZ0 = kz1 + 0.4, deckZ1 = L.bar.z1 - 0.65
  const sets: [number, number, [number, number, number][]][] = [
    [pg.x0 + 1.5, pg.z0 + 1.9, [[-0.3, -0.67, N], [0.3, 0.67, S]]],
    [pg.x1 - 1.5, pg.z1 - 1.5, [[-0.3, -0.67, N], [0.3, -0.67, N], [-0.3, 0.67, S]]],
    [pg.x1 - 1.5, pg.z0 + 1.9, [[-0.3, -0.67, N], [0.3, -0.67, N]]],
    [pg.x0 + 1.5, pg.z1 - 1.5, [[0.3, 0.67, S]]],
  ]
  sets.forEach(([x, z, seats]) => seats.forEach(([dx, dz, f]) => add([x + dx, 0.15, z + dz], f, 'sit', undefined, 0.46)))
  ;[1, 2, 4].forEach((i) => add([counterX0 - 0.6, 0.15, kz0 + 0.8 + i * ((kz1 - kz0 - 1.6) / 5)], E, 'sit', undefined, 0.8))
  add([x1 - 3.0, 0.16, kz0 + 3.2], W, 'work', UNIFORM.bar(1))
  add([x1 - 3.0, 0.16, kz0 + 5.6], W, 'stand', UNIFORM.bar(2))
  add([x1 - 1.3, 0.16, kz0 + 1.2], E, 'work', UNIFORM.chef(1))
  add([x1 - 1.3, 0.16, kz0 + 3.4], E, 'work', UNIFORM.chef(2))
  const dj = { x: L.bar.x0 + 0.75, z: z0 + 0.95, r: Math.PI / 5 }
  add([dj.x - 0.55 * Math.sin(dj.r), 0.15, dj.z - 0.55 * Math.cos(dj.r)], dj.r, 'work', UNIFORM.staff(7))
  const sofaX = (pg.x0 + pg.x1) / 2
  ;[0.645, -0.655].forEach((o) => add([sofaX + o, 0.25, deckZ1 - 0.5], S, 'sit', undefined, 0.46))
  add([pg.x0 + 0.2, 0.25, deckZ0 + 1.6], E, 'sit', undefined, 0.46)
  ;[0.32, -0.33].forEach((o) => add([x1 - 2.4 + o, 0.25, deckZ1 - 0.45], S, 'sit', undefined, 0.46))
  add([x1 - 2.4 - 0.32, 0.25, deckZ0 + 0.45], N, 'sit', undefined, 0.46)
  add([counterX0 - 0.6, 0.25, deckZ0 + 1.0], N, 'stand')
  add([counterX0 - 0.6, 0.25, deckZ0 + 1.75], S, 'phone')

  // ---- entrance security + service ----
  add([L.pedestrianSpine.x1 - 0.4, 0.15, L.site.z1 - 1.0], W, 'stand', UNIFORM.security(1))
  add([L.serviceYard.x0 + 1.6, 0.03, L.serviceYard.z1 - 1.6], E, 'work', UNIFORM.staff(4))

  // ---- garage: tyre techs, mechanics, wrap installers, store, lab, reception ----
  if (L.garage) {
    const { G, bay, mid, carZ, partitionZ } = garagePlan()
    const w = G.workshop
    const FL = 0.08
    const t = bay('tyre'), e = bay('engine'), c = bay('custom'), st = bay('store')
    add([t.x0 + 1.0, FL, w.z0 + 1.75], S, 'work', UNIFORM.mech(1))
    add([mid(t) - 1.5, FL, carZ - 1.4], E, 'work', UNIFORM.mech(2))
    add([mid(e) + 0.3, FL, carZ - 0.5], S, 'cheer', UNIFORM.mech(3))
    add([mid(e) + 0.3, FL, w.z0 + 2.3], S, 'work', UNIFORM.mech(4))
    add([mid(c) + 0.75, FL, carZ + 0.5], W, 'work', UNIFORM.mech(5))
    add([c.x0 + 1.6, FL, w.z0 + 1.55], S, 'work', UNIFORM.mech(6))
    add([st.x0 + 4.0, FL, w.z1 - 0.25 - 1.2], N, 'stand', UNIFORM.staff(5))
    // drop-off on the apron: service advisor + customer
    add([mid(t) + 1.5, 0.03, rcz(G.apron)], E, 'phone', UNIFORM.mech(7))
    add([mid(t) + 2.4, 0.03, rcz(G.apron)], W, 'stand')
    // 3D print lab
    const lab = G.lab, rec = G.reception
    const iz0 = lab.z0 + 0.25, iz1 = rec.z1 - 0.25
    add([rcx(lab) + 0.3, 0.15, partitionZ - 1.2 - 0.65], N, 'sit', UNIFORM.staff(8), 0.46)
    add([lab.x0 + 1.9, 0.15, iz0 + 1.75], S, 'work', UNIFORM.staff(9))
    add([lab.x0 + 0.75, 0.15, partitionZ - 3.3], E, 'stand')
    // reception + lounge
    add([lab.x0 + 2.95, 0.15, rcz(rec)], W, 'stand', UNIFORM.staff(10))
    add([lab.x0 + 1.75, 0.15, rcz(rec) + 0.2], E, 'stand')
    ;[0.645, -0.655].forEach((o) => add([rcx(rec) + 1.3 + o, 0.15, iz1 - 0.45], S, 'sit', undefined, 0.46))
  }
  return out
}

/** All static people (merged into a few draw calls by the people Layer). */
export function People() {
  const people = useMemo(buildPeople, [])
  return (
    <group>
      {people.map((p, i) => (
        <Person key={i} pos={p.pos} rotY={p.rotY} pose={p.pose} outfit={p.outfit} seat={p.seat} height={p.h ?? 1.62 + ((i * 17) % 9) * 0.03} />
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Animated walkers                                                     */
/* ------------------------------------------------------------------ */

interface WalkPath { pts: V3[]; speed?: number; loop?: boolean; pose?: 'walk' | 'tray'; outfit?: Outfit; offset?: number }

function walkPaths(): WalkPath[] {
  const sp = L.pedestrianSpine
  const paths: WalkPath[] = [
    { pts: [[rcx(sp) + 0.5, 0.15, L.site.z1 - 0.5], [rcx(sp) + 0.5, 0.15, L.stack[0].z1 + 0.8]], offset: 0 },
    { pts: [[rcx(sp) - 0.6, 0.15, L.stack[0].z1 + 1.5], [rcx(sp) - 0.6, 0.15, L.site.z1 - 1.2]], offset: 7 },
    { pts: [[rcx(L.median), 0.15, L.median.z1 - 2], [rcx(L.median), 0.15, rcz(L.crossWalk)], [L.centerLane.x0, 0.15, rcz(L.crossWalk)], [L.centerLane.x1 - 0.2, 0.08, (ZEBRA.z0 + ZEBRA.z1) / 2], [L.barber.x0 - 0.5, 0.15, (ZEBRA.z0 + ZEBRA.z1) / 2]], offset: 3 },
    { pts: [[L.site.x0 - 28, 0.15, L.sidewalk.z0 + 0.9], [L.site.x1 + 28, 0.15, L.sidewalk.z0 + 0.9]], loop: true, offset: 10 },
    { pts: [[L.site.x1 + 26, 0.15, L.sidewalk.z0 + 1.7], [L.site.x0 - 26, 0.15, L.sidewalk.z0 + 1.7]], loop: true, offset: 30, speed: 1.1 },
    { pts: [[L.bar.x1 - 4.9, 0.15, L.bar.z0 + 4.4], [L.bar.x0 + 3.0, 0.15, L.bar.z0 + 4.3], [L.bar.x0 + 3.0, 0.15, L.bar.z0 + 1.6]], pose: 'tray', offset: 2, outfit: UNIFORM.bar(3), speed: 1.0 },
  ]
  if (L.garage) {
    const G = L.garage
    paths.push({ pts: [[rcx(sp) - 0.3, 0.15, L.stack[0].z1 + 2.5], [rcx(G.walkway), 0.15, L.stack[0].z1 - 0.5], [rcx(G.walkway), 0.15, rcz(G.reception)], [G.reception.x0 + 0.4, 0.15, rcz(G.reception)]], offset: 5 })
    paths.push({ pts: [[G.apron.x0 + 9, 0.03, rcz(G.apron) - 0.8], [G.path.x0 + 0.3, 0.15, rcz(G.path) - 0.8], [rcx(G.walkway), 0.15, rcz(G.path) - 0.8], [rcx(G.walkway), 0.15, rcz(G.reception)]], offset: 11, speed: 1.15 })
  }
  return paths
}

const tmpA = new THREE.Vector3()
const tmpB = new THREE.Vector3()

function Walker({ path, seed }: { path: WalkPath; seed: number }) {
  const joints = useRef<Joints | null>(null)
  const onJoints = useCallback((j: Joints) => (joints.current = j), [])
  const geom = useMemo(() => {
    const v = path.pts.map((p) => new THREE.Vector3(...p))
    const lens = v.slice(1).map((p, i) => p.distanceTo(v[i]))
    return { v, lens, total: lens.reduce((a, b) => a + b, 0) }
  }, [path])
  const outfit = useMemo(() => path.outfit ?? guest(300 + seed), [path, seed])
  const speed = path.speed ?? 1.25
  useFrame(() => {
    const j = joints.current
    if (!j) return
    const t = liveClock.t + (path.offset ?? 0)
    let d = (t * speed) % (path.loop ? geom.total : geom.total * 2)
    let dir = 1
    if (!path.loop && d > geom.total) {
      d = geom.total * 2 - d
      dir = -1
    }
    let i = 0
    while (i < geom.lens.length - 1 && d > geom.lens[i]) d -= geom.lens[i++]
    const u = Math.min(1, d / geom.lens[i])
    tmpA.copy(geom.v[i]).lerp(geom.v[i + 1], u)
    tmpB.copy(geom.v[i + 1]).sub(geom.v[i]).multiplyScalar(dir)
    j.root.position.copy(tmpA)
    j.root.rotation.y = Math.atan2(tmpB.x, tmpB.z)
    const ph = t * speed * 5.2
    const sw = Math.sin(ph) * 0.42
    j.legL.rotation.x = -sw
    j.legR.rotation.x = sw
    j.kneeL.rotation.x = Math.max(0, Math.sin(ph + 1.2)) * 0.55
    j.kneeR.rotation.x = Math.max(0, -Math.sin(ph + 1.2)) * 0.55
    j.armL.rotation.x = sw * 0.8
    if (path.pose !== 'tray') j.armR.rotation.x = -sw * 0.8
  })
  return <Person pos={path.pts[0]} pose={path.pose === 'tray' ? 'tray' : 'stand'} outfit={outfit} cast={false} onJoints={onJoints} height={1.66 + (seed % 4) * 0.04} />
}

export function Walkers() {
  const live = useStore((s) => s.live)
  const paths = useMemo(walkPaths, [])
  if (!live) return null
  return (
    <group>
      {paths.map((p, i) => <Walker key={i} path={p} seed={i} />)}
    </group>
  )
}
