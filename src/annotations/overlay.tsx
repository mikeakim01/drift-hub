import * as THREE from 'three'
import { useCallback, useEffect, type CSSProperties, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

/**
 * Minimal screen-space overlay system: DOM elements outside the <Canvas>
 * register a world anchor; one useFrame projects all anchors per rendered
 * frame. Cheaper than per-label portals and immune to mount ordering.
 */
type V3 = [number, number, number]
interface Entry { p: V3; el: HTMLElement | null }

const registry = new Map<string, Entry>()
let requestFrame: () => void = () => {}
const v = new THREE.Vector3()

export function Projector() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    requestFrame = invalidate
    invalidate()
    return () => {
      requestFrame = () => {}
    }
  }, [invalidate])
  useFrame(({ camera, size }) => {
    registry.forEach((e) => {
      if (!e.el) return
      v.set(e.p[0], e.p[1], e.p[2]).project(camera)
      if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.3 || Math.abs(v.y) > 1.3) {
        e.el.style.visibility = 'hidden'
        return
      }
      const x = ((v.x + 1) / 2) * size.width
      const y = ((1 - v.y) / 2) * size.height
      e.el.style.visibility = 'visible'
      e.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
    })
  })
  return null
}

/** A DOM node pinned to a world position. */
export function Anchor({ id, pos, children, style }: { id: string; pos: V3; children: ReactNode; style?: CSSProperties }) {
  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      if (el) {
        registry.set(id, { p: pos, el })
        requestFrame()
      } else registry.delete(id)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, pos[0], pos[1], pos[2]],
  )
  return (
    <div ref={ref} className="anchor" style={{ visibility: 'hidden', ...style }}>
      {children}
    </div>
  )
}

export function OverlayLayer({ children }: { children: ReactNode }) {
  return <div className="overlay-layer">{children}</div>
}
