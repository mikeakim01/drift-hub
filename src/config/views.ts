import { LAYOUT as L, rcx, rcz } from './layout'
import { STANDARDS as S } from './site'

export type ViewId =
  | 'iso'
  | 'bird'
  | 'top'
  | 'front'
  | 'side'
  | 'street'
  | 'interior-carwash'
  | 'interior-sim'
  | 'interior-barber'
  | 'interior-bar'
  | 'ext-carwash'
  | 'ext-sim'
  | 'ext-barber'
  | 'ext-bar'
  | 'ext-parking'
  | 'ext-service'
  | 'ext-garage'
  | 'interior-garage'
  | 'interior-lab'
  | 'ext-wc'

export type V3 = [number, number, number]

export interface CameraView {
  id: ViewId
  label: string
  group: 'overview' | 'drawing' | 'interior' | 'facility'
  pos: V3
  target: V3
  fov: number
  /** auto-enable labels + dimensions (drawings) */
  annotate?: boolean
}

const W = L.width
const D = L.depth
/** centre of the whole plot (incl. garage strip) */
const CZ = rcz(L.site)
const G = L.garage
const eye = S.eyeHeight
const bayAz = L.carWash.z0 + S.washWall + S.washBayClearWidth / 2
const bayBz = bayAz + S.washBayClearWidth + S.washWall

const list: CameraView[] = [
  { id: 'iso', label: 'Isometric', group: 'overview', pos: [W * 0.9, Math.max(W, D) * 0.72, CZ + D * 1.02], target: [0, 0, CZ + 3], fov: 40 },
  { id: 'bird', label: "Bird's-eye", group: 'overview', pos: [-W * 0.66, Math.max(W, D) * 0.95, CZ + D * 1.12], target: [1, 0, CZ + 2], fov: 40 },
  { id: 'street', label: 'Street perspective', group: 'overview', pos: [-W * 0.02, eye + 0.1, L.site.z1 + 11.5], target: [2, 3.0, 0], fov: 62 },
  { id: 'top', label: 'Site plan (top)', group: 'drawing', pos: [1.5, (Math.max(D + 14, W * 0.62)) / 0.42, CZ + 4.02], target: [1.5, 0, CZ + 4], fov: 24, annotate: true },
  { id: 'front', label: 'Front elevation', group: 'drawing', pos: [0, 3.6, Math.max(W, D) * 2.9], target: [0, 3.6, 0], fov: 15, annotate: true },
  { id: 'side', label: 'Side elevation (east)', group: 'drawing', pos: [Math.max(W, D) * 2.9, 3.6, 0], target: [0, 3.6, 0], fov: 15, annotate: true },
  {
    id: 'interior-carwash', label: 'Car wash interior', group: 'interior',
    pos: [L.carWash.x0 + 0.9, 2.1, bayAz + 1.75], target: [rcx(L.carWash) + 0.6, 1.0, bayAz - 0.4], fov: 64,
  },
  {
    id: 'interior-sim', label: 'Simulator lounge', group: 'interior',
    pos: [L.sim.x0 + 1.4, eye + 0.25, L.sim.z1 - 1.0], target: [rcx(L.sim) + 0.6, 1.05, L.sim.z0 + 1.6], fov: 60,
  },
  {
    id: 'interior-barber', label: 'Barbershop interior', group: 'interior',
    pos: [L.barber.x0 + 1.0, eye, L.barber.z0 + 0.9], target: [L.barber.x1 - 1.0, 1.25, L.barber.z1 - 1.8], fov: 62,
  },
  {
    id: 'interior-bar', label: 'Chill & Grill', group: 'interior',
    pos: [L.pedestrianSpine.x0 + 1.2, eye + 0.2, L.bar.z1 - 0.4], target: [rcx(L.bar) + 2.2, 1.6, L.bar.z0 + 2.5], fov: 62,
  },
  { id: 'ext-carwash', label: 'Car wash', group: 'facility', pos: [L.carWash.x0 - 3, 6.5, L.carWash.z1 + 15], target: [rcx(L.carWash), 2.6, rcz(L.carWash)], fov: 45 },
  { id: 'ext-sim', label: 'Sim lounge', group: 'facility', pos: [L.pedestrianSpine.x0 - 7, 8, L.sim.z1 + 10], target: [rcx(L.sim), 2.2, rcz(L.sim)], fov: 45 },
  { id: 'ext-barber', label: 'Barbershop', group: 'facility', pos: [L.centerLane.x0, 3.2, L.barber.z1 + 6.5], target: [rcx(L.barber), 2.0, rcz(L.barber)], fov: 50 },
  { id: 'ext-bar', label: 'Chill & Grill', group: 'facility', pos: [L.bar.x0 - 9, 8.5, L.bar.z1 + 5], target: [rcx(L.bar), 1.4, rcz(L.bar)], fov: 50 },
  { id: 'ext-parking', label: 'Parking', group: 'facility', pos: [-W / 2 - 5, 11, L.site.z1 + 9], target: [(L.westRow.x0 + L.eastRow.x1) / 2, 0, rcz(L.westRow)], fov: 48 },
  ...(G
    ? ([
        {
          id: 'interior-garage', label: 'Garage workshop', group: 'interior',
          pos: [G.bays[2].x1 - 0.8, 2.3, G.workshop.z1 - 0.8], target: [G.bays[0].x1, 1.2, G.workshop.z0 + 3.4], fov: 64,
        },
        {
          id: 'interior-lab', label: '3D print lab', group: 'interior',
          pos: [G.lab.x0 + 0.9, 1.75, G.lab.z1 - 0.6], target: [G.lab.x1 - 2.2, 1.1, G.lab.z0 + 1.4], fov: 64,
        },
        { id: 'ext-garage', label: 'Garage', group: 'facility', pos: [rcx(L.westLane), 6.5, L.carWash.z0 + 2.5], target: [rcx(G.workshop) + 1, 2.0, rcz(G.workshop) + 1], fov: 56 },
      ] as CameraView[])
    : []),
  ...(L.washrooms.length
    ? ([
        { id: 'ext-wc', label: 'Washrooms', group: 'facility', pos: [L.centerLane.x0 + 1, 9, rcz(L.washrooms[0].rect) + 3], target: [rcx(L.washrooms[0].rect) - 1, 1.4, rcz(L.washrooms[0].rect)], fov: 48 },
      ] as CameraView[])
    : []),
  { id: 'ext-service', label: 'Service yard', group: 'facility', pos: [L.serviceYard.x0 - 9, 10, L.serviceYard.z1 + 9], target: [rcx(L.serviceYard), 1.2, rcz(L.serviceYard)], fov: 45 },
]

