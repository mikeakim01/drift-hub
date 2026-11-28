import { create } from 'zustand'
import type { FacilityId } from '../config/facilities'
import type { ViewId } from '../config/views'

export type LayerKey =
  | 'buildings'
  | 'roofs'
  | 'vehicles'
  | 'landscaping'
  | 'people'
  | 'furniture'
  | 'parking'
  | 'interior'
  | 'labels'
  | 'dimensions'
  | 'hotspots'

export const LAYER_META: { key: LayerKey; label: string; hint: string }[] = [
  { key: 'buildings', label: 'Buildings', hint: 'Walls, glazing, doors, structure' },
  { key: 'roofs', label: 'Roofs', hint: 'Hide for cutaway interior view' },
  { key: 'interior', label: 'Interior fit-out', hint: 'Rigs, barber stations, wash equipment, counters' },
  { key: 'furniture', label: 'Furniture', hint: 'Chairs, tables, sofas, stools' },
  { key: 'vehicles', label: 'Vehicles', hint: 'Parked, washing and in-service cars' },
  { key: 'people', label: 'People', hint: 'Customers, staff and mechanics' },
  { key: 'parking', label: 'Parking & markings', hint: 'Bays, arrows, crossings' },
  { key: 'landscaping', label: 'Landscaping', hint: 'Trees, planters, grass' },
  { key: 'labels', label: 'Labels', hint: 'Zone names' },
  { key: 'dimensions', label: 'Dimensions', hint: 'Key measurements' },
  { key: 'hotspots', label: 'Hotspots', hint: 'Clickable facility markers' },
]

/** Phones / small tablets: touch-first, lighter rendering by default. */
export const IS_MOBILE =
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(pointer: coarse)').matches || Math.min(window.innerWidth, window.innerHeight) < 600)

export type NavMode = 'orbit' | 'walk' | 'tour' | 'cine' | 'drone'
export type DroneSpeed = 'cine' | 'normal' | 'sport'
export type TimeOfDay = 'day' | 'night'
export type Quality = 'high' | 'balanced'

interface State {
  layers: Record<LayerKey, boolean>
  toggleLayer: (k: LayerKey) => void
  setLayer: (k: LayerKey, v: boolean) => void
  time: TimeOfDay
  setTime: (t: TimeOfDay) => void
  quality: Quality
  setQuality: (q: Quality) => void
  nav: NavMode
  setNav: (n: NavMode) => void
  droneSpeed: DroneSpeed
  setDroneSpeed: (s: DroneSpeed) => void
  /** requested camera view; nonce re-triggers the same view */
  view: ViewId
  viewNonce: number
  goView: (v: ViewId) => void
  selected: FacilityId | null
  select: (f: FacilityId | null) => void
  panels: { layers: boolean; plan: boolean; help: boolean; layouts: boolean }
  togglePanel: (p: keyof State['panels']) => void
  /** animated walkers + drifting car (continuous rendering) */
  live: boolean
  setLive: (v: boolean) => void
  tour: { shot: number; paused: boolean; prevTime: TimeOfDay }
  startTour: () => void
  stopTour: () => void
  setTourShot: (i: number) => void
  toggleTourPause: () => void
  /** slow ambient cinematic camera */
  cine: { move: number; speed: number; paused: boolean; letterbox: boolean }
  startCine: () => void
  stopCine: () => void
  setCine: (p: Partial<State['cine']>) => void
}

export const useStore = create<State>((set) => ({
  layers: {
    buildings: true,
    roofs: true,
    vehicles: true,
    landscaping: true,
    people: true,
    furniture: true,
    parking: true,
    interior: true,
    labels: false,
    dimensions: false,
    hotspots: true,
  },
  toggleLayer: (k) => set((s) => ({ layers: { ...s.layers, [k]: !s.layers[k] } })),
  setLayer: (k, v) => set((s) => ({ layers: { ...s.layers, [k]: v } })),
  time: 'day',
  setTime: (time) => set({ time }),
  quality: IS_MOBILE ? 'balanced' : 'high',
  setQuality: (quality) => set({ quality }),
  nav: 'orbit',
  setNav: (nav) => set(nav === 'drone' ? { nav, selected: null } : { nav }),
  droneSpeed: 'normal',
  setDroneSpeed: (droneSpeed) => set({ droneSpeed }),
  view: 'iso',
  viewNonce: 0,
  goView: (view) => set((s) => ({ view, viewNonce: s.viewNonce + 1, nav: 'orbit' })),
  selected: null,
  select: (selected) => set({ selected }),
  panels: { layers: false, plan: typeof window === 'undefined' || window.innerWidth > 900, help: false, layouts: false },
  togglePanel: (p) => set((s) => ({ panels: { ...s.panels, [p]: !s.panels[p] } })),
  live: true,
  setLive: (live) => set({ live }),
  tour: { shot: 0, paused: false, prevTime: 'day' },
  startTour: () => set((s) => ({ nav: 'tour', selected: null, tour: { shot: 0, paused: false, prevTime: s.time } })),
  stopTour: () => set((s) => ({ nav: 'orbit', time: s.tour.prevTime, tour: { ...s.tour, paused: false } })),
  setTourShot: (shot) => set((s) => ({ tour: { ...s.tour, shot } })),
  toggleTourPause: () => set((s) => ({ tour: { ...s.tour, paused: !s.tour.paused } })),
  cine: { move: 0, speed: 1, paused: false, letterbox: true },
  startCine: () => set((s) => ({ nav: 'cine', selected: null, cine: { ...s.cine, move: 0, paused: false } })),
  stopCine: () => set({ nav: 'orbit' }),
  setCine: (p) => set((s) => ({ cine: { ...s.cine, ...p } })),
}))

/** Mutable camera telemetry shared with the 2D plan (avoids React re-renders). */
export const cameraTelemetry = { x: 0, z: 0, yaw: 0 }
