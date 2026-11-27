import * as THREE from 'three'
import type { ReactNode } from 'react'
import { Box, Cyl, Panel } from '../components/primitives'
import { M, type MaterialKey } from '../materials/materials'

type V3 = [number, number, number]
interface P { pos: V3; rotY?: number }

/* Local convention: the operator stands on the +Z side; equipment faces +Z. */

const tyreV = new THREE.TorusGeometry(0.29, 0.1, 8, 18) // vertical (ring in XY plane)
const tyreH = new THREE.TorusGeometry(0.29, 0.1, 8, 18)
tyreH.rotateX(Math.PI / 2)
const rimDisc = new THREE.CylinderGeometry(0.2, 0.2, 0.18, 14)
rimDisc.rotateX(Math.PI / 2)

function G({ pos, rotY = 0, children }: P & { children: ReactNode }) {
  return <group position={pos} rotation={[0, rotY, 0]}>{children}</group>
}

/** 4 t clear-floor two-post lift; arms meet the car's sills at `lift` height. Car runs along local Z. */
export function TwoPostLift({ pos, rotY, lift = 1.7 }: P & { lift?: number }) {
  return (
    <G pos={pos} rotY={rotY}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.62, 0, 0]}>
          <Box size={[0.6, 0.02, 0.55]} pos={[0, 0.01, 0]} m="blackMetal" />
          <Box size={[0.32, 3.9, 0.3]} pos={[0, 1.95, 0]} m="liftBlue" />
          <Box size={[0.12, 3.6, 0.1]} pos={[-s * 0.2, 1.9, 0]} m="galv" />
          <Box size={[0.36, 0.25, 0.34]} pos={[0, lift - 0.05, 0]} m="blackMetal" />
          {[-1, 1].map((d) => (
            <group key={d} position={[-s * 0.18, lift - 0.08, 0]} rotation={[0, s * d * 0.55, 0]}>
              <Box size={[0.95, 0.09, 0.12]} pos={[-s * 0.45, 0, 0]} m="liftBlue" />
              <Cyl r={0.08} h={0.1} pos={[-s * 0.9, 0.08, 0]} m="plasticBlack" seg={10} />
            </group>
          ))}
          <Box size={[0.4, 0.5, 0.25]} pos={[0, 1.2, 0.22]} m="plasticGrey" />
        </group>
      ))}
      <Box size={[3.6, 0.08, 0.12]} pos={[0, 3.95, 0]} m="liftBlue" />
      <Box size={[3.0, 0.015, 0.12]} pos={[0, 0.008, 1.0]} m="yellowSafety" cast={false} />
      <Box size={[3.0, 0.015, 0.12]} pos={[0, 0.008, -1.0]} m="yellowSafety" cast={false} />
    </G>
  )
}

/** Tyre changer with a tyre on the turntable. */
export function TyreChanger({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[0.95, 0.85, 0.7]} pos={[0, 0.425, 0]} m="toolRed" />
      <Box size={[0.97, 0.06, 0.72]} pos={[0, 0.88, 0]} m="blackMetal" />
      <Cyl r={0.42} h={0.06} pos={[0, 0.94, 0.05]} m="brushed" seg={24} />
      <mesh geometry={tyreH} material={M.tire} position={[0, 1.08, 0.05]} castShadow />
      <Box size={[0.16, 1.1, 0.16]} pos={[0, 1.4, -0.3]} m="toolRed" />
      <Box size={[0.12, 0.1, 0.55]} pos={[0, 1.9, -0.05]} m="blackMetal" />
      <Box size={[0.07, 0.6, 0.07]} pos={[0, 1.6, 0.2]} m="galv" />
      <Box size={[0.25, 0.04, 0.1]} pos={[0, 0.06, 0.38]} m="blackMetal" />
    </G>
  )
}

