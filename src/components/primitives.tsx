import * as THREE from 'three'
import { memo, type ReactNode } from 'react'
import { M, type MaterialKey } from '../materials/materials'
import { useStore, type LayerKey } from '../state/store'
import { Static } from './Static'

/* ------------------------------------------------------------------ */
/* Cached geometry with world-space (metre) UVs                         */
/* ------------------------------------------------------------------ */

const geoCache = new Map<string, THREE.BufferGeometry>()
const q = (n: number) => Math.round(n * 1000) / 1000

/** Box geometry whose UVs are in metres so tiled textures keep true scale. */
export function boxGeo(w: number, h: number, d: number) {
  const key = `b:${q(w)}:${q(h)}:${q(d)}`
  let g = geoCache.get(key)
  if (!g) {
    const b = new THREE.BoxGeometry(w, h, d)
    const uv = b.attributes.uv as THREE.BufferAttribute
    // face order: +x, -x, +y, -y, +z, -z (4 verts each)
    const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
      const i = f * 4 + v
      uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1])
    }
    uv.needsUpdate = true
    g = b
    geoCache.set(key, g)
  }
  return g
}

export function planeGeo(w: number, d: number) {
  const key = `p:${q(w)}:${q(d)}`
  let g = geoCache.get(key)
  if (!g) {
    const p = new THREE.PlaneGeometry(w, d)
    p.rotateX(-Math.PI / 2)
    const uv = p.attributes.uv as THREE.BufferAttribute
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * d)
    g = p
    geoCache.set(key, g)
  }
  return g
}

/** Vertical plane (in XY) with metre UVs — for fences / mesh panels. */
export function vPlaneGeo(w: number, h: number) {
  const key = `v:${q(w)}:${q(h)}`
  let g = geoCache.get(key)
  if (!g) {
    const p = new THREE.PlaneGeometry(w, h)
    const uv = p.attributes.uv as THREE.BufferAttribute
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h)
    g = p
    geoCache.set(key, g)
  }
  return g
}

export function cylGeo(rt: number, rb: number, h: number, seg = 20) {
  const key = `c:${q(rt)}:${q(rb)}:${q(h)}:${seg}`
  let g = geoCache.get(key)
  if (!g) {
    g = new THREE.CylinderGeometry(rt, rb, h, seg)
    geoCache.set(key, g)
  }
  return g
}

export function sphereGeo(r: number, seg = 16) {
  const key = `s:${q(r)}:${seg}`
  let g = geoCache.get(key)
  if (!g) {
    g = new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2))
    geoCache.set(key, g)
  }
  return g
}

/* ------------------------------------------------------------------ */
/* Primitive components                                                 */
/* ------------------------------------------------------------------ */

type V3 = [number, number, number]
type Mat = MaterialKey | THREE.Material

const mat = (m: Mat) => (typeof m === 'string' ? M[m] : m)

interface BoxProps {
  size: V3
  pos?: V3
  rot?: V3
  m: Mat
  cast?: boolean
  receive?: boolean
}

/** Box by centre + size. Casts/receives shadows by default. */
export const Box = memo(function Box({ size, pos = [0, 0, 0], rot, m, cast = true, receive = true }: BoxProps) {
  return <mesh geometry={boxGeo(size[0], size[1], size[2])} material={mat(m)} position={pos} rotation={rot} castShadow={cast} receiveShadow={receive} />
})

/** Box by bounds — natural for architecture (x0..x1, y0..y1, z0..z1). */
export const Block = memo(function Block({ x0, x1, y0, y1, z0, z1, m, cast = true, receive = true }: {
  x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; m: Mat; cast?: boolean; receive?: boolean
}) {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0)
  if (w < 1e-4 || h < 1e-4 || d < 1e-4) return null
  return <mesh geometry={boxGeo(w, h, d)} material={mat(m)} position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} castShadow={cast} receiveShadow={receive} />
})

/** Flat ground plane (horizontal) by bounds at height y. */
export const Flat = memo(function Flat({ x0, x1, z0, z1, y = 0, m, receive = true }: {
  x0: number; x1: number; z0: number; z1: number; y?: number; m: Mat; receive?: boolean
}) {
  return <mesh geometry={planeGeo(x1 - x0, z1 - z0)} material={mat(m)} position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} receiveShadow={receive} />
})

export const Cyl = memo(function Cyl({ r, rb, h, pos = [0, 0, 0], rot, m, seg = 20, cast = true }: {
  r: number; rb?: number; h: number; pos?: V3; rot?: V3; m: Mat; seg?: number; cast?: boolean
}) {
  return <mesh geometry={cylGeo(r, rb ?? r, h, seg)} material={mat(m)} position={pos} rotation={rot} castShadow={cast} receiveShadow />
})

export const Ball = memo(function Ball({ r, pos = [0, 0, 0], scale, m, seg = 16 }: { r: number; pos?: V3; scale?: V3; m: Mat; seg?: number }) {
  return <mesh geometry={sphereGeo(r, seg)} material={mat(m)} position={pos} scale={scale} castShadow receiveShadow />
})

