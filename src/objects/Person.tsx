import * as THREE from 'three'
import { memo, useLayoutEffect, useRef } from 'react'
import { M } from '../materials/materials'

/**
 * Procedural articulated person (≈1.75 m). Faces +Z; origin on the floor
 * beneath the hips. Joints are real groups so poses — and the walk cycle —
 * are just rotations.
 */

export type Pose = 'stand' | 'walk' | 'sit' | 'drive' | 'lance' | 'work' | 'wave' | 'flag' | 'cheer' | 'phone' | 'tray'

export interface Outfit {
  skin: string
  top: string
  bottom: string
  shoes?: string
  hair?: string
  vest?: 'lime' | 'orange'
  apron?: string
  cap?: string
}

export interface Joints {
  legL: THREE.Group; legR: THREE.Group; kneeL: THREE.Group; kneeR: THREE.Group
  armL: THREE.Group; armR: THREE.Group; elbowL: THREE.Group; elbowR: THREE.Group
  root: THREE.Group
}

const geo = new Map<string, THREE.BufferGeometry>()
function cap(r: number, len: number) {
  const k = `${r}:${len}`
  let g = geo.get(k)
  if (!g) geo.set(k, (g = new THREE.CapsuleGeometry(r, len, 2, 7)))
  return g
}
const head = new THREE.SphereGeometry(0.105, 12, 8)
const hand = new THREE.SphereGeometry(0.045, 8, 6)
const shoe = new THREE.BoxGeometry(0.1, 0.07, 0.24)
const brim = new THREE.CylinderGeometry(0.12, 0.12, 0.015, 14)
const crown = new THREE.SphereGeometry(0.112, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)
const flag = new THREE.BoxGeometry(0.01, 0.35, 0.5)

const mats = new Map<string, THREE.MeshStandardMaterial>()
export function cloth(color: string, rough = 0.85) {
  let m = mats.get(color)
  if (!m) mats.set(color, (m = new THREE.MeshStandardMaterial({ color, roughness: rough })))
  return m
}

interface PoseAngles { lean: number; thigh: [number, number]; knee: [number, number]; arm: [number, number]; elbow: [number, number]; armOut?: number }
const POSES: Record<Exclude<Pose, 'walk'>, PoseAngles> = {
  stand: { lean: 0, thigh: [0, 0], knee: [0, 0], arm: [0.05, -0.05], elbow: [0.15, 0.15] },
  sit: { lean: -0.05, thigh: [1.5, 1.5], knee: [1.45, 1.45], arm: [0.45, 0.4], elbow: [0.9, 0.95] },
  drive: { lean: -0.42, thigh: [1.25, 1.3], knee: [0.55, 0.65], arm: [1.25, 1.25], elbow: [0.45, 0.45] },
  lance: { lean: 0.12, thigh: [0.25, -0.15], knee: [0.15, 0.25], arm: [1.0, 0.7], elbow: [0.35, 0.7] },
  work: { lean: 0.15, thigh: [0.1, -0.05], knee: [0.1, 0.1], arm: [0.85, 0.9], elbow: [0.8, 0.85] },
  wave: { lean: 0, thigh: [0, 0], knee: [0, 0], arm: [0.05, 2.7], elbow: [0.15, 0.4], armOut: 0.25 },
  flag: { lean: 0, thigh: [0.08, -0.08], knee: [0, 0], arm: [0.1, 2.9], elbow: [0.15, 0.1] },
  cheer: { lean: -0.05, thigh: [0, 0], knee: [0, 0], arm: [2.8, 2.8], elbow: [0.3, 0.3], armOut: 0.35 },
  phone: { lean: 0.05, thigh: [0, 0], knee: [0, 0], arm: [0.05, 0.5], elbow: [0.15, 2.0] },
  tray: { lean: 0, thigh: [0, 0], knee: [0, 0], arm: [0.1, 0.6], elbow: [0.2, 1.3] },
}