/** Wheel balancer with a wheel on the shaft and the hood raised. */
export function WheelBalancer({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[0.75, 0.9, 0.6]} pos={[0, 0.45, 0]} m="plasticGrey" />
      <Box size={[0.5, 0.3, 0.05]} pos={[0, 1.2, -0.15]} rot={[-0.2, 0, 0]} m="blackMetal" />
      <Panel w={0.42} h={0.22} pos={[0, 1.2, -0.12]} rot={[-0.2, 0, 0]} m="diag" depth={0.02} />
      <Cyl r={0.03} h={0.35} pos={[0.5, 0.75, 0]} rot={[0, 0, Math.PI / 2]} m="steel" seg={8} />
      <group position={[0.7, 0.75, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh geometry={tyreV} material={M.tire} castShadow />
        <mesh geometry={rimDisc} material={M.rim} />
      </group>
      <mesh position={[0.7, 1.05, 0]} rotation={[0, 0, 0.9]} material={M.plasticGrey} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.32, 16, 1, true, 0, Math.PI]} />
      </mesh>
    </G>
  )
}

/** Tyre rack: steel frame with tyres stood on edge. */
export function TyreRack({ pos, rotY, w = 2.4, rows = 3 }: P & { w?: number; rows?: number }) {
  const n = Math.floor(w / 0.24)
  return (
    <G pos={pos} rotY={rotY}>
      {[-w / 2, w / 2].map((x) => <Box key={x} size={[0.05, rows * 0.72 + 0.1, 0.5]} pos={[x, (rows * 0.72 + 0.1) / 2, 0]} m="galv" />)}
      {Array.from({ length: rows }, (_, r) => (
        <group key={r}>
          <Box size={[w, 0.04, 0.5]} pos={[0, 0.06 + r * 0.72, 0]} m="galv" />
          {Array.from({ length: n }, (_, i) => (
            <mesh key={i} geometry={tyreV} material={M.tire} position={[-w / 2 + 0.14 + i * 0.24, 0.4 + r * 0.72, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, 1]} castShadow />
          ))}
        </group>
      ))}
    </G>
  )
}

/** Engine block (inline-4) — used on the hoist and the stand. */
export function EngineBlock({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[0.62, 0.42, 0.42]} m="engineAlu" />
      <Box size={[0.64, 0.12, 0.3]} pos={[0, 0.27, 0]} m="toolRed" />
      {[-0.22, -0.075, 0.075, 0.22].map((x) => <Cyl key={x} r={0.04} h={0.14} pos={[x, 0.36, 0.06]} m="plasticBlack" seg={8} />)}
      <Box size={[0.5, 0.1, 0.16]} pos={[0, 0.12, 0.29]} m="brushed" />
      <Cyl r={0.12} h={0.05} pos={[-0.34, -0.05, 0]} rot={[0, 0, Math.PI / 2]} m="blackMetal" seg={14} />
      <Box size={[0.6, 0.12, 0.36]} pos={[0, -0.26, 0]} m="blackMetal" />
    </G>
  )
}

/** Folding engine crane holding an engine. */
export function EngineHoist({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      {[-0.4, 0.4].map((x) => <Box key={x} size={[0.09, 0.09, 1.5]} pos={[x, 0.12, 0.5]} m="toolRed" />)}
      <Box size={[0.9, 0.09, 0.09]} pos={[0, 0.12, -0.2]} m="toolRed" />
      {[[-0.4, 1.2], [0.4, 1.2], [-0.4, -0.2], [0.4, -0.2]].map(([x, z], i) => <Cyl key={i} r={0.05} h={0.07} pos={[x, 0.05, z]} m="plasticBlack" seg={8} />)}
      <Box size={[0.1, 1.5, 0.1]} pos={[0, 0.85, -0.2]} m="toolRed" />
      <group position={[0, 1.55, -0.2]} rotation={[-0.35, 0, 0]}>
        <Box size={[0.09, 0.09, 1.45]} pos={[0, 0, 0.7]} m="toolRed" />
      </group>
      <Box size={[0.08, 0.6, 0.08]} pos={[0, 1.1, 0.05]} rot={[0.45, 0, 0]} m="blackMetal" />
      <Cyl r={0.012} h={0.5} pos={[0, 1.8, 1.18]} m="steel" seg={6} />
      <EngineBlock pos={[0, 1.28, 1.18]} />
    </G>
  )
}

