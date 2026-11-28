import { LAYOUT as L, rcx, rcz } from './layout'

type V3 = [number, number, number]

/** One slow drone move: camera + look-at paths, base duration (s) at 1× speed. */
export interface CineMove {
  name: string
  dur: number
  pos: V3[]
  look: V3[]
  fov: number
}

const W = L.width
const cz = rcz(L.site)
const cx = 0

/** Points on a horizontal arc around (x, z). Angles in radians, 0 = +Z (street side). */
function arc(x: number, z: number, r: number, h: number, a0: number, a1: number, n = 9): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / (n - 1)
    return [x + r * Math.sin(a), h + Math.sin((i / (n - 1)) * Math.PI) * 2.5, z + r * Math.cos(a)] as V3
  })
}

const sp = L.pedestrianSpine
const bar = L.bar
const G = L.garage

/**
 * Ambient cinematic moves — long, slow, eased, no captions. They loop forever
 * with soft fades between them; every path is derived from the live layout.
 */
export const CINE_MOVES: CineMove[] = [
  { name: 'High orbit', dur: 30, fov: 38, pos: arc(cx, cz, W * 1.15, 26, -0.75, 0.75), look: [[0, 0, cz], [0, 0, cz]] },
  {
    name: 'Street glide', dur: 26, fov: 50,
    pos: [[L.site.x0 - 8, 2.3, L.site.z1 + 9], [0, 2.6, L.site.z1 + 8.5], [L.site.x1 + 8, 2.4, L.site.z1 + 9]],
    look: [[L.site.x0 + 4, 2.6, L.site.z1 - 6], [2, 3.0, L.site.z1 - 8], [L.site.x1 - 4, 2.6, L.site.z1 - 6]],
  },
  {
    name: 'Rising reveal', dur: 24, fov: 48,
    pos: [[rcx(L.westLane), 2.2, L.site.z1 - 2], [L.site.x0 + 2.5, 8.5, rcz(L.westRow)], [rcx(L.carWash) - 5, 15.5, L.carWash.z1 + 1]],
    look: [[rcx(L.carWash), 2.5, rcz(L.carWash)], [rcx(L.carWash), 1.5, L.carWash.z0], [rcx(L.carWash) + 4, 0.5, (G ? rcz(G.workshop) : L.site.z0 + 4)]],
  },
  {
    name: 'Spine walk', dur: 26, fov: 56,
    pos: [[rcx(sp), 1.75, L.site.z1 + 1.5], [rcx(sp) - 0.3, 1.75, rcz(L.stack[2])], [rcx(sp), 1.75, L.stack[1].z0]],
    look: [[rcx(sp) + 1, 1.7, L.site.z1 - 8], [rcx(sp) + 2, 1.6, L.stack[1].z1], [rcx(sp), 1.7, L.stack[0].z0]],
  },
  {
    name: 'Chill & Grill', dur: 24, fov: 50,
    pos: [[bar.x0 - 7, 6.0, bar.z1 + 7], [bar.x0 - 2, 4.9, bar.z1 + 2.5], [bar.x0 + 1.5, 3.2, bar.z1 - 1.5]],
    look: [[rcx(bar), 1.2, rcz(bar)], [rcx(bar) + 1, 1.2, rcz(bar) - 1], [bar.x1 - 2.5, 1.4, bar.z0 + 3.5]],
  },
  ...(G
    ? [
        {
          name: 'Garage line', dur: 26, fov: 52,
          pos: [[G.apron.x0 + 1, 3.2, L.main.z0 + 3.5], [rcx(G.apron), 2.8, L.main.z0 + 3], [G.path.x1, 3.2, L.main.z0 + 3.5]] as V3[],
          look: [[G.bays[0].x1, 1.8, rcz(G.workshop)], [rcx(G.apron), 1.8, rcz(G.workshop) - 1], [rcx(G.lab), 1.6, rcz(G.reception)]] as V3[],
        },
      ]
    : []),
  { name: 'Overhead drift', dur: 30, fov: 34, pos: arc(cx + 1, cz + 1, 6, 78, 0, Math.PI * 0.6, 7), look: [[1, 0, cz + 1], [1, 0, cz + 1]] },
  { name: 'Low orbit', dur: 28, fov: 46, pos: arc(rcx(L.westRow) + 3, rcz(L.westRow) - 2, 17, 5.5, -2.2, -0.9), look: [[rcx(L.median), 1.2, rcz(L.median) - 3], [rcx(L.carWash), 1.5, rcz(L.carWash) + 2]] },
]
