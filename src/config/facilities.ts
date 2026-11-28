import { LAYOUT, rw, rd, rcx, rcz, area, type Rect } from './layout'
import { STANDARDS as S, GARAGE } from './site'
import type { ViewId } from './views'

export type FacilityId = 'carwash' | 'garage' | 'lab' | 'sim' | 'barber' | 'bar' | 'parking' | 'service' | 'wc'

export interface Facility {
  id: FacilityId
  name: string
  tag: string
  accent: string
  description: string
  features: string[]
  specs: [string, string][]
  /** hotspot anchor (world) */
  anchor: [number, number, number]
  rect: Rect
  interiorView?: ViewId
  exteriorView: ViewId
}

const L = LAYOUT
const m = (n: number) => `${n.toFixed(1)} m`
const m2 = (r: Rect) => `${Math.round(area(r))} m²`

export const FACILITIES: Record<FacilityId, Facility> = {
  carwash: {
    id: 'carwash',
    name: 'DRIFT HUB Wash',
    tag: 'WASH',
    accent: '#c6ff00',
    description:
      'Two-bay drive-through car wash in a steel-framed industrial shed. Vehicles enter from the inbound lane, are washed, and exit straight onto the outbound lane — no reversing, no conflict with pedestrians.',
    features: [
      'Two drive-through bays with roller shutters at both ends',
      'High-pressure wash units and overhead swing booms in each bay',
      'Snow-foam cannon stations and chemical dosing',
      'Epoxy-sealed, falls-to-drain floor with full-length trench drains',
      'Water-resistant aluminium-composite wall lining to 2.4 m',
      'Clerestory and partition glazing for visibility into the bays',
      'Vacuum station at the adjacent parking bays (E2, E3)',
      'Plant room, water tanks and silt interceptor in the service yard',
    ],
    specs: [
      ['Footprint', `${m(rw(L.carWash))} × ${m(rd(L.carWash))} (${m2(L.carWash)})`],
      ['Bay clear width', m(S.washBayClearWidth)],
      ['Clear height / eave', `${m(S.washClearHeight)} / ${m(S.washEaveHeight)}`],
      ['Door opening', '3.6 m wide × 4.2 m high'],
    ],
    anchor: [rcx(L.carWash), S.washEaveHeight + 2.2, rcz(L.carWash)],
    rect: L.carWash,
    interiorView: 'interior-carwash',
    exteriorView: 'ext-carwash',
  },
  garage: (() => {
    const G = L.garage
    const w = G?.workshop ?? L.carWash
    return {
      id: 'garage' as const,
      name: 'DRIFT HUB Garage',
      tag: 'TUNE',
      accent: '#ff8a1a',
      description:
        'Compact three-bay service workshop behind the car wash: tyres, engine servicing and diagnostics, and a customization bay for wraps, body kits and fitting 3D-printed parts. Cars arrive from the rear lane onto a dedicated apron, so they never queue in the wash or parking lanes.',
      features: [
        'Tyre bay — tyre changer, wheel balancer, tyre racks, nitrogen inflation',
        'Engine bay — 4 t two-post lift, engine hoist and stand, OBD diagnostics trolley',
        'Customization bay — vinyl wrap & PPF, body kits, wheels, lighting, fitting of printed parts',
        'Parts & tyre store with compressor room and waste-oil containment',
        '4 m apron off the rear lane for drop-off and road-test returns',
        'Steel-portal workshop, 5.2 m eave, roller shutters to every bay',
        'Customers walk from the apron along a protected path to reception (no lane crossing)',
      ],
      specs: [
        ['Workshop', G ? `${m(rw(G.workshop))} × ${m(rd(G.workshop))} (${m2(G.workshop)})` : '—'],
        ['Vehicle bays', G ? G.bays.filter((b) => b.id !== 'store').map((b) => `${b.label.toLowerCase()} ${(b.x1 - b.x0).toFixed(1)} m`).join(' · ') : '—'],
        ['Eave / door', `${m(GARAGE.eave)} / 3.6 × 4.0 m`],
        ['Apron', G ? `${m(rw(G.apron))} × ${m(rd(G.apron))}` : '—'],
      ] as [string, string][],
      anchor: [rcx(w), GARAGE.eave + 2.2, rcz(w)] as [number, number, number],
      rect: w,
      interiorView: 'interior-garage' as ViewId,
      exteriorView: 'ext-garage' as ViewId,
    }
  })(),
  lab: (() => {
    const G = L.garage
    const r = G?.lab ?? L.sim
    return {
      id: 'lab' as const,
      name: '3D Print Lab & Garage Reception',
      tag: 'PRINT',
      accent: '#c6ff00',
      description:
        'Glazed fabrication lab where custom parts are scanned, designed and printed — vents, mirror caps, splitters, gauge pods, badges — then fitted in the customization bay. Doubles as the garage reception and customer lounge, so owners can watch their parts being made.',
      features: [
        '2 large-format FDM printers (1 m build volume) for body parts',
        '4 desktop FDM + 2 resin printers for interior trim and badges',
        '3D scanner turntable and handheld scanner for fitment',
        'CAD workstation with design consultation screen',
        'Display wall of printed parts and finished samples',
        'Reception desk, customer lounge, coffee bar and merch',
        'Separate filtered ventilation for printers (fumes kept from lounge)',
      ],
      specs: [
        ['Lab', G ? `${m(rw(G.lab))} × ${m(rd(G.lab))} (${m2(G.lab)})` : '—'],
        ['Reception', G ? `${m(rw(G.reception))} × ${m(rd(G.reception))}` : '—'],
        ['Ceiling height', '3.4 m'],
        ['Access', 'walkway from the pedestrian spine'],
      ] as [string, string][],
      anchor: [rcx(r), 6.0, (r.z0 + (G?.reception.z1 ?? r.z1)) / 2] as [number, number, number],
      rect: r,
      interiorView: 'interior-lab' as ViewId,
      exteriorView: 'ext-garage' as ViewId,
    }
  })(),
  sim: {
    id: 'sim',
    name: 'Sim Lounge',
    tag: 'RACE',
    accent: '#c6ff00',
    description:
      'Enclosed, acoustically treated racing and drifting simulator lounge with three professional direct-drive rigs, spectator seating and a live leaderboard wall.',
    features: [
      'Exactly three professional simulator rigs on aluminium-profile chassis',
      'Bucket racing seats, direct-drive wheels, load-cell pedal sets',
      'Triple 32" monitor arrays on independent stands',
      'Dedicated gaming PC per rig, sequential shifter and handbrake',
      'Acoustic wall panels and rubber floor for sound control',
      'Lime-green LED ambient lighting and leaderboard display',
      'Raised spectator lounge with sofas behind the rigs',
      'Reception / booking desk at the entrance off the pedestrian spine',
    ],
    specs: [
      ['Footprint', `${m(rw(L.sim))} × ${m(rd(L.sim))} (${m2(L.sim)})`],
      ['Ceiling height', m(S.simHeight - 0.6)],
      ['Rigs', '3 × (1.0 × 1.7 m chassis, 2.6 m centres)'],
      ['Capacity', '3 drivers + 8 spectators'],
    ],
    anchor: [rcx(L.sim), S.simHeight + 2.2, rcz(L.sim)],
    rect: L.sim,
    interiorView: 'interior-sim',
    exteriorView: 'ext-sim',
  },
  barber: {
    id: 'barber',
    name: 'Groom Room Barbershop',
    tag: 'GROOM',
    accent: '#ffb347',
    description:
      'Premium three-chair barbershop with full-height glass frontage onto the pedestrian spine and its own independent entrance, so it can trade separately from the rest of the hub.',
    features: [
      'Three barber stations with hydraulic reclining chairs',
      'Large back-lit mirrors and tool counters per station',
      'Backwash / shampoo unit',
      'Waiting lounge with sofa and coffee table',
      'Reception and retail product display',
      'Warm pendant and mirror lighting',
      'Independent entrance directly off the pedestrian crossing',
    ],
    specs: [
      ['Footprint', `${m(rw(L.barber))} × ${m(rd(L.barber))} (${m2(L.barber)})`],
      ['Ceiling height', m(S.barberHeight - 0.6)],
      ['Stations', '3 @ 2.1 m centres'],
      ['Entrance door', '1.0 m clear (accessible)'],
    ],
    anchor: [rcx(L.barber), S.barberHeight + 2.2, rcz(L.barber)],
    rect: L.barber,
    interiorView: 'interior-barber',
    exteriorView: 'ext-barber',
  },
  bar: {
    id: 'bar',
    name: 'Chill & Grill',
    tag: 'CHILL · GRILL',
    accent: '#ffb347',
    description:
      'Open-air social lounge under a steel-and-timber pergola: industrial bar counter, live grill, lounge sofas, a big motorsport screen and a DJ corner — fully separated from vehicle lanes by a planted buffer and bollards.',
    features: [
      'Industrial-modern bar counter with 6 stools',
      'Charcoal grill and prep line behind a counter screen (no guest access)',
      'Dining tables (16 seats) and lounge sofas',
      'Large outdoor LED screen showing motorsport',
      'DJ / music corner',
      'Steel pergola with timber slats and festoon lighting',
      'Planters and trees; crash-rated bollards along the vehicle edge',
      ...(L.washrooms.some((w) => w.id === 'wc-court') ? ['3.6 m feature wall to the washrooms: timber fins, living green wall, backlit DRIFT HUB sign, warm uplights'] : []),
    ],
    specs: [
      ['Area', `${m(rw(L.bar))} × ${m(rd(L.bar))} (${m2(L.bar)})`],
      ['Pergola clear height', '3.2 m'],
      ['Seats', '≈ 30 (tables, stools, sofas)'],
      ['Separation from lanes', `${m(S.vehicleBuffer)} buffer + ${m(S.pedestrianSpine)} spine`],
    ],
    anchor: [rcx(L.bar), 5.2, rcz(L.bar)],
    rect: L.bar,
    interiorView: 'interior-bar',
    exteriorView: 'ext-bar',
  },
  parking: {
    id: 'parking',
    name: 'Parking & Circulation',
    tag: 'PARK',
    accent: '#ffffff',
    description: `Exactly ${L.bays.length} marked bays (cap ${L.parkingCap}) on a one-way clockwise loop. Entry and exit are separate left turns from the street, and the rear lane doubles as a car-wash bypass and service route.`,
    features: [
      `${L.bays.length} bays (2.5 × 5.0 m) incl. 1 accessible bay with 1.2 m transfer zone`,
      '6.0 m one-way lanes allow single-movement 90° parking',
      'Separate IN and OUT gates — both left turns (left-hand traffic)',
      'Rear lane: wash bypass, emergency and service access, kept clear',
      'Central median walkway leads to a raised zebra crossing',
      'Vacuum pedestals serve bays E2 and E3',
    ],
    specs: [
      ['Bays', `${L.bays.length} / ${L.parkingCap} max`],
      ['Lane widths', `${m(S.oneWayLane)} / ${m(S.rearLane)} rear`],
      ['Bay size', `${m(S.bayWidth)} × ${m(S.bayDepth)}`],
      ['Gate widths', `${m(S.oneWayLane)} IN / ${m(S.oneWayLane)} OUT`],
    ],
    anchor: [(L.westRow.x0 + L.eastRow.x1) / 2, 3.2, rcz(L.westRow) + 2],
    rect: { x0: L.westLane.x0, x1: L.centerLane.x1, z0: L.westRow.z0, z1: L.inner.z1 },
    exteriorView: 'ext-parking',
  },
  service: {
    id: 'service',
    name: 'Service & Utility Yard',
    tag: 'SERVICE',
    accent: '#9aa3ad',
    description:
      'Screened back-of-house yard off the rear service lane: car-wash plant room, water storage, LPG cage for the grill, refuse and generator.',
    features: [
      'Car-wash plant room (pumps, water recycling, controls)',
      '2 × 5,000 L water tanks',
      'Ventilated LPG cylinder cage',
      'Refuse and recycling bins',
      'Standby generator',
      'Delivery stop from the rear lane (off-peak)',
    ],
    specs: [
      ['Area', `${m(rw(L.serviceYard))} × ${m(rd(L.serviceYard))} (${m2(L.serviceYard)})`],
      ['Screen wall', '2.4 m'],
    ],
    anchor: [rcx(L.serviceYard), 4.4, rcz(L.serviceYard)],
    rect: L.serviceYard,
    exteriorView: 'ext-service',
  },
  wc: (() => {
    const W = L.washrooms
    const r = W[0]?.rect ?? L.serviceYard
    const rooms = W.reduce((a, w) => a + w.rooms.length, 0)
    return {
      id: 'wc' as const,
      name: 'Washrooms',
      tag: 'WC',
      accent: '#7fd6ff',
      description: `${W.length} washroom blocks spread across the site, so no customer is more than a short walk from a toilet: ${W.map((w) => w.name.toLowerCase()).join(', ')}.`,
      features: [
        ...W.map((w) => `${w.name}: ${w.rooms.map((k) => k.toLowerCase().replace('baby', 'baby change').replace('staff', 'staff WC + shower')).join(', ')}`),
        'Accessible WC with grab rails in every block',
        'Ladies and gents rooms with cubicles, basins and mirrors',
        'Lime-lit entrances and canopies, visible at night',
      ],
      specs: [
        ['Blocks', `${W.length}`],
        ['Rooms', `${rooms}`],
        ['Total area', `${Math.round(W.reduce((a, w) => a + area(w.rect), 0))} m²`],
      ] as [string, string][],
      anchor: [rcx(r), 5.0, rcz(r)] as [number, number, number],
      rect: r,
      exteriorView: 'ext-wc' as ViewId,
    }
  })(),
}

export const FACILITY_LIST = Object.values(FACILITIES).filter((f) => ((f.id !== 'garage' && f.id !== 'lab') || L.garage) && (f.id !== 'wc' || L.washrooms.length > 0))
