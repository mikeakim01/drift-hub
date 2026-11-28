import * as THREE from 'three'
import {
  tex, logoTexture, diagTexture, cadTexture, textTexture, tvTexture, simScreenTexture, leaderboardTexture, accessibleSymbolTexture, hatchTexture,
} from './textures'

/**
 * Centralised PBR material library. Every mesh in the scene references a
 * material from here, so the palette (charcoal concrete, matte black metal,
 * exposed steel, dark glass, polished concrete, timber, aluminium, lime and
 * amber accents) is defined in exactly one place.
 */

export const PALETTE = {
  matteBlack: '#151618',
  anthracite: '#383c42',
  concrete: '#8f9194',
  charcoal: '#4a4d51',
  white: '#eceeef',
  lime: '#c6ff00',
  amber: '#ffb347',
  warm: '#ffcf8a',
} as const

type Std = THREE.MeshStandardMaterial
const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p)
const phys = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p)

/** Emissive materials with day/night intensities (applied by setTimeOfDay). */
const emissives: { m: Std; day: number; night: number }[] = []
function emissive(color: string, day: number, night: number, extra: THREE.MeshStandardMaterialParameters = {}) {
  const m = std({ color: '#000000', emissive: color, emissiveIntensity: day, toneMapped: false, roughness: 0.4, ...extra })
  emissives.push({ m, day, night })
  return m
}
function screen(map: THREE.Texture, day: number, night: number) {
  const m = std({ color: '#000000', emissive: '#ffffff', emissiveMap: map, emissiveIntensity: day, roughness: 0.75, metalness: 0, toneMapped: false })
  emissives.push({ m, day, night })
  return m
}
function sign(map: THREE.Texture, day: number, night: number, transparent = false) {
  const m = std({ map, color: '#ffffff', emissive: '#ffffff', emissiveMap: map, emissiveIntensity: day, transparent, alphaTest: transparent ? 0.3 : 0, roughness: 0.5, toneMapped: false })
  emissives.push({ m, day, night })
  return m
}

