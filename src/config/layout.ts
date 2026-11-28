import { SITE, STANDARDS as S, GARAGE } from './site'
import { ACTIVE_PLAN, PLANS, type SitePlanOption, type EastBuilding } from './plans'

/** Axis-aligned plan rectangle in site coordinates (x: west→east, z: rear→street). */
export interface Rect {
  x0: number
  x1: number
  z0: number
  z1: number
}

export const rw = (r: Rect) => r.x1 - r.x0
export const rd = (r: Rect) => r.z1 - r.z0
export const rcx = (r: Rect) => (r.x0 + r.x1) / 2
export const rcz = (r: Rect) => (r.z0 + r.z1) / 2
export const rect = (x0: number, x1: number, z0: number, z1: number): Rect => ({ x0, x1, z0, z1 })

export interface ParkingBay {
  id: string
  row: 'west' | 'east'
  /** centre */
  x: number
  z: number
  /** size along X (bay depth) and Z (bay width) */
  sizeX: number
  sizeZ: number
  /** +1: car nose points east, -1: west */
  facing: 1 | -1
  accessible: boolean
  vacuum: boolean
  /** hatched transfer zone for accessible bay */
  transfer?: Rect
}

export type GarageBayId = 'tyre' | 'engine' | 'custom' | 'store'
export interface GarageBay { id: GarageBayId; label: string; x0: number; x1: number }

export interface GarageLayout {
  /** whole rear strip */
  zone: Rect
  /** workshop building (vehicle bays + parts store) */
  workshop: Rect
  bays: GarageBay[]
  /** vehicle apron in front of the bay doors (opens onto the rear lane) */
  apron: Rect
  /** paved customer path from apron to the walkway */
  path: Rect
  lab: Rect
  reception: Rect
  /** customer walkway: pedestrian spine → reception (beside the sim lounge) */
  walkway: Rect
}

export interface WashroomBlock {
  id: string
  name: string
  rect: Rect
  /** side the doors face */
  door: 'west' | 'south'
  /** room labels, left to right as you face the doors */
  rooms: ('LADIES' | 'GENTS' | 'ACCESSIBLE' | 'BABY' | 'STAFF')[]
}

export interface SiteLayout {
  width: number
  /** full plot depth incl. garage extension */
  depth: number
  /** main plot depth (SITE.depth) */
  mainDepth: number
  /** full plot (incl. garage strip) */
  site: Rect
  /** main plot (street to original rear boundary) */
  main: Rect
  inner: Rect
  // vehicle circulation
  westLane: Rect
  rearLane: Rect
  centerLane: Rect
  // parking
  westRow: Rect
  eastRow: Rect
  median: Rect
  bays: ParkingBay[]
  // facilities
  carWash: Rect
  crossWalk: Rect
  vehicleBuffer: Rect
  pedestrianSpine: Rect
  serviceYard: Rect
  sim: Rect
  barber: Rect
  bar: Rect
  frontPlanter: Rect
  // gates (x-extent on the front boundary)
  gates: { vehicleIn: [number, number]; vehicleOut: [number, number]; pedestrian: [number, number] }
  // off-site context
  sidewalk: Rect
  street: Rect
  garage: GarageLayout | null
  /** which site plan option produced this layout */
  plan: SitePlanOption
  /** parking cap for this plan */
  parkingCap: number
  /** washroom blocks (empty if the plan has none) */
  washrooms: WashroomBlock[]
  /** east buildings from the rear boundary to the street */
  stack: Rect[]
  /** paved forecourt in front of the street-front building (null if none) */
  forecourt: Rect | null
  warnings: string[]
}

/**
 * Derives the whole master plan from the configurable plot size.
 * Vehicle domain = western ~60%, pedestrian/social domain = east.
 * One-way clockwise loop: IN (west lane, northbound) → rear lane (eastbound,
 * bypass + service) → centre lane (southbound) → OUT. The car wash is a
 * west-to-east drive-through between the two lanes.
 */