export function EngineStand({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[0.08, 0.08, 1.0]} pos={[0, 0.06, 0]} m="toolRed" />
      <Box size={[0.8, 0.08, 0.08]} pos={[0, 0.06, -0.35]} m="toolRed" />
      <Box size={[0.08, 0.75, 0.08]} pos={[0, 0.45, -0.35]} m="toolRed" />
      <EngineBlock pos={[0, 0.85, -0.05]} rotY={Math.PI / 2} />
    </G>
  )
}

/** OBD diagnostics trolley. */
export function DiagCart({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[0.55, 0.03, 0.45]} pos={[0, 0.15, 0]} m="blackMetal" />
      <Box size={[0.55, 0.03, 0.45]} pos={[0, 0.85, 0]} m="blackMetal" />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} size={[0.03, 0.85, 0.03]} pos={[a * 0.26, 0.5, b * 0.21]} m="galv" />)}
      <Box size={[0.03, 0.55, 0.03]} pos={[0, 1.1, -0.15]} m="galv" />
      <Panel w={0.52} h={0.33} pos={[0, 1.45, -0.12]} rot={[-0.1, 0, 0]} m="diag" depth={0.03} />
      <Box size={[0.4, 0.02, 0.15]} pos={[0, 0.88, 0.08]} m="plasticGrey" />
      <Cyl r={0.012} h={1.1} pos={[0.25, 0.55, 0.22]} rot={[0.6, 0, 0.2]} m="plasticBlack" seg={6} />
    </G>
  )
}

export function ToolChest({ pos, rotY, m = 'toolRed' }: P & { m?: MaterialKey }) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[1.2, 0.95, 0.5]} pos={[0, 0.55, 0]} m={m} />
      <Box size={[1.1, 0.45, 0.42]} pos={[0, 1.25, -0.03]} m={m} />
      {[0.3, 0.5, 0.7, 0.9, 1.15, 1.32].map((y) => <Box key={y} size={[1.0, 0.02, 0.01]} pos={[0, y, y > 1 ? 0.185 : 0.255]} m="brushed" />)}
      {[-0.5, 0.5].map((x) => <Cyl key={x} r={0.04} h={0.04} pos={[x, 0.04, 0.18]} rot={[Math.PI / 2, 0, 0]} m="plasticBlack" seg={8} />)}
    </G>
  )
}

/** Steel workbench with vise and pegboard. */
export function Workbench({ pos, rotY, w = 2.0 }: P & { w?: number }) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[w, 0.05, 0.7]} pos={[0, 0.9, 0]} m="timberDark" />
      <Box size={[w - 0.1, 0.03, 0.6]} pos={[0, 0.25, 0]} m="galv" />
      {[-1, 1].map((s) => [-1, 1].map((d) => <Box key={`${s}${d}`} size={[0.05, 0.88, 0.05]} pos={[s * (w / 2 - 0.06), 0.45, d * 0.3]} m="galv" />))}
      <Box size={[0.18, 0.14, 0.22]} pos={[w / 2 - 0.25, 1.0, 0.15]} m="liftBlue" />
      <Box size={[w, 1.0, 0.03]} pos={[0, 1.6, -0.34]} m="plasticGrey" />
      {Array.from({ length: 9 }, (_, i) => <Box key={i} size={[0.03, 0.22 + (i % 3) * 0.06, 0.02]} pos={[-w / 2 + 0.2 + i * (w - 0.4) / 8, 1.65, -0.31]} m="blackMetal" />)}
    </G>
  )
}

