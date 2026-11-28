/**
 * Site plan options. Each plan is a different arrangement of the same brief
 * (2-bay wash, garage + 3D lab, 3-rig sim lounge, 3-chair barbershop,
 * Chill & Grill, ≤10 bays) on the same plot, so the budget still applies.
 *
 * The active plan is chosen at load time from `#plan=N` in the URL (or the
 * last choice saved in this browser) and the whole model is derived from it.
 */
export type EastBuilding = 'sim' | 'barber' | 'bar' | 'wc'

export interface SitePlanOption {
  id: 1 | 2 | 3
  name: string
  short: string
  tagline: string
  recommended?: boolean
  /** east-side buildings from the rear boundary to the street */
  stack: EastBuilding[]
  /** paved forecourt between the street-front building and the boundary (m) */
  forecourt: number
  /** main plot depth (m) — defaults to SITE.depth */
  depth?: number
  /** parking cap for this plan — defaults to SITE.maxParkingSpaces */
  maxParking?: number
  /** washroom blocks: courtyard (in the stack), street plaza and garage */
  washrooms?: boolean
  pros: string[]
  cons: string[]
}

export const PLANS: SitePlanOption[] = [
  {
    id: 1,
    name: 'Layout 1 — Street-front bar',
    short: 'Street-front bar',
    tagline: 'Chill & Grill on the street, sim lounge at the back',
    stack: ['sim', 'barber', 'bar'],
    forecourt: 0,
    pros: [
      'Bar and grill are the first thing passers-by see',
      'Largest lounge deck (≈ 3 m deep)',
    ],
    cons: [
      'Grill smoke and music face the street and pavement',
      'Kitchen deliveries walk ≈ 20 m down the guest walkway from the service yard',
      'Barbershop has no street frontage, so it gets little walk-in trade',
      'Drivers waiting on the wash or garage have no lounge nearby',
    ],
  },
  {
    id: 2,
    name: 'Layout 2 — Courtyard hub',
    short: 'Courtyard hub',
    tagline: 'Chill & Grill at the heart, barbershop on the street',
    recommended: true,
    stack: ['bar', 'sim', 'barber'],
    forecourt: 1.0,
    pros: [
      'Chill & Grill sits beside the wash exit, garage reception and service yard, so drivers wait there and spend while their car is done',
      'Kitchen backs straight onto the service yard: deliveries and bins never cross guests',
      'Glazed corner barbershop takes the street frontage for walk-in trade, with a 1 m forecourt',
      'Grill smoke and music are kept off the street, inside the plot',
      'Garage customer walkway runs past the bar, not along a blank wall',
    ],
    cons: ['Bar is less visible from the street (signage on the pylon and gate covers this)'],
  },
  {
    id: 3,
    name: 'Layout 3 — Courtyard hub + parking',
    short: 'Hub + parking',
    tagline: 'Layout 2 on an 11 m deeper plot: 18 bays and washrooms across the site',
    stack: ['bar', 'wc', 'sim', 'barber'],
    forecourt: 4.6,
    depth: 41,
    maxParking: 20,
    washrooms: true,
    pros: [
      '18 parking bays instead of 10 (+80%), still on the one-way loop',
      'Three washroom blocks: garage (rear), courtyard beside the bar (centre) and street plaza (front)',
      'Every block has an accessible WC; the courtyard block adds a baby-change room',
      'Feature wall screens the toilets from the bar deck: timber fins, living green wall, backlit sign',
      'Street plaza with seating in front of the barbershop',
      'Keeps every Layout 2 advantage: bar by the wash exit and service yard, barbershop on the street',
    ],
    cons: [
      'Needs a 40 × 54 m plot (11 m deeper), so land and paving cost more',
      'Longer walk from the furthest bays (≈ 25 m to the crossing)',
    ],
  },
]

export const DEFAULT_PLAN = 2

function readPlanId(): number {
  if (typeof window === 'undefined') return DEFAULT_PLAN
  const m = /plan=(\d+)/.exec(window.location.hash) ?? /plan=(\d+)/.exec(window.location.search)
  if (m) return Number(m[1])
  try {
    const v = window.localStorage.getItem('drifthub.plan')
    if (v) return Number(v)
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_PLAN
}

const wanted = readPlanId()
export const ACTIVE_PLAN: SitePlanOption = PLANS.find((p) => p.id === wanted) ?? PLANS.find((p) => p.id === DEFAULT_PLAN)!

/** Switch plan: remembers the choice and rebuilds the model. */
export function choosePlan(id: number) {
  try {
    window.localStorage.setItem('drifthub.plan', String(id))
  } catch {
    /* storage unavailable */
  }
  const url = new URL(window.location.href)
  url.hash = `plan=${id}`
  window.location.replace(url.toString())
  window.location.reload()
}
