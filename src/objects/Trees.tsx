import * as THREE from 'three'
import { memo, useMemo } from 'react'
import { M, type MaterialKey } from '../materials/materials'
import { Cyl, Box } from '../components/primitives'

type V3 = [number, number, number]
const blob = new THREE.IcosahedronGeometry(1, 1)
const frondGeo = (() => {
  // tapered leaf blade, slightly folded
  const s = new THREE.Shape()
  s.moveTo(0, -0.05); s.quadraticCurveTo(1.2, -0.32, 2.4, 0); s.quadraticCurveTo(1.2, 0.32, 0, 0.05); s.closePath()
  const g = new THREE.ShapeGeometry(s, 6)
  g.rotateX(-Math.PI / 2)
  return g
})()

function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

/** Broadleaf shade tree (e.g. neem / mango form). */
export const Tree = memo(function Tree({ pos, h = 5.5, spread = 2.2, seed = 1 }: { pos: V3; h?: number; spread?: number; seed?: number }) {
  const blobs = useMemo(() => {
    // irregular dome of overlapping foliage clumps
    const out: { p: V3; s: number; m: MaterialKey }[] = []
    const n = 13
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + hash(seed + i) * 0.6
      const t = (i + 0.5) / n
      const r = spread * 0.85 * Math.sqrt(t) * (0.75 + hash(seed * 3 + i) * 0.35)
      const y = h * 0.62 + (1 - t) * h * 0.3 + hash(seed * 7 + i) * h * 0.08
      const s = spread * (0.3 + hash(seed * 11 + i) * 0.2)
      out.push({ p: [Math.cos(a) * r, y, Math.sin(a) * r], s, m: i % 3 === 0 ? 'foliageLight' : i % 3 === 1 ? 'foliage' : 'foliageDark' })
    }
    return out
  }, [h, spread, seed])
  return (
    <group position={pos}>
      <Cyl r={0.09} rb={0.16} h={h * 0.72} pos={[0, h * 0.36, 0]} m="bark" seg={10} />
      <Cyl r={0.04} rb={0.08} h={1.5} pos={[0.32, h * 0.62, 0.1]} rot={[0.2, 0, -0.75]} m="bark" seg={7} />
      <Cyl r={0.04} rb={0.08} h={1.4} pos={[-0.25, h * 0.66, -0.2]} rot={[-0.4, 0, 0.6]} m="bark" seg={7} />
      {blobs.map((b, i) => (
        <mesh key={i} geometry={blob} material={M[b.m]} position={b.p} scale={[b.s, b.s * 0.72, b.s]} castShadow receiveShadow />
      ))}
    </group>
  )
})

/** Coconut / royal palm with leaning segmented trunk and drooping fronds. */
export const Palm = memo(function Palm({ pos, h = 7, lean = 0.12, seed = 1 }: { pos: V3; h?: number; lean?: number; seed?: number }) {
  const segs = 7
  const dir = hash(seed) * Math.PI * 2
  const top: V3 = [Math.cos(dir) * lean * h * 0.5, h, Math.sin(dir) * lean * h * 0.5]
  return (
    <group position={pos}>
      {Array.from({ length: segs }, (_, i) => {
        const t0 = i / segs
        const t1 = (i + 1) / segs
        const x0 = Math.cos(dir) * lean * h * 0.5 * t0 * t0
        const z0 = Math.sin(dir) * lean * h * 0.5 * t0 * t0
        const x1 = Math.cos(dir) * lean * h * 0.5 * t1 * t1
        const z1 = Math.sin(dir) * lean * h * 0.5 * t1 * t1
        const len = Math.hypot(x1 - x0, h / segs, z1 - z0)
        const mid: V3 = [(x0 + x1) / 2, (t0 + t1) / 2 * h, (z0 + z1) / 2]
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x1 - x0, h / segs, z1 - z0).normalize())
        const e = new THREE.Euler().setFromQuaternion(q)
        return <Cyl key={i} r={0.16 - t1 * 0.04} rb={0.19 - t0 * 0.04} h={len + 0.02} pos={mid} rot={[e.x, e.y, e.z]} m="palmBark" seg={9} />
      })}
      <group position={top}>
        <mesh geometry={blob} material={M.palmBark} scale={[0.28, 0.35, 0.28]} />
        {Array.from({ length: 11 }, (_, i) => {
          const a = (i / 11) * Math.PI * 2 + hash(seed + i)
          const droop = -0.25 - hash(seed * 5 + i) * 0.45
          return (
            <group key={i} rotation={[0, a, 0]}>
              <group rotation={[0, 0, droop]}>
                <mesh geometry={frondGeo} material={M.palmFrond} castShadow scale={[1.15, 1, 1]} />
              </group>
            </group>
          )
        })}
      </group>
    </group>
  )
})

export function Shrub({ pos, r = 0.5, m = 'foliage' }: { pos: V3; r?: number; m?: MaterialKey }) {
  return <mesh geometry={blob} material={M[m]} position={[pos[0], pos[1] + r * 0.6, pos[2]]} scale={[r, r * 0.75, r]} castShadow receiveShadow />
}

/** Raised planter box with soil/grass top and optional shrubs. */
export function Planter({ x0, x1, z0, z1, h = 0.45, top = 'mulch', shrubs = 0, seed = 1, wall = 'concreteCharcoal' }: {
  x0: number; x1: number; z0: number; z1: number; h?: number; top?: MaterialKey; shrubs?: number; seed?: number; wall?: MaterialKey
}) {
  const w = x1 - x0, d = z1 - z0
  return (
    <group>
      <Box size={[w, h, d]} pos={[(x0 + x1) / 2, h / 2, (z0 + z1) / 2]} m={wall} />
      <Box size={[w - 0.1, 0.02, d - 0.1]} pos={[(x0 + x1) / 2, h + 0.005, (z0 + z1) / 2]} m={top} cast={false} />
      {Array.from({ length: shrubs }, (_, i) => {
        const along = w > d
        const t = (i + 0.5) / shrubs
        const px = along ? x0 + w * t : (x0 + x1) / 2 + (hash(seed + i) - 0.5) * 0.2 * w
        const pz = along ? (z0 + z1) / 2 + (hash(seed + i) - 0.5) * 0.2 * d : z0 + d * t
        const r = Math.min(Math.min(w, d) * 0.42, 0.45) * (0.8 + hash(seed * 3 + i) * 0.4)
        return <Shrub key={i} pos={[px, h, pz]} r={r} m={i % 2 ? 'foliageLight' : 'foliage'} />
      })}
    </group>
  )
}