/** Oil drain caddy + jack. */
export function OilCaddy({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      <Cyl r={0.25} rb={0.2} h={0.75} pos={[0, 0.45, 0]} m="yellowSafety" seg={16} />
      <Cyl r={0.35} rb={0.08} h={0.2} pos={[0, 0.92, 0]} m="blackMetal" seg={16} />
      <Box size={[0.04, 1.0, 0.04]} pos={[0, 0.55, -0.28]} m="galv" />
      <Box size={[0.4, 0.15, 1.1]} pos={[0.8, 0.09, 0]} m="toolRed" />
      <Box size={[0.05, 0.05, 1.0]} pos={[0.8, 0.45, 0.6]} rot={[0.6, 0, 0]} m="galv" />
    </G>
  )
}

/** Horizontal air compressor. */
export function Compressor({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      <Cyl r={0.3} h={1.3} pos={[0, 0.42, 0]} rot={[0, 0, Math.PI / 2]} m="toolRed" seg={18} />
      <Box size={[0.5, 0.35, 0.4]} pos={[0.2, 0.9, 0]} m="plasticGrey" />
      <Cyl r={0.12} h={0.1} pos={[-0.3, 0.85, 0]} m="blackMetal" seg={12} />
    </G>
  )
}

/** Wide-format vinyl plotter / cutter on stand. */
export function VinylPlotter({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      {[-0.75, 0.75].map((x) => <Box key={x} size={[0.06, 0.85, 0.5]} pos={[x, 0.43, 0]} m="blackMetal" />)}
      <Box size={[1.75, 0.32, 0.4]} pos={[0, 1.02, 0]} m="plasticWhite" />
      <Box size={[1.6, 0.04, 0.05]} pos={[0, 1.0, 0.21]} m="lime" />
      <Cyl r={0.09} h={1.4} pos={[0, 0.72, -0.12]} rot={[0, 0, Math.PI / 2]} m="printPartBlack" seg={14} />
      <Box size={[1.4, 0.005, 0.5]} pos={[0, 0.95, 0.42]} rot={[0.5, 0, 0]} m="lime" />
    </G>
  )
}

/** Vertical rack of wrap-film rolls. */
export function WrapRack({ pos, rotY }: P) {
  const cols: MaterialKey[] = ['lime', 'printPartBlack', 'toolRed', 'liftBlue', 'white', 'amberPaint', 'chrome', 'lime']
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[1.2, 0.05, 0.4]} pos={[0, 0.03, 0]} m="blackMetal" />
      <Box size={[0.05, 1.7, 0.05]} pos={[-0.58, 0.85, -0.15]} m="blackMetal" />
      <Box size={[0.05, 1.7, 0.05]} pos={[0.58, 0.85, -0.15]} m="blackMetal" />
      {cols.map((c, i) => <Cyl key={i} r={0.06} h={1.55} pos={[-0.5 + (i % 4) * 0.33, 0.85, i < 4 ? 0.05 : -0.08]} m={c} seg={10} />)}
    </G>
  )
}

/** Wall display of body-kit parts: spoiler, splitter, side skirts, wheels. */
export function PartsWall({ pos, rotY, w = 4 }: P & { w?: number }) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[w, 2.4, 0.04]} pos={[0, 1.7, 0]} m="plasticGrey" />
      <Box size={[1.6, 0.06, 0.32]} pos={[-w / 4, 2.55, 0.18]} m="printPartBlack" />
      {[-w / 4 - 0.6, -w / 4 + 0.6].map((x) => <Box key={x} size={[0.04, 0.2, 0.2]} pos={[x, 2.43, 0.16]} m="printPartBlack" />)}
      <Box size={[1.8, 0.05, 0.35]} pos={[-w / 4, 1.85, 0.2]} rot={[0.15, 0, 0]} m="lime" />
      <Box size={[1.9, 0.12, 0.05]} pos={[-w / 4, 1.35, 0.06]} m="printPartBlack" />
      {[0, 1].map((i) => (
        <group key={i} position={[w / 4 - 0.45 + i * 0.9, 1.9, 0.14]}>
          <mesh geometry={tyreV} material={M.tire} castShadow />
          <mesh geometry={rimDisc} material={i ? M.rimDark : M.lime} />
        </group>
      ))}
    </G>
  )
}

