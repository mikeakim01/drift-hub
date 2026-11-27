import * as THREE from 'three'
import { useMemo } from 'react'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { M, type MaterialKey } from '../materials/materials'

export interface FlatRect { x0: number; x1: number; z0: number; z1: number }

/** Many flat rectangles (road markings etc.) merged into a single draw call. */
export function MergedRects({ rects, y, m }: { rects: FlatRect[]; y: number; m: MaterialKey }) {
  const geo = useMemo(() => {
    if (!rects.length) return null
    const parts = rects.map((r) => {
      const g = new THREE.PlaneGeometry(Math.abs(r.x1 - r.x0), Math.abs(r.z1 - r.z0))
      g.rotateX(-Math.PI / 2)
      g.translate((r.x0 + r.x1) / 2, y, (r.z0 + r.z1) / 2)
      return g
    })
    return mergeGeometries(parts)
  }, [rects, y])
  if (!geo) return null
  return <mesh geometry={geo} material={M[m]} receiveShadow />
}

const arrowShape = (() => {
  const s = new THREE.Shape()
  const pts: [number, number][] = [[-0.15, -2.2], [0.15, -2.2], [0.15, 0.7], [0.55, 0.7], [0, 2.2], [-0.55, 0.7], [-0.15, 0.7]]
  s.moveTo(...pts[0])
  pts.slice(1).forEach((p) => s.lineTo(...p))
  s.closePath()
  return s
})()

/** Painted lane arrows. angle: 0 = north (-Z), -π/2 = east, π = south, π/2 = west. */
export function MergedArrows({ arrows, y = 0.03, m = 'paintWhite' }: { arrows: { x: number; z: number; angle: number }[]; y?: number; m?: MaterialKey }) {
  const geo = useMemo(() => {
    const parts = arrows.map((a) => {
      const g = new THREE.ShapeGeometry(arrowShape)
      g.rotateX(-Math.PI / 2)
      g.rotateY(a.angle)
      g.translate(a.x, y, a.z)
      return g
    })
    return mergeGeometries(parts)
  }, [arrows, y])
  return <mesh geometry={geo} material={M[m]} receiveShadow />
}

/** Painted ground decal (text / symbol) — plane lying flat, texture top towards `angle` direction. */
export function Decal({ x, z, w, d, angle = 0, m, y = 0.032 }: { x: number; z: number; w: number; d: number; angle?: number; m: MaterialKey; y?: number }) {
  return (
    <mesh position={[x, y, z]} rotation={[-Math.PI / 2, 0, angle]} material={M[m]} receiveShadow>
      <planeGeometry args={[w, d]} />
    </mesh>
  )
}