export const Person = memo(function Person({
  pos, rotY = 0, pose = 'stand', outfit, seat = 0.46, height = 1.75, cast = true, onJoints,
}: {
  pos: [number, number, number]; rotY?: number; pose?: Pose; outfit: Outfit; seat?: number; height?: number; cast?: boolean
  onJoints?: (j: Joints) => void
}) {
  const s = height / 1.75
  const seated = pose === 'sit' || pose === 'drive'
  const hipY = seated ? seat + 0.06 : 0.92
  const a = POSES[pose === 'walk' ? 'stand' : pose]
  const skin = cloth(outfit.skin, 0.6)
  const top = cloth(outfit.top)
  const bottom = cloth(outfit.bottom)
  const shoes = cloth(outfit.shoes ?? '#151515', 0.6)
  const hair = cloth(outfit.hair ?? '#141110', 0.9)
  const vest = outfit.vest === 'lime' ? M.hiVisLime : outfit.vest === 'orange' ? M.hiVisOrange : null
  const r = {
    root: useRef<THREE.Group>(null), legL: useRef<THREE.Group>(null), legR: useRef<THREE.Group>(null),
    kneeL: useRef<THREE.Group>(null), kneeR: useRef<THREE.Group>(null), armL: useRef<THREE.Group>(null),
    armR: useRef<THREE.Group>(null), elbowL: useRef<THREE.Group>(null), elbowR: useRef<THREE.Group>(null),
  }
  useLayoutEffect(() => {
    if (!onJoints) return
    onJoints(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.current])) as unknown as Joints)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onJoints])

  const Leg = ({ side }: { side: 0 | 1 }) => (
    <group ref={side ? r.legR : r.legL} position={[side ? 0.095 : -0.095, 0, 0]} rotation={[-a.thigh[side], 0, 0]}>
      <mesh geometry={cap(0.075, 0.3)} material={bottom} position={[0, -0.22, 0]} castShadow={cast} />
      <group ref={side ? r.kneeR : r.kneeL} position={[0, -0.45, 0]} rotation={[a.knee[side], 0, 0]}>
        <mesh geometry={cap(0.06, 0.32)} material={bottom} position={[0, -0.2, 0]} castShadow={cast} />
        <mesh geometry={shoe} material={shoes} position={[0, -0.43, 0.05]} castShadow={cast} />
      </group>
    </group>
  )
  const Arm = ({ side }: { side: 0 | 1 }) => (
    <group ref={side ? r.armR : r.armL} position={[side ? 0.215 : -0.215, 0.47, 0]} rotation={[-a.arm[side], 0, (side ? 1 : -1) * (0.07 + (side ? a.armOut ?? 0 : 0))]}>
      <mesh geometry={cap(0.05, 0.2)} material={top} position={[0, -0.14, 0]} castShadow={cast} />
      <group ref={side ? r.elbowR : r.elbowL} position={[0, -0.29, 0]} rotation={[-a.elbow[side], 0, 0]}>
        <mesh geometry={cap(0.042, 0.2)} material={outfit.vest || outfit.apron ? skin : top} position={[0, -0.13, 0]} castShadow={cast} />
        <mesh geometry={hand} material={skin} position={[0, -0.28, 0]} />
        {pose === 'flag' && side === 1 && <mesh geometry={flag} material={M.paintYellow} position={[0, -0.45, 0.25]} />}
        {pose === 'lance' && side === 1 && <mesh geometry={cap(0.015, 0.8)} material={M.plasticBlack} position={[0, -0.3, 0.35]} rotation={[1.3, 0, 0]} />}
        {pose === 'tray' && side === 1 && <mesh geometry={brim} material={M.brushed} position={[0, -0.3, 0.05]} scale={[1.4, 1, 1.4]} />}
      </group>
    </group>
  )

  return (
    <group ref={r.root} position={pos} rotation={[0, rotY, 0]} scale={s}>
      <group position={[0, hipY, 0]}>
        <Leg side={0} />
        <Leg side={1} />
        <group rotation={[a.lean, 0, 0]}>
          <mesh geometry={cap(0.13, 0.12)} material={bottom} position={[0, 0.04, 0]} scale={[1.25, 1, 0.85]} castShadow={cast} />
          <mesh geometry={cap(0.155, 0.26)} material={top} position={[0, 0.3, 0]} scale={[1.18, 1, 0.72]} castShadow={cast} />
          {vest && (
            <>
              <mesh geometry={cap(0.16, 0.22)} material={vest} position={[0, 0.31, 0]} scale={[1.2, 0.95, 0.76]} />
              <mesh geometry={shoe} material={M.reflective} position={[0, 0.24, 0.115]} scale={[3.3, 0.5, 0.06]} />
            </>
          )}
          {outfit.apron && <mesh geometry={shoe} material={cloth(outfit.apron)} position={[0, 0.12, 0.12]} scale={[3.2, 7.5, 0.12]} />}
          <Arm side={0} />
          <Arm side={1} />
          <group position={[0, 0.56, 0]}>
            <mesh geometry={cap(0.045, 0.05)} material={skin} position={[0, 0.03, 0]} />
            <mesh geometry={head} material={skin} position={[0, 0.16, 0.01]} castShadow={cast} />
            {outfit.cap ? (
              <>
                <mesh geometry={crown} material={cloth(outfit.cap)} position={[0, 0.19, 0]} />
                <mesh geometry={brim} material={cloth(outfit.cap)} position={[0, 0.19, 0.08]} scale={[0.9, 1, 1.1]} />
              </>
            ) : (
              <mesh geometry={crown} material={hair} position={[0, 0.175, -0.008]} scale={[1, 0.75, 1]} />
            )}
          </group>
        </group>
      </group>
    </group>
  )
})

