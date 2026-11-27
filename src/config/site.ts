/**
 * DRIFT HUB — master site configuration.
 *
 * Change `SITE.width` / `SITE.depth` to the surveyed plot once available.
 * Everything else (zones, lanes, bays, buildings, cameras, dimensions, 2D plan)
 * is derived from these values in `layout.ts`.
 *
 * Axes: +X = east (along the street frontage), +Z = south (towards the street),
 * Y = up. Origin = centre of the plot. Units = metres.
 */
export const SITE = {
  /** Street frontage length (m). Conceptual placeholder until survey. */
  width: 40,
  /** Plot depth from street to rear boundary (m). Conceptual placeholder. */
  depth: 30,
  /** Clear strip inside boundary wall (m). */
  setback: 0.5,
  /** Hard cap — the plot must never exceed 10 parked cars. */
  maxParkingSpaces: 10,
  /** Tanzania drives on the left: site entry/exit are both left turns. */
  trafficSide: 'left' as const,
  locationNote: 'Concept site — Dar es Salaam, Tanzania (left-hand traffic)',
} as const

/**
 * Garage: a compact service workshop + 3D print lab on a rear strip behind
 * the car wash, reached from the existing rear lane. `depth` is added to
 * SITE.depth. Set enabled:false to return to the original plot.
 */
export const GARAGE = {
  enabled: true,
  depth: 13,
  /** workshop eave height — clears a 2-post lift with a raised SUV (m) */
  eave: 5.2,
  /** customer walkway from the pedestrian spine to garage reception (m) */
  walkway: 1.5,
  /** vehicle apron in front of the bay doors, on top of the rear lane (m) */
  apron: 4.0,
} as const

/** Design standards / module sizes used by the layout engine (metres). */
export const STANDARDS = {
  // vehicle circulation
  oneWayLane: 6.0, // allows a 90° bay manoeuvre in a single movement
  rearLane: 4.0, // one-way bypass + service access
  // parking
  bayWidth: 2.5,
  bayDepth: 5.0,
  accessibleBayWidth: 2.4,
  accessibleTransferZone: 1.2,
  medianWalk: 1.5,
  // pedestrian
  vehicleBuffer: 1.5, // planted buffer + bollards between lane and pedestrians
  pedestrianSpine: 3.0,
  crossWalk: 1.5,
  // car wash
  washBayClearWidth: 4.4,
  washWall: 0.3,
  washEaveHeight: 6.0,
  washClearHeight: 4.6,
  // buildings
  simDepth: 9.5,
  simHeight: 4.5,
  barberDepth: 7.0,
  barberHeight: 4.2,
  buildingGap: 0.5,
  serviceYardWidth: 5.0,
  serviceYardDepth: 6.5,
  // structure
  wallThickness: 0.25,
  boundaryWallHeight: 2.4,
  frontWallHeight: 0.9,
  // people
  eyeHeight: 1.65,
} as const

/** Realistic vehicle envelopes (m) — used for models and clearance checks. */
export const VEHICLE_SIZES = {
  sedan: { length: 4.7, width: 1.82, height: 1.46 },
  suv: { length: 4.8, width: 1.92, height: 1.76 },
  hatch: { length: 4.15, width: 1.78, height: 1.5 },
} as const

export type VehicleType = keyof typeof VEHICLE_SIZES
