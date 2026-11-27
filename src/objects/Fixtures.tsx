import * as THREE from 'three'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { M } from '../materials/materials'
import { Box, Cyl } from '../components/primitives'

type V3 = [number, number, number]

/** 6 m LED area-light column with single or twin heads. */
export function LightPole({ pos, h = 6, twin = false, rotY = 0 }: { pos: V3; h?: number; twin?: boolean; rotY?: number }) {
  const arms = twin ? [-1, 1] : [1]
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[0.4, 0.5, 0.4]} pos={[0, 0.25, 0]} m="concreteCharcoal" />
      <Cyl r={0.06} rb={0.09} h={h} pos={[0, h / 2 + 0.5, 0]} m="blackMetal" seg={12} />
      {arms.map((s) => (
        <group key={s}>
          <Box size={[0.8, 0.06, 0.06]} pos={[s * 0.4, h + 0.45, 0]} m="blackMetal" />
          <Box size={[0.6, 0.08, 0.26]} pos={[s * 0.85, h + 0.42, 0]} m="blackMetal" />
          <Box size={[0.54, 0.02, 0.22]} pos={[s * 0.85, h + 0.37, 0]} m="ledWhite" cast={false} />
        </group>
      ))}
    </group>
  )
}

/** 200 mm stainless crash bollard (optionally lit). */
export function Bollard({ pos, lit = false }: { pos: V3; lit?: boolean }) {
  return (
    <group position={pos}>
      <Cyl r={0.1} h={1.0} pos={[0, 0.5, 0]} m="blackMetal" seg={14} />
      <Cyl r={0.102} h={0.06} pos={[0, 0.82, 0]} m={lit ? 'ledWarm' : 'lime'} seg={14} cast={false} />
    </group>
  )
}

export function Pendant({ pos, drop = 1.0 }: { pos: V3; drop?: number }) {
  return (
    <group position={pos}>
      <Cyl r={0.004} h={drop} pos={[0, -drop / 2, 0]} m="plasticBlack" seg={4} cast={false} />
      <Cyl r={0.04} rb={0.14} h={0.18} pos={[0, -drop - 0.09, 0]} m="blackMetal" seg={16} cast={false} />
      <Cyl r={0.1} h={0.01} pos={[0, -drop - 0.18, 0]} m="ledWarm" seg={16} cast={false} />
    </group>
  )
}

const bulbGeo = new THREE.SphereGeometry(0.045, 8, 6)
const tmp = new THREE.Object3D()

/** Festoon string lights hung as catenaries between pairs of points. */
export function StringLights({ spans, spacing = 0.5, sag = 0.35 }: { spans: [V3, V3][]; spacing?: number; sag?: number }) {
  const { bulbs, wire } = useMemo(() => {
    const bulbs: V3[] = []
    for (const [a, b] of spans) {
      const len = Math.hypot(b[0] - a[0], b[2] - a[2])
      const n = Math.max(2, Math.round(len / spacing))
      for (let i = 0; i <= n; i++) {
        const t = i / n
        const p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
        if (i > 0 && i < n) bulbs.push([p[0], p[1] - 0.07, p[2]])
      }
    }
    // wire as segment pairs
    const segs: THREE.Vector3[] = []
    for (const [a, b] of spans) {
      const len = Math.hypot(b[0] - a[0], b[2] - a[2])
      const n = Math.max(2, Math.round(len / spacing))
      for (let i = 0; i < n; i++) {
        const f = (t: number) => new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t)
        segs.push(f(i / n), f((i + 1) / n))
      }
    }
    const wire = new THREE.BufferGeometry().setFromPoints(segs)
    return { bulbs, wire }
  }, [spans, spacing, sag])
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    bulbs.forEach((b, i) => {
      tmp.position.set(...b)
      tmp.updateMatrix()
      m.setMatrixAt(i, tmp.matrix)
    })
    m.instanceMatrix.needsUpdate = true
    m.computeBoundingSphere()
  }, [bulbs])
  return (
    <group>
      <lineSegments geometry={wire}>
        <lineBasicMaterial color="#111111" />
      </lineSegments>
      <instancedMesh ref={ref} args={[bulbGeo, M.bulbWarm, bulbs.length]} />
    </group>
  )
}

/** Continuous linear LED strip (emissive bar). */
export function LedStrip({ from, to, m = 'ledLime', t = 0.03 }: { from: V3; to: V3; m?: 'ledLime' | 'ledWhite' | 'ledWarm'; t?: number }) {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2])
  const mid: V3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]
  const alongX = Math.abs(to[0] - from[0]) > Math.abs(to[2] - from[2])
  const vertical = Math.abs(to[1] - from[1]) > Math.max(Math.abs(to[0] - from[0]), Math.abs(to[2] - from[2]))
  const size: V3 = vertical ? [t, len, t] : alongX ? [len, t, t] : [t, t, len]
  return <Box size={size} pos={mid} m={m} cast={false} />
}
