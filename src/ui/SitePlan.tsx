import { useEffect, useRef } from 'react'
import { LAYOUT as L, rw, rd, rcx, rcz, type Rect } from '../config/layout'
import { FACILITIES, type FacilityId } from '../config/facilities'
import { ZEBRA } from '../site/Circulation'
import { useStore, cameraTelemetry } from '../state/store'
import { Icon } from './Icon'

/**
 * Live 2D master plan, drawn from the same layout data as the 3D model
 * (so the two can never disagree). North (rear) is up; street at the bottom.
 * Click a zone to inspect it; the marker shows the camera position.
 */
export function SitePlan() {
  const open = useStore((s) => s.panels.plan)
  const toggle = useStore((s) => s.togglePanel)
  const select = useStore((s) => s.select)
  const goView = useStore((s) => s.goView)
  const selected = useStore((s) => s.selected)
  const marker = useRef<SVGGElement>(null)

  useEffect(() => {
    if (!open) return
    let raf = 0
    const tick = () => {
      const g = marker.current
      if (g) {
        const x = Math.max(L.site.x0 - 1.5, Math.min(L.site.x1 + 1.5, cameraTelemetry.x))
        const z = Math.max(L.site.z0 - 1.5, Math.min(L.street.z1, cameraTelemetry.z))
        g.setAttribute('transform', `translate(${x} ${z}) rotate(${(cameraTelemetry.yaw * 180) / Math.PI})`)
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [open])

  if (!open) return null
  const s = L.site
  const vb = `${s.x0 - 2} ${s.z0 - 2} ${rw(s) + 5} ${L.street.z1 - s.z0 + 3}`
  const R = ({ r, cls, id, label }: { r: Rect; cls: string; id?: FacilityId; label?: string }) => (
    <g className={`${cls} ${id ? 'clickable' : ''} ${id && selected === id ? 'sel' : ''}`} onClick={id ? () => { select(id); goView(FACILITIES[id].exteriorView) } : undefined}>
      <rect x={r.x0} y={r.z0} width={rw(r)} height={rd(r)} />
      {label && <text x={rcx(r)} y={rcz(r)} className="pl-label">{label}</text>}
    </g>
  )
  const arrow = (x: number, z: number, deg: number) => (
    <path key={`${x}${z}`} d="M0 -1.6 L0.8 0.2 L0.25 0.2 L0.25 1.6 L-0.25 1.6 L-0.25 0.2 L-0.8 0.2 Z" transform={`translate(${x} ${z}) rotate(${deg})`} className="pl-arrow" />
  )

  return (
    <aside className="panel plan-panel">
      <div className="panel-head">
        <h3>Site plan <small>{rw(s).toFixed(0)} × {rd(s).toFixed(0)} m · {L.bays.length}/{L.parkingCap} bays</small></h3>
        <button className="x" onClick={() => toggle('plan')}><Icon name="close" /></button>
      </div>
      <svg viewBox={vb} className="plan-svg">
        {/* street */}
        <rect x={s.x0 - 2} y={L.street.z0} width={rw(s) + 5} height={L.street.z1 - L.street.z0} className="pl-street" />
        <rect x={s.x0 - 2} y={L.sidewalk.z0} width={rw(s) + 5} height={L.sidewalk.z1 - L.sidewalk.z0} className="pl-walk" />
        {/* plot */}
        <rect x={s.x0} y={s.z0} width={rw(s)} height={rd(s)} className="pl-site" />
        <rect x={s.x0 + 0.2} y={L.main.z0 + 0.2} width={L.centerLane.x1 - s.x0 - 0.2} height={rd(L.main) - 0.2} className="pl-asphalt" />
        {L.bays.map((b) => (
          <rect key={b.id} x={b.x - b.sizeX / 2} y={b.z - b.sizeZ / 2} width={b.sizeX} height={b.sizeZ} className={`pl-bay ${b.accessible ? 'acc' : ''} ${b.vacuum ? 'vac' : ''}`} />
        ))}
        <R r={{ x0: L.median.x0, x1: L.median.x1, z0: L.median.z0, z1: L.frontPlanter.z0 }} cls="pl-ped" />
        <R r={{ x0: L.westLane.x1, x1: L.centerLane.x0, z0: L.crossWalk.z0, z1: L.crossWalk.z1 }} cls="pl-ped" />
        <R r={{ x0: L.pedestrianSpine.x0, x1: L.stack[0].x0, z0: L.pedestrianSpine.z0, z1: s.z1 }} cls="pl-ped" />
        {L.forecourt && <R r={L.forecourt} cls="pl-ped" />}
        <R r={{ x0: L.centerLane.x0, x1: L.vehicleBuffer.x1, z0: ZEBRA.z0, z1: ZEBRA.z1 }} cls="pl-zebra" />
        <R r={L.vehicleBuffer} cls="pl-green" />
        <R r={L.frontPlanter} cls="pl-green" />
        <R r={L.carWash} cls="pl-bld wash" id="carwash" label="CAR WASH" />
        <R r={L.sim} cls="pl-bld sim" id="sim" label="SIM LOUNGE" />
        <R r={L.barber} cls="pl-bld barber" id="barber" label="BARBER" />
        <R r={L.bar} cls="pl-bld bar" id="bar" label="CHILL & GRILL" />
        <R r={L.serviceYard} cls="pl-bld service" id="service" label="SERVICE" />
        {L.washrooms.map((w) => <R key={w.id} r={w.rect} cls="pl-bld wc" id="wc" label="WC" />)}
        <g className="clickable" onClick={() => { select('parking'); goView('ext-parking') }}>
          <text x={rcx(L.median)} y={rcz(L.westRow)} className="pl-label small">P · {L.bays.length}</text>
        </g>
        {L.garage && (
          <g>
            <rect x={L.garage.apron.x0} y={L.garage.apron.z0} width={rw(L.garage.apron)} height={rd(L.garage.apron)} className="pl-apron" />
            {L.garage.bays.map((b) => (
              <R key={b.id} r={{ x0: b.x0, x1: b.x1, z0: L.garage!.workshop.z0, z1: L.garage!.workshop.z1 }} cls={`pl-bld garage ${b.id}`} id="garage" label={b.label} />
            ))}
            <R r={L.garage.lab} cls="pl-bld wash" id="lab" label="3D LAB" />
            <R r={L.garage.reception} cls="pl-bld" id="lab" label="RECEPTION" />
            <R r={L.garage.path} cls="pl-ped" />
            <R r={L.garage.walkway} cls="pl-ped" />
          </g>
        )}
        {/* circulation arrows: clockwise one-way loop */}
        {arrow(rcx(L.westLane), 9, 0)}
        {arrow(rcx(L.westLane), -2, 0)}
        {arrow(-9, rcz(L.rearLane), 90)}
        {arrow(-1, rcz(L.rearLane), 90)}
        {arrow(rcx(L.centerLane), -6, 180)}
        {arrow(rcx(L.centerLane), 8, 180)}
        {arrow(L.carWash.x0 + 2.4, -5.5, 90)}
        {/* gates */}
        <text x={rcx(L.westLane)} y={s.z1 + 1.6} className="pl-gate">IN</text>
        <text x={rcx(L.centerLane)} y={s.z1 + 1.6} className="pl-gate">OUT</text>
        <text x={rcx(L.pedestrianSpine)} y={s.z1 + 1.6} className="pl-gate ped">PED</text>
        {/* north arrow + scale */}
        <g transform={`translate(${s.x1 + 1.6} ${s.z0 + 1.5})`} className="pl-north">
          <path d="M0 -1.4 L0.8 1 L0 0.4 L-0.8 1 Z" />
          <text y={2.6}>N</text>
        </g>
        <g transform={`translate(${s.x0 + 0.5} ${L.street.z1 - 0.9})`} className="pl-scale">
          <rect width={5} height={0.4} /><rect x={5} width={5} height={0.4} className="alt" />
          <text x={0} y={-0.5}>0</text><text x={10} y={-0.5}>10 m</text>
        </g>
        {/* camera */}
        <g ref={marker} className="pl-cam">
          <path d="M0 0 L-2.2 -4 A4.5 4.5 0 0 1 2.2 -4 Z" className="cone" />
          <circle r={0.8} />
        </g>
      </svg>
      <div className="plan-legend">
        <span><i className="lg-veh" />Vehicles</span>
        <span><i className="lg-ped" />Pedestrians</span>
        <span><i className="lg-acc" />Accessible</span>
        <span><i className="lg-vac" />Vacuum</span>
      </div>
      {L.warnings.length > 0 && <div className="plan-warn">{L.warnings.join(' ')}</div>}
    </aside>
  )
}