/* ------------------------------------------------------------------ */
/* Wardrobe                                                             */
/* ------------------------------------------------------------------ */

const SKIN = ['#3b2519', '#4a2e1f', '#5c3a26', '#6b452d', '#7d5236', '#8e623f', '#a8774f', '#c59772']
const TOPS = ['#f1f1ee', '#1b1c1f', '#2f4f7a', '#8c1c1c', '#c6ff00', '#d98e2b', '#4b5d3a', '#6a4c93', '#e5d3b3', '#1f6f6b', '#b23a48', '#d8d8d8']
const BOTTOMS = ['#1f2a44', '#2b2b2e', '#5a5048', '#3a4a5e', '#16171a', '#7a6a55', '#2e3b2c']

function pick<T>(arr: T[], i: number) {
  return arr[((i % arr.length) + arr.length) % arr.length]
}
/** Deterministic customer outfit from a seed. */
export function guest(seed: number): Outfit {
  return { skin: pick(SKIN, seed * 7 + 3), top: pick(TOPS, seed * 5 + 1), bottom: pick(BOTTOMS, seed * 3), hair: seed % 4 === 0 ? '#2a1d14' : '#0f0c0a' }
}

export const UNIFORM = {
  /** car-wash crew: black kit + lime hi-vis */
  wash: (seed: number): Outfit => ({ skin: pick(SKIN, seed), top: '#151618', bottom: '#151618', vest: 'lime', cap: '#151618', shoes: '#c6ff00' }),
  barber: (seed: number): Outfit => ({ skin: pick(SKIN, seed + 2), top: '#e9e5dc', bottom: '#1b1c1f', apron: '#151515' }),
  bar: (seed: number): Outfit => ({ skin: pick(SKIN, seed + 4), top: '#151618', bottom: '#151618', apron: '#6e3d22' }),
  chef: (seed: number): Outfit => ({ skin: pick(SKIN, seed + 1), top: '#f4f4f2', bottom: '#2b2b2e', apron: '#151515', cap: '#151515' }),
  crew: (seed: number): Outfit => ({ skin: pick(SKIN, seed + 5), top: '#c6ff00', bottom: '#151618', cap: '#151618' }),
  staff: (seed: number): Outfit => ({ skin: pick(SKIN, seed + 6), top: '#151618', bottom: '#2b2b2e', hair: '#0f0c0a' }),
  mech: (seed: number): Outfit => ({ skin: pick(SKIN, seed + 2), top: '#3a3e44', bottom: '#3a3e44', cap: '#151618', shoes: '#c6ff00' }),
  security: (seed: number): Outfit => ({ skin: pick(SKIN, seed), top: '#22303f', bottom: '#151618', cap: '#151618' }),
}