/** Vertical sign / screen panel (front face +Z in local space). */
export const Panel = memo(function Panel({ w, h, pos, rot, m, back = 'blackMetal', depth = 0.06 }: {
  w: number; h: number; pos: V3; rot?: V3; m: Mat; back?: Mat; depth?: number
}) {
  return (
    <group position={pos} rotation={rot}>
      <Box size={[w + 0.06, h + 0.06, depth]} pos={[0, 0, -depth / 2]} m={back} />
      <mesh position={[0, 0, 0.002]} material={mat(m)}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  )
})

/**
 * Shows/hides children according to the layer toggles. Static content is
 * merged per material (see Static) unless `merge={false}`.
 * Never nest a merging Layer inside another merging Layer/Static.
 */
export function Layer({ k, children, merge = true }: { k: LayerKey; children: ReactNode; merge?: boolean }) {
  const visible = useStore((s) => s.layers[k])
  return <group visible={visible}>{merge ? <Static>{children}</Static> : children}</group>
}

/* ------------------------------------------------------------------ */
/* Architectural assemblies                                             */
/* ------------------------------------------------------------------ */

/**
 * Glazed curtain wall run along X or Z with black mullions and transoms.
 * `axis` = direction the wall runs; wall sits at `at` on the other axis.
 */
export function CurtainWall({ axis, from, to, at, y0 = 0, y1, module = 1.5, transom, glass = 'glassDark', frame = 'blackMetal', skip = [] }: {
  axis: 'x' | 'z'; from: number; to: number; at: number; y0?: number; y1: number; module?: number; transom?: number
  glass?: Mat; frame?: Mat; skip?: [number, number][]
}) {
  const len = to - from
  const n = Math.max(1, Math.round(len / module))
  const step = len / n
  const fw = 0.06
  const parts: ReactNode[] = []
  const place = (a0: number, a1: number, yy0: number, yy1: number, depth: number, m: Mat, key: string) => {
    parts.push(
      axis === 'x'
        ? <Block key={key} x0={a0} x1={a1} y0={yy0} y1={yy1} z0={at - depth / 2} z1={at + depth / 2} m={m} cast={m !== glass} />
        : <Block key={key} x0={at - depth / 2} x1={at + depth / 2} y0={yy0} y1={yy1} z0={a0} z1={a1} m={m} cast={m !== glass} />,
    )
  }
  const skipped = (a: number) => skip.some(([s0, s1]) => a > s0 - 1e-3 && a < s1 + 1e-3)
  for (let i = 0; i < n; i++) {
    const a0 = from + i * step
    const a1 = a0 + step
    const mid = (a0 + a1) / 2
    if (!skipped(mid)) place(a0, a1, y0, y1, 0.02, glass, `g${i}`)
  }
  for (let i = 0; i <= n; i++) {
    const a = from + i * step
    place(a - fw / 2, a + fw / 2, y0, y1, 0.12, frame, `m${i}`)
  }
  place(from, to, y0, y0 + 0.08, 0.14, frame, 'sill')
  place(from, to, y1 - 0.08, y1, 0.14, frame, 'head')
  if (transom) place(from, to, transom - fw / 2, transom + fw / 2, 0.1, frame, 'tr')
  return <group>{parts}</group>
}

/** Solid wall run with optional openings [from,to,yTop] along its length. */
export function Wall({ axis, from, to, at, t = 0.25, y0 = 0, y1, m, openings = [] }: {
  axis: 'x' | 'z'; from: number; to: number; at: number; t?: number; y0?: number; y1: number; m: Mat
  openings?: { a0: number; a1: number; top: number; bottom?: number }[]
}) {
  const segs: ReactNode[] = []
  const sorted = [...openings].sort((a, b) => a.a0 - b.a0)
  let cur = from
  const piece = (a0: number, a1: number, yy0: number, yy1: number, key: string) => {
    if (a1 - a0 < 1e-3 || yy1 - yy0 < 1e-3) return
    segs.push(
      axis === 'x'
        ? <Block key={key} x0={a0} x1={a1} y0={yy0} y1={yy1} z0={at - t / 2} z1={at + t / 2} m={m} />
        : <Block key={key} x0={at - t / 2} x1={at + t / 2} y0={yy0} y1={yy1} z0={a0} z1={a1} m={m} />,
    )
  }
  sorted.forEach((o, i) => {
    piece(cur, o.a0, y0, y1, `s${i}`)
    piece(o.a0, o.a1, o.top, y1, `h${i}`)
    if (o.bottom && o.bottom > y0) piece(o.a0, o.a1, y0, o.bottom, `b${i}`)
    cur = o.a1
  })
  piece(cur, to, y0, y1, 'end')
  return <group>{segs}</group>
}

/** Steel I/H column (approximate, 200UC). */
export function SteelColumn({ x, z, h, y0 = 0, m = 'blackMetal', size = 0.2 }: { x: number; z: number; h: number; y0?: number; m?: Mat; size?: number }) {
  const f = 0.016
  return (
    <group position={[x, y0 + h / 2, z]}>
      <Box size={[size, h, f]} pos={[0, 0, size / 2 - f / 2]} m={m} />
      <Box size={[size, h, f]} pos={[0, 0, -size / 2 + f / 2]} m={m} />
      <Box size={[0.012, h, size]} m={m} />
    </group>
  )
}