export function computeLayout(width: number = SITE.width, depthIn?: number, plan: SitePlanOption = ACTIVE_PLAN): SiteLayout {
  const depth = depthIn ?? plan.depth ?? SITE.depth
  const cap = plan.maxParking ?? SITE.maxParkingSpaces
  const warnings: string[] = []
  const s = SITE.setback
  const extD = GARAGE.enabled ? GARAGE.depth : 0
  const main = rect(-width / 2, width / 2, -depth / 2, depth / 2)
  const site = rect(main.x0, main.x1, main.z0 - extD, main.z1)
  const inner = rect(main.x0 + s, main.x1 - s, main.z0 + s, main.z1 - s)

  // ---- X bands (west → east) ----
  let x = inner.x0
  const band = (w: number) => {
    const r: [number, number] = [x, x + w]
    x += w
    return r
  }
  const [wl0, wl1] = band(S.oneWayLane)
  const [wr0, wr1] = band(S.bayDepth)
  const [md0, md1] = band(S.medianWalk)
  const [er0, er1] = band(S.bayDepth)
  const [cl0, cl1] = band(S.oneWayLane)
  const [vb0, vb1] = band(S.vehicleBuffer)
  const [ps0, ps1] = band(S.pedestrianSpine)
  const bx0 = ps1 + S.buildingGap
  const bx1 = inner.x1
  if (bx1 - bx0 < 8) warnings.push(`East building zone only ${(bx1 - bx0).toFixed(1)} m wide (min 8 m). Increase plot width.`)

  // ---- Z bands (rear → street) ----
  const rearLane = rect(inner.x0, cl1, inner.z0, inner.z0 + S.rearLane)
  const washDepth = 2 * S.washBayClearWidth + 3 * S.washWall
  const carWash = rect(wl1, cl0, rearLane.z1 + 0.1, rearLane.z1 + 0.1 + washDepth)
  const crossWalk = rect(wl1, cl1 + S.vehicleBuffer, carWash.z1, carWash.z1 + S.crossWalk)
  const rowStart = crossWalk.z1
  const rowAvail = inner.z1 - rowStart

  // ---- Parking bays (hard-capped at SITE.maxParkingSpaces) ----
  const bays: ParkingBay[] = []
  const accLen = S.accessibleBayWidth + S.accessibleTransferZone
  let eastCount = rowAvail >= accLen ? 1 + Math.floor((rowAvail - accLen) / S.bayWidth) : 0
  let westCount = Math.floor(rowAvail / S.bayWidth)
  while (eastCount + westCount > cap) {
    if (westCount >= eastCount) westCount--
    else eastCount--
  }
  // east row (accessed from centre lane, nose west). Accessible bay nearest the crossing.
  let z = rowStart
  for (let i = 0; i < eastCount; i++) {
    const acc = i === 0
    if (acc) {
      const transfer = rect(er0, er1, z, z + S.accessibleTransferZone)
      z += S.accessibleTransferZone
      bays.push({ id: `E${i + 1}`, row: 'east', x: (er0 + er1) / 2, z: z + S.accessibleBayWidth / 2, sizeX: S.bayDepth, sizeZ: S.accessibleBayWidth, facing: -1, accessible: true, vacuum: false, transfer })
      z += S.accessibleBayWidth
    } else {
      bays.push({ id: `E${i + 1}`, row: 'east', x: (er0 + er1) / 2, z: z + S.bayWidth / 2, sizeX: S.bayDepth, sizeZ: S.bayWidth, facing: -1, accessible: false, vacuum: i === 1 || i === 2 })
      z += S.bayWidth
    }
  }
  const eastRow = rect(er0, er1, rowStart, z)
  z = rowStart
  for (let i = 0; i < westCount; i++) {
    bays.push({ id: `W${i + 1}`, row: 'west', x: (wr0 + wr1) / 2, z: z + S.bayWidth / 2, sizeX: S.bayDepth, sizeZ: S.bayWidth, facing: 1, accessible: false, vacuum: false })
    z += S.bayWidth
  }
  const westRow = rect(wr0, wr1, rowStart, z)
  if (bays.length > cap) throw new Error('Parking cap exceeded')
  if (bays.length < cap && !plan.maxParking) warnings.push(`Only ${bays.length} bays fit (target ${cap}). Increase plot depth.`)

  // ---- East (pedestrian) zone ----
  const serviceYard = rect(cl1, bx0, inner.z0, inner.z0 + S.serviceYardDepth)
  const walk = extD ? GARAGE.walkway : 0
  // Stack the east buildings rear → street in the plan's order. Sim lounge and
  // barbershop have fixed depths; the Chill & Grill takes what is left. The
  // rear building steps east to make room for the garage customer walkway.
  const frontZ = inner.z1 - plan.forecourt
  const fixed: Record<EastBuilding, number> = { sim: S.simDepth, barber: S.barberDepth, bar: 0, wc: 6.6 }
  const used = plan.stack.reduce((a, k) => a + fixed[k], 0) + S.buildingGap * (plan.stack.length - 1)
  const barDepth = frontZ - inner.z0 - used
  const placed = {} as Record<EastBuilding, Rect>
  let ez = inner.z0
  plan.stack.forEach((k, i) => {
    const d = k === 'bar' ? barDepth : fixed[k]
    placed[k] = rect(bx0 + (i === 0 ? walk : 0), bx1, ez, ez + d)
    ez += d + S.buildingGap
  })
  const { sim, barber, bar } = placed
  const stack = plan.stack.map((k) => placed[k])
  const forecourt = plan.forecourt > 0 ? rect(bx0, inner.x1, frontZ, main.z1) : null
  if (rd(bar) < 7) warnings.push(`Chill & Grill only ${rd(bar).toFixed(1)} m deep (min 7 m). Increase plot depth.`)

  // ---- Garage (rear strip behind the car wash) ----
  let garage: GarageLayout | null = null
  if (extD) {
    if (extD < 11) warnings.push(`Garage strip only ${extD} m deep (min 11 m: 7 m bays + 4 m apron).`)
    const zone = rect(inner.x0, inner.x1, site.z0 + s, main.z0)
    const apronZ0 = main.z0 + s - GARAGE.apron
    const wcW = plan.washrooms ? 3.4 : 0
    const workshop = rect(inner.x0, bx0 - 0.4 - wcW, zone.z0, apronZ0)
    const widths: [GarageBayId, string, number][] = [['tyre', 'TYRES', 6.0], ['engine', 'ENGINE', 6.5], ['custom', 'CUSTOM', 7.0]]
    const bays: GarageBay[] = []
    let gx = workshop.x0
    for (const [id, label, w] of widths) {
      bays.push({ id, label, x0: gx, x1: gx + w })
      gx += w
    }
    bays.push({ id: 'store', label: 'PARTS', x0: gx, x1: workshop.x1 })
    const ex0 = bx0 + walk + 0.2
    const recZ0 = zone.z1 - 5.6
    garage = {
      zone,
      workshop,
      bays,
      apron: rect(inner.x0, gx, apronZ0, main.z0 + s),
      path: rect(gx, bx0, apronZ0, main.z0 + s),
      lab: rect(ex0, inner.x1, zone.z0, recZ0 - 0.4),
      reception: rect(ex0, inner.x1, recZ0, zone.z1 + 0.1),
      walkway: rect(bx0, bx0 + walk, apronZ0, stack[0].z1),
    }
  }

  // ---- Washrooms (plans that ask for them) ----
  const washrooms: WashroomBlock[] = []
  if (plan.washrooms) {
    if (placed.wc) washrooms.push({ id: 'wc-court', name: 'Courtyard washrooms', rect: placed.wc, door: 'west', rooms: ['LADIES', 'GENTS', 'ACCESSIBLE', 'BABY'] })
    if (forecourt && rd(forecourt) >= 4.5) {
      const z0 = forecourt.z0 + 0.4
      washrooms.push({ id: 'wc-plaza', name: 'Street plaza washrooms', rect: rect(inner.x1 - 3.4, inner.x1, z0, Math.min(z0 + 4.6, inner.z1)), door: 'west', rooms: ['LADIES', 'GENTS', 'ACCESSIBLE'] })
    }
    if (garage) washrooms.push({ id: 'wc-garage', name: 'Garage washrooms & shower', rect: rect(garage.workshop.x1 + 0.15, bx0 - 0.4, garage.zone.z0, garage.workshop.z1), door: 'south', rooms: ['STAFF', 'ACCESSIBLE'] })
  }

  return {
    width,
    depth: depth + extD,
    mainDepth: depth,
    site,
    main,
    inner,
    westLane: rect(wl0, wl1, inner.z0, site.z1),
    rearLane,
    centerLane: rect(cl0, cl1, inner.z0, site.z1),
    westRow,
    eastRow,
    median: rect(md0, md1, rowStart, inner.z1),
    bays,
    carWash,
    crossWalk,
    vehicleBuffer: rect(vb0, vb1, serviceYard.z1, inner.z1),
    pedestrianSpine: rect(ps0, ps1, serviceYard.z1, site.z1),
    serviceYard,
    sim,
    barber,
    bar,
    frontPlanter: rect(wr0, md1, westRow.z1 + 0.15, inner.z1),
    gates: { vehicleIn: [wl0, wl1], vehicleOut: [cl0, cl1], pedestrian: [ps0, ps1] },
    sidewalk: rect(site.x0 - 30, site.x1 + 30, site.z1, site.z1 + 2.5),
    street: rect(site.x0 - 30, site.x1 + 30, site.z1 + 2.5, site.z1 + 10.5),
    garage,
    plan,
    parkingCap: cap,
    washrooms,
    stack,
    forecourt,
    warnings,
  }
}

/** The active layout. Recomputed from SITE and the chosen plan at module load. */
export const LAYOUT = computeLayout()

/** Every plan option, for side-by-side comparison in the layout picker. */
export const ALL_LAYOUTS = PLANS.map((p) => computeLayout(SITE.width, undefined, p))

export const area = (r: Rect) => rw(r) * rd(r)
