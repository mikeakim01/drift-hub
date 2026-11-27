import * as THREE from 'three'
import { memo, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useThree } from '@react-three/fiber'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const noRaycast = () => {}

/**
 * Bakes all plain meshes below it into one mesh per (material, shadow flags)
 * after mount. Source meshes are hidden (not removed) so React stays the
 * owner; lines, instanced meshes and other objects are left untouched.
 * Typical result: ~10× fewer draw calls for architecture-heavy layers.
 */
export const Static = memo(function Static({ children }: { children: ReactNode }) {
  const root = useRef<THREE.Group>(null)
  const out = useRef<THREE.Group>(null)
  const invalidate = useThree((s) => s.invalidate)

  useLayoutEffect(() => {
    const src = root.current
    const dst = out.current
    if (!src || !dst) return
    src.updateWorldMatrix(true, true)
    const inv = new THREE.Matrix4().copy(src.matrixWorld).invert()
    const buckets = new Map<string, { mat: THREE.Material; cast: boolean; receive: boolean; geos: THREE.BufferGeometry[] }>()
    const sources: THREE.Mesh[] = []
    const m = new THREE.Matrix4()
    src.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh || (mesh as THREE.InstancedMesh).isInstancedMesh || Array.isArray(mesh.material)) return
      if (!mesh.visible) return
      let g = mesh.geometry.clone()
      if (g.index) g = g.toNonIndexed()
      if (!g.attributes.normal) g.computeVertexNormals()
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
      g.clearGroups()
      m.multiplyMatrices(inv, mesh.matrixWorld)
      g.applyMatrix4(m)
      const key = `${mesh.material.uuid}|${mesh.castShadow ? 1 : 0}${mesh.receiveShadow ? 1 : 0}|${mesh.renderOrder}`
      let b = buckets.get(key)
      if (!b) buckets.set(key, (b = { mat: mesh.material as THREE.Material, cast: mesh.castShadow, receive: mesh.receiveShadow, geos: [] }))
      b.geos.push(g)
      sources.push(mesh)
    })
    const made: THREE.Mesh[] = []
    buckets.forEach((b) => {
      const merged = mergeGeometries(b.geos, false)
      b.geos.forEach((g) => g.dispose())
      if (!merged) return
      merged.computeBoundingSphere()
      const mesh = new THREE.Mesh(merged, b.mat)
      mesh.castShadow = b.cast
      mesh.receiveShadow = b.receive
      made.push(mesh)
      dst.add(mesh)
    })
    for (const s of sources) {
      s.visible = false
      s.raycast = noRaycast
    }
    invalidate()
    return () => {
      for (const mesh of made) {
        dst.remove(mesh)
        mesh.geometry.dispose()
      }
      for (const s of sources) {
        s.visible = true
        s.raycast = THREE.Mesh.prototype.raycast
      }
    }
  }, [children, invalidate])

  return (
    <group>
      <group ref={root}>{children}</group>
      <group ref={out} />
    </group>
  )
})