/** Large-format FDM printer (≈1 m build volume) with a part on the bed. */
export function BigPrinter({ pos, rotY }: P) {
  const s = 1.15
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[s + 0.1, 0.5, s + 0.1]} pos={[0, 0.25, 0]} m="printPartBlack" />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} size={[0.05, 1.3, 0.05]} pos={[a * s / 2, 1.15, b * s / 2]} m="blackMetal" />)}
      <Box size={[s + 0.05, 0.06, s + 0.05]} pos={[0, 1.82, 0]} m="blackMetal" />
      <Box size={[s - 0.05, 1.25, 0.01]} pos={[0, 1.15, s / 2]} m="glassClear" cast={false} />
      <Box size={[0.01, 1.25, s - 0.05]} pos={[s / 2, 1.15, 0]} m="glassClear" cast={false} />
      <Box size={[s - 0.1, 0.03, s - 0.1]} pos={[0, 0.62, 0]} m="brushed" />
      <Box size={[0.9, 0.22, 0.35]} pos={[0, 0.74, 0]} m="printPart" />
      <Box size={[s - 0.05, 0.05, 0.06]} pos={[0, 1.2, 0]} m="galv" />
      <Box size={[0.12, 0.14, 0.12]} pos={[0.1, 1.12, 0]} m="lime" />
      <Box size={[s - 0.15, 0.02, 0.02]} pos={[0, 1.76, s / 2 - 0.05]} m="ledWhite" cast={false} />
      <Panel w={0.22} h={0.14} pos={[s / 2 - 0.18, 0.32, s / 2 + 0.06]} m="cad" depth={0.01} />
      <Cyl r={0.15} h={0.08} pos={[-0.25, 1.92, -0.2]} rot={[Math.PI / 2, 0, 0]} m="printPartBlack" seg={14} />
    </G>
  )
}

/** Desktop FDM printer with spool. */
export function DeskPrinter({ pos, rotY, filament = 'printPart' }: P & { filament?: MaterialKey }) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[0.45, 0.08, 0.45]} pos={[0, 0.04, 0]} m="printPartBlack" />
      {[-1, 1].map((s) => <Box key={s} size={[0.03, 0.42, 0.03]} pos={[s * 0.2, 0.29, -0.18]} m="blackMetal" />)}
      <Box size={[0.43, 0.03, 0.03]} pos={[0, 0.5, -0.18]} m="blackMetal" />
      <Box size={[0.36, 0.02, 0.32]} pos={[0, 0.11, 0.02]} m="brushed" />
      <Box size={[0.16, 0.08, 0.1]} pos={[0, 0.16, 0.02]} m={filament} />
      <Box size={[0.08, 0.08, 0.08]} pos={[0.05, 0.3, -0.14]} m="plasticGrey" />
      <Cyl r={0.1} h={0.07} pos={[0, 0.62, -0.18]} rot={[Math.PI / 2, 0, 0]} m={filament} seg={14} />
    </G>
  )
}

/** Resin (SLA) printer with translucent orange lid. */
export function ResinPrinter({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[0.3, 0.16, 0.3]} pos={[0, 0.08, 0]} m="printPartBlack" />
      <Box size={[0.28, 0.36, 0.28]} pos={[0, 0.34, 0]} m="resinLid" cast={false} />
      <Box size={[0.18, 0.03, 0.18]} pos={[0, 0.4, 0]} m="galv" />
    </G>
  )
}

