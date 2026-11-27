import { LAYOUT as L, rcx } from '../config/layout'
import { SITE, type VehicleType } from '../config/site'
import { bayAz } from '../config/views'
import { Vehicle } from './Vehicle'
import { M } from '../materials/materials'
import * as THREE from 'three'

interface Parked { bay: string; type: VehicleType; color: string; darkRims?: boolean }

/** Occupancy scenario: 7 of 10 bays taken + 1 car being washed. Never exceeds the cap. */
const PARKED: Parked[] = [
  { bay: 'W1', type: 'sedan', color: '#e9ecee' },
  { bay: 'W2', type: 'suv', color: '#111214', darkRims: true },
  { bay: 'W4', type: 'sedan', color: '#9bc400' , darkRims: true },
  { bay: 'W5', type: 'suv', color: '#a8adb3' },
  { bay: 'E2', type: 'sedan', color: '#8c1c1c' },
  { bay: 'E4', type: 'hatch', color: '#2b3a55' },
  { bay: 'E5', type: 'sedan', color: '#4a4e55' },
]
if (PARKED.length > SITE.maxParkingSpaces) throw new Error('Scenario exceeds parking cap')

const foamGeo = new THREE.IcosahedronGeometry(1, 2)
/** snow-foam clumps hugging the body: hood, roof, boot and both flanks */
const FOAM: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = []
  let s = 7
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < 9; i++) out.push([1.2 + r() * 1.0, 0.84 + r() * 0.06, (r() - 0.5) * 1.3, 0.2 + r() * 0.16]) // hood
  for (let i = 0; i < 8; i++) out.push([-0.85 + r() * 1.0, 1.47, (r() - 0.5) * 1.2, 0.22 + r() * 0.14]) // roof
  for (let i = 0; i < 6; i++) out.push([-1.8 - r() * 0.45, 0.98, (r() - 0.5) * 1.3, 0.18 + r() * 0.14]) // boot
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) out.push([-2 + r() * 4.1, 0.45 + r() * 0.5, side * 0.93, 0.16 + r() * 0.14]) // flanks
  return out
})()

export function Vehicles() {
  const bays = Object.fromEntries(L.bays.map((b) => [b.id, b]))
  return (
    <group>
      {PARKED.map((p) => {
        const b = bays[p.bay]
        if (!b) return null
        return <Vehicle key={p.bay} type={p.type} color={p.color} darkRims={p.darkRims} pos={[b.x + b.facing * 0.05, 0.02, b.z]} rotY={b.facing === 1 ? 0 : Math.PI} />
      })}
      {/* car in wash bay A, covered in snow foam */}
      <group position={[rcx(L.carWash) + 0.3, 0.06, bayAz]}>
        <Vehicle type="sedan" color="#1b3a6b" pos={[0, 0, 0]} darkRims />
        {FOAM.map(([x, y, z, s], i) => (
          <mesh key={i} geometry={foamGeo} material={M.foam} position={[x, y, z]} scale={Math.abs(z) > 0.9 ? [s * 1.3, s, s * 0.45] : [s * 1.3, s * 0.45, s * 1.1]} />
        ))}
      </group>
    </group>
  )
}
