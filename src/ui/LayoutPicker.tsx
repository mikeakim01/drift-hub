import { ALL_LAYOUTS, rw, rd, rcx, rcz, type Rect, type SiteLayout } from '../config/layout'
import { ACTIVE_PLAN, choosePlan } from '../config/plans'
import { useStore } from '../state/store'
import { Icon } from './Icon'

/** Small schematic of one plan option, drawn from its own computed layout. */
function MiniPlan({ L }: { L: SiteLayout }) {
  const s = L.site
  const vb = `${s.x0 - 1} ${s.z0 - 1} ${rw(s) + 2} ${L.sidewalk.z1 - s.z0 + 1.5}`
  const B = ({ r, cls, label }: { r: Rect; cls: string; label?: string }) => (
    <g className={cls}>
      <rect x={r.x0} y={r.z0} width={rw(r)} height={rd(r)} />
      {label && (
        <text x={rcx(r)} y={rcz(r)} className="pl-label mini">
          {label.split('\n').map((t, i, a) => <tspan key={i} x={rcx(r)} dy={i === 0 ? `${-(a.length - 1) * 0.6}em` : '1.2em'}>{t}</tspan>)}
        </text>
      )}
    </g>
  )
  const G = L.garage
  return (
    <svg viewBox={vb} className="mini-plan" aria-hidden>
      <rect x={s.x0 - 1} y={L.sidewalk.z0} width={rw(s) + 2} height={rd(L.sidewalk)} className="pl-walk" />
      <rect x={s.x0} y={s.z0} width={rw(s)} height={rd(s)} className="pl-site" />
      <rect x={s.x0 + 0.2} y={L.main.z0 + 0.2} width={L.centerLane.x1 - s.x0 - 0.2} height={rd(L.main) - 0.2} className="pl-asphalt" />
      {L.bays.map((b) => (
        <rect key={b.id} x={b.x - b.sizeX / 2} y={b.z - b.sizeZ / 2} width={b.sizeX} height={b.sizeZ} className={`pl-bay ${b.accessible ? 'acc' : ''}`} />
      ))}
      <B r={{ x0: L.pedestrianSpine.x0, x1: L.stack[0].x0, z0: L.pedestrianSpine.z0, z1: s.z1 }} cls="pl-ped" />
      {L.forecourt && <B r={L.forecourt} cls="pl-ped" />}
      <B r={L.vehicleBuffer} cls="pl-green" />
      <B r={L.carWash} cls="pl-bld wash" label="WASH" />
      <B r={L.sim} cls="pl-bld sim" label="SIM" />
      <B r={L.barber} cls="pl-bld barber" label="BARBER" />
      <B r={L.bar} cls="pl-bld bar" label={"CHILL &\nGRILL"} />
      <B r={L.serviceYard} cls="pl-bld service" />
      {L.washrooms.map((w) => <B key={w.id} r={w.rect} cls="pl-bld wc" label="WC" />)}
      {G && (
        <g>
          <rect x={G.apron.x0} y={G.apron.z0} width={rw(G.apron)} height={rd(G.apron)} className="pl-apron" />
          <B r={G.workshop} cls="pl-bld garage" label="GARAGE" />
          <B r={G.lab} cls="pl-bld wash" label="LAB" />
          <B r={G.reception} cls="pl-bld" />
          <B r={G.walkway} cls="pl-ped" />
        </g>
      )}
    </svg>
  )
}

/** Side-by-side choice of site plans. Layout 2 is the recommended scheme. */
export function LayoutPicker() {
  const open = useStore((s) => s.panels.layouts)
  const toggle = useStore((s) => s.togglePanel)
  if (!open) return null
  return (
    <aside className="panel layouts-panel">
      <div className="sheet-handle" />
      <div className="panel-head">
        <h3>Site layouts <small>same brief, pick a plan</small></h3>
        <button className="x" onClick={() => toggle('layouts')}><Icon name="close" /></button>
      </div>
      <div className="layout-cards">
        {ALL_LAYOUTS.map((L) => {
          const p = L.plan
          const current = p.id === ACTIVE_PLAN.id
          return (
            <section key={p.id} className={`layout-card ${current ? 'current' : ''} ${p.recommended ? 'rec' : ''}`}>
              <div className="lc-top">
                <span className="lc-num">{p.id}</span>
                <div className="lc-title">
                  <b>{p.short}</b>
                  <small>{p.tagline}</small>
                </div>
                {p.recommended && <span className="lc-badge"><Icon name="star" size={11} /> Recommended</span>}
              </div>
              <MiniPlan L={L} />
              <ul className="lc-list">
                {p.pros.map((t) => <li key={t} className="pro"><Icon name="check" size={12} />{t}</li>)}
                {p.cons.map((t) => <li key={t} className="con"><span>–</span>{t}</li>)}
              </ul>
              <button className={`lc-btn ${current ? 'on' : ''}`} disabled={current} onClick={() => choosePlan(p.id)}>
                {current ? 'Showing now' : `Switch to Layout ${p.id}`}
              </button>
            </section>
          )
        })}
      </div>
    </aside>
  )
}