function create() {
  const t = tex
  return {
    // ---- concrete & ground ----
    concreteCharcoal: std({ map: t.concrete(), color: '#5a5d62', roughness: 0.88 }),
    concreteGrey: std({ map: t.concrete(), color: '#a4a6a8', roughness: 0.9 }),
    concreteLight: std({ map: t.concrete(), color: '#d5d5d1', roughness: 0.9 }),
    polished: std({ map: t.polished(), color: '#9a9c9f', roughness: 0.22, metalness: 0.05, envMapIntensity: 1.1 }),
    polishedDark: std({ map: t.polished(), color: '#5e6064', roughness: 0.2, metalness: 0.05 }),
    epoxy: std({ map: t.polished(), color: '#5f666d', roughness: 0.12, metalness: 0.1, envMapIntensity: 1.4 }),
    asphalt: std({ map: t.asphalt(), color: '#3c3e42', roughness: 0.95 }),
    asphaltStreet: std({ map: t.asphalt(), color: '#2e3034', roughness: 0.95 }),
    paving: std({ map: t.paving(), color: '#b4b2ad', roughness: 0.85 }),
    pavingDark: std({ map: t.paving(), color: '#6d6e70', roughness: 0.85 }),
    kerb: std({ map: t.concrete(), color: '#b9bab7', roughness: 0.85 }),
    grass: std({ map: t.grass(), color: '#7fa055', roughness: 1 }),
    groundOff: std({ map: t.grass(), color: '#8f8a6c', roughness: 1 }),
    mulch: std({ color: '#3b2c22', roughness: 1 }),
    gravel: std({ map: t.asphalt(), color: '#a39b8e', roughness: 1 }),
    // ---- metals ----
    blackMetal: std({ color: PALETTE.matteBlack, metalness: 0.55, roughness: 0.48 }),
    steel: std({ color: '#8d949b', metalness: 0.85, roughness: 0.38 }),
    galv: std({ color: '#a7adb2', metalness: 0.8, roughness: 0.5 }),
    aluminium: std({ map: t.aluPanel(), color: '#c0c5ca', metalness: 0.75, roughness: 0.32 }),
    cladAnthracite: std({ map: t.aluPanel(), color: '#43474e', metalness: 0.55, roughness: 0.42 }),
    cladBlack: std({ map: t.ribbed(), color: '#2a2c30', metalness: 0.5, roughness: 0.5 }),
    roofSheet: std({ map: t.ribbed(), color: '#5b5f65', metalness: 0.6, roughness: 0.45 }),
    chrome: std({ color: '#e5e7ea', metalness: 1, roughness: 0.1 }),
    brushed: std({ color: '#b8bcc0', metalness: 0.9, roughness: 0.28 }),
    // ---- glass / mirror ----
    glassDark: phys({ color: '#22323a', metalness: 0.25, roughness: 0.04, transparent: true, opacity: 0.36, depthWrite: false, envMapIntensity: 1.6, side: THREE.DoubleSide }),
    glassClear: phys({ color: '#b7cfd8', metalness: 0.1, roughness: 0.03, transparent: true, opacity: 0.18, depthWrite: false, envMapIntensity: 1.4, side: THREE.DoubleSide }),
    mirror: std({ color: '#e3e9ee', metalness: 1, roughness: 0.04, envMapIntensity: 2.2 }),
    // ---- finishes ----
    white: std({ color: PALETTE.white, roughness: 0.55 }),
    whitePanel: std({ map: t.tiles(), color: '#eef0f1', roughness: 0.3, metalness: 0.05 }),
    plaster: std({ color: '#2f3237', roughness: 0.9 }),
    plasterLight: std({ color: '#d9d6cf', roughness: 0.9 }),
    context: std({ color: '#a9a8a3', roughness: 0.95 }),
    timber: std({ map: t.timber(), color: '#c99a6a', roughness: 0.62 }),
    timberDark: std({ map: t.timber(), color: '#7a553a', roughness: 0.6 }),
    acoustic: std({ map: t.acoustic(), color: '#3a3d42', roughness: 1 }),
    acousticLime: std({ map: t.acoustic(), color: '#7f9c1c', roughness: 1 }),
    rubberFloor: std({ map: t.rubber(), color: '#2a2b2e', roughness: 0.92 }),
    lime: std({ color: PALETTE.lime, roughness: 0.42, metalness: 0.1 }),
    amberPaint: std({ color: PALETTE.amber, roughness: 0.5 }),
    // ---- soft / furniture ----
    leatherBlack: std({ color: '#151515', roughness: 0.42, metalness: 0.05 }),
    leatherTan: std({ color: '#8b5a36', roughness: 0.5 }),
    leatherCognac: std({ color: '#6e3d22', roughness: 0.45 }),
    fabricGrey: std({ color: '#5e6167', roughness: 0.95 }),
    fabricCharcoal: std({ color: '#2f3237', roughness: 0.95 }),
    fabricOlive: std({ color: '#4b5232', roughness: 0.95 }),
    cushionCream: std({ color: '#d8cfbf', roughness: 0.95 }),
    plasticBlack: std({ color: '#0f1012', roughness: 0.5 }),
    plasticGrey: std({ color: '#55585c', roughness: 0.55 }),
    plasticWhite: std({ color: '#e7e7e4', roughness: 0.45 }),
    tankBlack: std({ color: '#1a1b1d', roughness: 0.6 }),
    tire: std({ color: '#121212', roughness: 0.88 }),
    rim: std({ color: '#b9bec4', metalness: 0.9, roughness: 0.25 }),
    rimDark: std({ color: '#2a2c30', metalness: 0.8, roughness: 0.35 }),
    carGlass: phys({ color: '#0e1418', metalness: 0.6, roughness: 0.05, envMapIntensity: 1.8, clearcoat: 1 }),
    foam: std({ color: '#dfe6ea', roughness: 1 }),
    water: phys({ color: '#7fb6d1', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }),
    drainGrate: std({ color: '#2a2c2f', metalness: 0.7, roughness: 0.5 }),
    // ---- vegetation ----
    foliage: std({ color: '#3f5f2a', roughness: 0.9 }),
    foliageLight: std({ color: '#5a7a34', roughness: 0.9 }),
    foliageDark: std({ color: '#2c4422', roughness: 0.9 }),
    palmFrond: std({ color: '#4d7d2e', roughness: 0.8, side: THREE.DoubleSide }),
    bark: std({ color: '#5b4835', roughness: 0.95 }),
    palmBark: std({ color: '#8a7559', roughness: 0.95 }),
    // ---- markings ----
    paintWhite: std({ color: '#f1f1ee', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }),
    paintYellow: std({ color: '#f0c419', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }),
    paintBlue: std({ color: '#1f5fbf', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -1 }),
    paintLime: std({ color: '#b5e61d', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }),
    paintRed: std({ color: '#b3261e', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -1 }),
    accessibleSymbol: std({ map: accessibleSymbolTexture(), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3 }),
    hatchWhite: std({ map: hatchTexture('#f1f1ee'), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3 }),
    hatchYellow: std({ map: hatchTexture('#f0c419'), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3 }),
    // ---- light emitters (day, night) ----
    ledLime: emissive(PALETTE.lime, 1.2, 3.2),
    ledWhite: emissive('#eef6ff', 1.4, 3.0),
    ledWarm: emissive(PALETTE.warm, 1.1, 3.4),
    bulbWarm: emissive('#ffc77a', 0.9, 4.0),
    headlight: emissive('#ffffff', 0.25, 0.6),
    taillight: emissive('#ff1a1a', 0.35, 1.2),
    fire: emissive('#ff6a1a', 1.6, 3.0),
    // ---- signage & screens ----
    signLogo: sign(logoTexture('dark'), 0.35, 1.8),
    signLogoWash: sign(logoTexture('dark', 'WASH  ·  DETAIL'), 0.35, 1.8),
    signLogoTag: sign(logoTexture('dark', 'WASH. RACE. GROOM. CHILL. GRILL.'), 0.35, 1.8),
    signSim: sign(textTexture('sim', { w: 1024, h: 200, bg: '#0b0c0e', lines: [{ text: 'SIM  LOUNGE', color: '#c6ff00', size: 120, spacing: 12 }] }), 0.4, 2.0),
    signBarber: sign(textTexture('barber', { w: 1024, h: 220, bg: '#0b0c0e', lines: [{ text: 'GROOM ROOM', color: '#ffffff', size: 110, spacing: 10 }, { text: 'BARBERSHOP', color: '#ffb347', size: 56, spacing: 22, weight: '700' }] }), 0.4, 1.8),
    signGrill: sign(textTexture('grill', { w: 1024, h: 220, lines: [{ text: 'CHILL & GRILL', color: '#ffb347', size: 128, spacing: 8 }] }, ), 0.5, 2.2, true),
    signWall: sign(textTexture('fwall', { w: 1024, h: 300, bg: '#0b0c0e', lines: [{ text: 'DRIFT / HUB', color: '#ffffff', size: 120, spacing: 10 }, { text: 'CHILL · GRILL · REPEAT', color: '#c6ff00', size: 58, spacing: 14, weight: '700' }] }), 0.4, 2.0),
    signWC: sign(textTexture('wc', { w: 1024, h: 200, bg: '#0b0c0e', lines: [{ text: 'WASHROOMS', color: '#c6ff00', size: 110, spacing: 12 }] }), 0.4, 2.0),
    signLadies: sign(textTexture('wcl', { w: 512, h: 160, bg: '#0b0c0e', lines: [{ text: 'LADIES', color: '#ffffff', size: 84, spacing: 6 }] }), 0.4, 1.6),
    signGents: sign(textTexture('wcg', { w: 512, h: 160, bg: '#0b0c0e', lines: [{ text: 'GENTS', color: '#ffffff', size: 84, spacing: 6 }] }), 0.4, 1.6),
    signBaby: sign(textTexture('wcb', { w: 512, h: 160, bg: '#0b0c0e', lines: [{ text: 'BABY CHANGE', color: '#ffffff', size: 62, spacing: 4 }] }), 0.4, 1.6),
    signStaff: sign(textTexture('wcs', { w: 512, h: 160, bg: '#0b0c0e', lines: [{ text: 'WC · SHOWER', color: '#ffffff', size: 62, spacing: 4 }] }), 0.4, 1.6),
    signIn: sign(textTexture('in', { w: 256, h: 128, bg: '#0b0c0e', lines: [{ text: 'IN', color: '#c6ff00', size: 90 }] }), 0.4, 1.8),
    signOut: sign(textTexture('out', { w: 256, h: 128, bg: '#0b0c0e', lines: [{ text: 'OUT', color: '#ffffff', size: 90 }] }), 0.4, 1.8),
    signDrive: sign(textTexture('drive', { w: 512, h: 256, bg: '#0b0c0e', lines: [{ text: 'WASH ENTRY', color: '#c6ff00', size: 70 }, { text: '→  5 KM/H', color: '#ffffff', size: 54, weight: '700' }] }), 0.4, 1.6),
    paintIn: std({ map: textTexture('pin', { w: 256, h: 128, lines: [{ text: 'IN', color: '#f1f1ee', size: 110 }] }), transparent: true, polygonOffset: true, polygonOffsetFactor: -3, roughness: 0.7 }),
    paintOut: std({ map: textTexture('pout', { w: 256, h: 128, lines: [{ text: 'OUT', color: '#f1f1ee', size: 110 }] }), transparent: true, polygonOffset: true, polygonOffsetFactor: -3, roughness: 0.7 }),
    paintStop: std({ map: textTexture('pstop', { w: 512, h: 128, lines: [{ text: 'STOP', color: '#f1f1ee', size: 110 }] }), transparent: true, polygonOffset: true, polygonOffsetFactor: -3, roughness: 0.7 }),
    tv: screen(tvTexture(), 1.0, 1.6),
    simL: screen(simScreenTexture('l'), 1.0, 1.4),
    simC: screen(simScreenTexture('c'), 1.0, 1.4),
    simR: screen(simScreenTexture('r'), 1.0, 1.4),
    simL2: screen(simScreenTexture('l', 1), 1.0, 1.4),
    simC2: screen(simScreenTexture('c', 1), 1.0, 1.4),
    simR2: screen(simScreenTexture('r', 1), 1.0, 1.4),
    leaderboard: screen(leaderboardTexture(), 1.0, 1.5),
    screenOff: std({ color: '#050607', roughness: 0.15, metalness: 0.3 }),
    // ---- garage & lab ----
    toolRed: std({ color: '#b3201b', roughness: 0.45, metalness: 0.3 }),
    liftBlue: std({ color: '#1f4fa8', roughness: 0.45, metalness: 0.3 }),
    yellowSafety: std({ color: '#f0c419', roughness: 0.55 }),
    engineAlu: std({ color: '#9aa0a6', metalness: 0.8, roughness: 0.4 }),
    printPart: std({ color: '#c6ff00', roughness: 0.55 }),
    printPartBlack: std({ color: '#1b1c1f', roughness: 0.6 }),
    resinLid: phys({ color: '#ff7a1a', roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }),
    diag: screen(diagTexture(), 1.0, 1.4),
    cad: screen(cadTexture(), 1.0, 1.4),
    signGarage: sign(textTexture('garage', { w: 1024, h: 200, bg: '#0b0c0e', lines: [{ text: 'DRIFT HUB GARAGE', color: '#ffffff', size: 92, spacing: 8 }, { text: 'TYRES · ENGINE · CUSTOM', color: '#ff8a1a', size: 46, weight: '700', spacing: 14 }] }), 0.4, 1.8),
    signLab: sign(textTexture('lab', { w: 1024, h: 180, bg: '#0b0c0e', lines: [{ text: '3D PRINT LAB', color: '#c6ff00', size: 108, spacing: 12 }] }), 0.4, 1.8),
    signReception: sign(textTexture('rec', { w: 1024, h: 160, bg: '#0b0c0e', lines: [{ text: 'GARAGE RECEPTION', color: '#ffffff', size: 84, spacing: 10 }] }), 0.4, 1.6),
    signDropoff: std({ map: textTexture('dropoff', { w: 1024, h: 200, lines: [{ text: 'GARAGE DROP-OFF', color: '#f0c419', size: 120 }] }), transparent: true, polygonOffset: true, polygonOffsetFactor: -3, roughness: 0.7 }),
    // ---- people ----
    hiVisLime: std({ color: '#c6ff00', roughness: 0.6, emissive: '#2a3600', emissiveIntensity: 0.3 }),
    hiVisOrange: std({ color: '#ff6a1a', roughness: 0.6, emissive: '#3a1400', emissiveIntensity: 0.3 }),
    reflective: std({ color: '#e8e8e8', metalness: 0.6, roughness: 0.2 }),
  }
}

export type MaterialKey = keyof ReturnType<typeof create>
export const M = create()

const carPaints = new Map<string, THREE.MeshPhysicalMaterial>()
/** Clear-coated automotive paint, cached per colour. */
export function carPaint(color: string, metallic = true) {
  const key = color + metallic
  let m = carPaints.get(key)
  if (!m) {
    m = phys({ color, metalness: metallic ? 0.55 : 0.1, roughness: metallic ? 0.32 : 0.4, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3 })
    carPaints.set(key, m)
  }
  return m
}

export function setTimeOfDay(night: boolean) {
  for (const e of emissives) e.m.emissiveIntensity = night ? e.night : e.day
}