/** 3D-scanner turntable with a mirror cap being scanned + tripod scanner. */
export function ScanStation({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      <Cyl r={0.2} h={0.75} pos={[0, 0.375, 0]} m="printPartBlack" seg={14} />
      <Cyl r={0.32} h={0.04} pos={[0, 0.77, 0]} m="brushed" seg={24} />
      <mesh position={[0, 0.88, 0]} scale={[0.22, 0.12, 0.14]} material={M.printPart} castShadow>
        <sphereGeometry args={[1, 16, 10]} />
      </mesh>
      {[0, 2.1, 4.2].map((a) => <Box key={a} size={[0.02, 1.3, 0.02]} pos={[Math.sin(a) * 0.25, 0.65, 0.9 + Math.cos(a) * 0.25]} rot={[Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2]} m="blackMetal" />)}
      <Box size={[0.28, 0.1, 0.12]} pos={[0, 1.35, 0.9]} rot={[0.3, 0, 0]} m="plasticGrey" />
      <Box size={[0.22, 0.03, 0.005]} pos={[0, 1.36, 0.83]} rot={[0.3, 0, 0]} m="ledWhite" cast={false} />
    </G>
  )
}

/** CAD workstation: desk, twin monitors, chair. Operator sits on +Z side. */
export function CadDesk({ pos, rotY }: P) {
  return (
    <G pos={pos} rotY={rotY}>
      <Box size={[1.6, 0.04, 0.75]} pos={[0, 0.74, 0]} m="timber" />
      {[-0.75, 0.75].map((x) => <Box key={x} size={[0.05, 0.72, 0.65]} pos={[x, 0.36, 0]} m="blackMetal" />)}
      <Panel w={0.62} h={0.36} pos={[-0.34, 1.12, -0.22]} rot={[0, 0.15, 0]} m="cad" depth={0.03} />
      <Panel w={0.62} h={0.36} pos={[0.34, 1.12, -0.22]} rot={[0, -0.15, 0]} m="diag" depth={0.03} />
      <Box size={[0.05, 0.2, 0.05]} pos={[0, 0.86, -0.25]} m="blackMetal" />
      <Box size={[0.45, 0.02, 0.15]} pos={[0, 0.77, 0.1]} m="plasticBlack" />
      <Box size={[0.22, 0.2, 0.22]} pos={[0.55, 0.86, 0.05]} m="printPart" />
    </G>
  )
}

/** Shelving of finished printed parts (vents, caps, knobs, badges). */
export function PrintedPartsShelf({ pos, rotY, w = 1.8 }: P & { w?: number }) {
  const items: ReactNode[] = []
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 6; i++) {
      const x = -w / 2 + 0.18 + i * ((w - 0.36) / 5)
      const y = 0.95 + r * 0.45
      const m: MaterialKey = (i + r) % 3 === 0 ? 'printPartBlack' : 'printPart'
      const k = (i * 3 + r) % 4
      items.push(
        k === 0 ? <Box key={`${r}${i}`} size={[0.22, 0.08, 0.14]} pos={[x, y + 0.04, 0.15]} m={m} />
          : k === 1 ? <Cyl key={`${r}${i}`} r={0.06} rb={0.09} h={0.12} pos={[x, y + 0.06, 0.15]} m={m} seg={10} />
            : k === 2 ? <Box key={`${r}${i}`} size={[0.18, 0.14, 0.04]} pos={[x, y + 0.07, 0.12]} rot={[0, 0, 0.2]} m={m} />
              : <Cyl key={`${r}${i}`} r={0.05} h={0.16} pos={[x, y + 0.08, 0.15]} m={m} seg={8} />,
      )
    }
  }
  return (
    <G pos={pos} rotY={rotY}>
      {[0, 1, 2].map((r) => <Box key={r} size={[w, 0.03, 0.32]} pos={[0, 0.94 + r * 0.45, 0.16]} m="timberDark" />)}
      <Box size={[w, 1.6, 0.03]} pos={[0, 1.55, 0]} m="plaster" />
      <Box size={[w, 0.02, 0.02]} pos={[0, 2.38, 0.05]} m="ledLime" cast={false} />
      {items}
    </G>
  )
}