export const VIEWS: Record<ViewId, CameraView> = Object.fromEntries(list.map((v) => [v.id, v])) as Record<ViewId, CameraView>
export const VIEW_LIST = list

/** Walk-mode start: just inside the pedestrian gate, looking into the site. */
export const WALK_START = {
  pos: [rcx(L.pedestrianSpine), eye, L.site.z1 + 1.5] as V3,
  yaw: 0, // camera default looks down -Z, i.e. into the site
}

export { bayAz, bayBz, rcz }

/* ------------------------------------------------------------------ */
/* Screen-shape adaptation (phones / portrait)                          */
/* ------------------------------------------------------------------ */

/** Views were composed for ~16:10. Narrower screens get the same horizontal coverage. */
export const REF_ASPECT = 1.6

/** Vertical FOV that keeps the reference horizontal FOV on a narrower screen. */
export function fovFor(fov: number, aspect: number, max = 100) {
  if (aspect >= REF_ASPECT * 0.75) return fov
  const t = Math.tan((fov * Math.PI) / 360) * (REF_ASPECT / aspect)
  return Math.min(max, (Math.atan(t) * 360) / Math.PI)
}

/**
 * Fit a preset to the current aspect: wide overviews/drawings dolly back
 * (no distortion); eye-level and interior shots widen the lens instead.
 */
export function adaptView(v: CameraView, aspect: number): { pos: V3; target: V3; fov: number } {
  if (aspect >= REF_ASPECT * 0.75) return { pos: v.pos, target: v.target, fov: v.fov }
  const eyeLevel = v.group === 'interior' || v.id === 'street'
  if (eyeLevel) return { pos: v.pos, target: v.target, fov: fovFor(v.fov, aspect, 95) }
  const k = Math.min(2.8, Math.pow(REF_ASPECT / aspect, 0.85))
  const pos: V3 = [
    v.target[0] + (v.pos[0] - v.target[0]) * k,
    v.target[1] + (v.pos[1] - v.target[1]) * k,
    v.target[2] + (v.pos[2] - v.target[2]) * k,
  ]
  return { pos, target: v.target, fov: v.fov }
}
