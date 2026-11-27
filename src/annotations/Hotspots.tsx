import type { ThreeEvent } from '@react-three/fiber'
import { useMemo } from 'react'
import { FACILITY_LIST, type FacilityId } from '../config/facilities'
import { VIEWS } from '../config/views'
import { useStore } from '../state/store'
import { Anchor } from './overlay'

/** Click handlers that select a facility (ignored in walk mode and after a drag). */
export function useSelectHandlers(id: FacilityId) {
  const select = useStore((s) => s.select)
  return useMemo(
    () => ({
      onClick: (e: ThreeEvent<MouseEvent>) => {
        if (useStore.getState().nav !== 'orbit' || e.delta > 4) return
        e.stopPropagation()
        select(id)
      },
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        if (useStore.getState().nav !== 'orbit') return
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      },
      onPointerOut: () => {
        document.body.style.cursor = ''
      },
    }),
    [id, select],
  )
}

/** Which annotation families are shown, given layers + current mode/view. */
export function useAnnotationVisibility() {
  const layers = useStore((s) => s.layers)
  const nav = useStore((s) => s.nav)
  const view = useStore((s) => s.view)
  const group = VIEWS[view].group
  const exterior = nav === 'orbit' && group !== 'interior'
  return {
    hotspots: layers.hotspots && exterior && group !== 'drawing',
    labels: layers.labels && exterior,
    dimensions: layers.dimensions && exterior,
  }
}

/** Floating facility markers (DOM overlay). */
export function HotspotOverlay() {
  const show = useAnnotationVisibility().hotspots
  const selected = useStore((s) => s.selected)
  const select = useStore((s) => s.select)
  const goView = useStore((s) => s.goView)
  if (!show) return null
  return (
    <>
      {FACILITY_LIST.map((f) => (
        <Anchor key={f.id} id={`hs-${f.id}`} pos={f.anchor}>
          <button
            className={`hotspot ${selected === f.id ? 'active' : ''}`}
            style={{ ['--accent' as string]: f.accent }}
            onClick={() => {
              select(f.id)
              goView(f.exteriorView)
            }}
          >
            <span className="hotspot-dot" />
            <span className="hotspot-tag">{f.tag}</span>
          </button>
        </Anchor>
      ))}
    </>
  )
}
