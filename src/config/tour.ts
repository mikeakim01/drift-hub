import { LAYOUT as L, rcx, rcz } from './layout'
import { bayAz } from './views'
import type { TimeOfDay } from '../state/store'

type V3 = [number, number, number]

export interface Shot {
  title: string
  sub: string
  dur: number
  /** camera path control points (Catmull-Rom) */
  pos: V3[]
  /** look-at path */
  look: V3[]
  fov: number
  time?: TimeOfDay
}

const cw = L.carWash
const G = L.garage
const gb = (id: string) => G!.bays.find((b) => b.id === id)!
const gm = (id: string) => (gb(id).x0 + gb(id).x1) / 2
const sim = L.sim
const br = L.barber
const bar = L.bar
const cz = rcz(L.site)
const W = L.width

/** The cinematic script (≈ 80 s). Every shot is derived from the live layout. */
export const SHOTS: Shot[] = [
  {
    title: 'DRIFT HUB', sub: 'Automotive lifestyle destination · Dar es Salaam', dur: 8.5, fov: 40, time: 'day',
    pos: [[W * 1.35, 44, cz + 52], [W * 0.4, 38, cz + 66], [-W * 0.75, 34, cz + 54]],
    look: [[0, 0, cz + 2], [0, 0, cz], [0, 0, cz - 2]],
  },
  {
    title: 'ARRIVE', sub: `Separate IN / OUT gates · one-way loop · ${L.bays.length} bays`, dur: 7, fov: 50,
    pos: [[L.westLane.x0 - 12, 2.2, L.site.z1 + 6.5], [rcx(L.westLane) - 1, 2.0, L.site.z1 + 6], [rcx(L.westLane), 2.0, L.site.z1 + 1.5]],
    look: [[L.westLane.x1 + 3, 2.2, L.site.z1 - 3], [rcx(L.westLane), 1.6, L.site.z1 - 8], [rcx(L.westLane), 1.6, L.site.z1 - 14]],
  },
  {
    title: 'WASH', sub: 'Two drive-through bays · snow foam · pressure · vacuum', dur: 8.5, fov: 55,
    pos: [[rcx(L.westLane), 1.8, L.crossWalk.z1 + 1], [rcx(L.westLane), 1.9, bayAz + 3], [cw.x0 - 1.2, 1.9, bayAz + 0.6], [cw.x0 + 2.2, 2.0, bayAz + 0.3]],
    look: [[rcx(L.westLane), 1.6, bayAz], [cw.x0 + 1, 1.4, bayAz], [rcx(cw) - 1, 1.1, bayAz], [cw.x1, 1.0, bayAz]],
  },
  ...(G
    ? ([
        {
          title: 'SERVICE', sub: 'Garage · tyres · engine · diagnostics · 4 t two-post lift', dur: 8.5, fov: 56,
          pos: [[gm('engine') + 2.5, 3.0, L.main.z0 + 3], [gm('engine'), 2.1, G.workshop.z1 + 0.8], [gm('engine') + 0.6, 1.3, G.workshop.z1 - 1.7]],
          look: [[gm('engine'), 1.9, G.workshop.z0 + 4.7], [gm('engine'), 1.9, G.workshop.z0 + 4.0], [gm('engine') - 0.6, 2.0, G.workshop.z0 + 3.2]],
        },
        {
          title: 'CUSTOMIZE', sub: 'Wraps, body kits, wheels — and 3D-printed parts fitted in the bay', dur: 7.5, fov: 56,
          pos: [[gb('custom').x1 - 0.6, 2.6, G.workshop.z1 + 0.6], [gb('custom').x1 - 2.0, 2.2, G.workshop.z1 - 2.0], [gb('custom').x0 + 1.2, 1.9, G.workshop.z1 - 1.2]],
          look: [[gm('custom'), 1.0, G.workshop.z0 + 4.7], [gm('custom'), 1.2, G.workshop.z0 + 3.0], [gb('custom').x1, 1.8, G.workshop.z0 + 4.2]],
        },
        {
          title: 'PRINT', sub: '3D print lab · scan, design, print, fit · garage reception', dur: 8, fov: 60,
          pos: [[G.walkway.x0 - 0.8, 2.0, rcz(G.reception) + 0.6], [G.lab.x0 + 0.9, 1.8, G.reception.z0 + 1.6], [G.lab.x0 + 2.3, 1.65, G.lab.z1 - 1.6]],
          look: [[G.lab.x0 + 2.5, 1.4, rcz(G.reception)], [G.lab.x0 + 4.5, 1.3, G.lab.z1 - 3], [G.lab.x0 + 1.8, 1.2, G.lab.z0 + 1.0]],
        },
      ] as Shot[])
    : []),
  {
    title: 'RACE', sub: 'Sim lounge · three pro rigs · leaderboard · spectator tier', dur: 7.5, fov: 58,
    pos: [[sim.x0 + 0.8, 1.9, sim.z1 - 0.9], [sim.x0 + 2.4, 1.7, sim.z1 - 3.4], [rcx(sim), 1.55, sim.z0 + 4.4]],
    look: [[rcx(sim) - 0.5, 1.2, sim.z0 + 2.0], [rcx(sim), 1.1, sim.z0 + 1.6], [rcx(sim) + 2.2, 1.0, sim.z0 + 1.6]],
  },
  {
    title: 'GROOM', sub: 'Barbershop · three chairs · independent glazed entrance', dur: 7, fov: 58,
    pos: [[br.x0 - 2.4, 1.7, rcz(br) + 1.3], [br.x0 + 0.6, 1.65, rcz(br) + 1.3], [rcx(br) - 1.5, 1.6, rcz(br) - 0.4]],
    look: [[br.x0 + 3, 1.5, rcz(br) + 1.1], [br.x1 - 2, 1.3, rcz(br) + 0.4], [br.x1 - 0.5, 1.2, br.z0 + 1.5]],
  },
  {
    title: 'CHILL · GRILL', sub: 'Evening · bar, live grill, lounge deck, big-screen motorsport', dur: 9, fov: 56, time: 'night',
    pos: [[bar.x0 - 1.0, 2.5, bar.z1 - 0.3], [bar.x0 + 1.5, 2.3, bar.z1 - 3.2], [rcx(bar) - 0.5, 2.1, bar.z0 + 5.5]],
    look: [[rcx(bar), 1.6, bar.z0 + 4], [rcx(bar) + 2, 1.5, bar.z0 + 3.5], [bar.x1 - 2.5, 1.4, bar.z0 + 3]],
  },
  {
    title: 'WASH. RACE. GROOM. CHILL. GRILL.', sub: 'DRIFT HUB — concept model', dur: 8.5, fov: 42, time: 'night',
    pos: [[W * 0.3, 14, L.site.z1 + 18], [W * 0.9, 34, L.site.z1 + 44]],
    look: [[0, 2, cz + 6], [0, 0, cz]],
  },
]

export const TOUR_LENGTH = SHOTS.reduce((a, s) => a + s.dur, 0)
