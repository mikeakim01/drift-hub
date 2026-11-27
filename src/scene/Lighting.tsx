import * as THREE from 'three'
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Sky, Stars } from '@react-three/drei'
import { LAYOUT as L, rcx, rcz } from '../config/layout'
import { STANDARDS as S, GARAGE } from '../config/site'
import { bayAz, bayBz, VIEWS } from '../config/views'
import { setTimeOfDay } from '../materials/materials'
import { useStore } from '../state/store'
import { POLES } from '../site/SiteFixtures'

const SUN = new THREE.Vector3(-38, 44, 34) // south-west afternoon sun (Dar es Salaam, Dec)
const MOON = new THREE.Vector3(30, 50, -25)

/**
 * Day: low-afternoon sun with soft sky fill and studio-style reflection
 * environment. Night: moonlight + every fixture switched on.
 * The light count is constant (only intensities change) so toggling
 * day/night never triggers shader recompiles. Shadow maps are static and
 * re-rendered only when the scene changes.
 */
export function Lighting() {
  const night = useStore((s) => s.time) === 'night'
  const quality = useStore((s) => s.quality)
  const layers = useStore((s) => s.layers)
  const drawing = VIEWS[useStore((s) => s.view)].group === 'drawing'
  const { gl, invalidate, scene } = useThree()
  const sun = useRef<THREE.DirectionalLight>(null)
  const shadowFrames = useRef(30)

  useEffect(() => {
    setTimeOfDay(night)
    scene.background = new THREE.Color(night ? '#05080f' : '#bcd3e6')
    scene.fog = drawing ? null : new THREE.Fog(night ? '#05080f' : '#c9d9e6', 110, 320)
    gl.toneMappingExposure = night ? 1.0 : 1.0
    shadowFrames.current = 3
    invalidate()
  }, [night, drawing, gl, scene, invalidate])

  useEffect(() => {
    gl.shadowMap.autoUpdate = false
    shadowFrames.current = 3
    invalidate()
  }, [layers, quality, gl, invalidate])

  useFrame(() => {
    if (shadowFrames.current > 0) {
      gl.shadowMap.needsUpdate = true
      shadowFrames.current--
      invalidate()
    }
  })

  const map = quality === 'high' ? 4096 : 2048 // balanced = phones/tablets
  const k = night ? 1 : 0
  const lerp = (d: number, n: number) => d + (n - d) * k

  return (
    <>
      {!night && <Sky sunPosition={SUN.toArray()} turbidity={6} rayleigh={1.4} mieCoefficient={0.006} mieDirectionalG={0.85} distance={4000} />}
      {night && <Stars radius={180} depth={40} count={2500} factor={4} fade speed={0} />}

      <Environment key={night ? 'env-night' : 'env-day'} resolution={256} frames={1} environmentIntensity={night ? 0.25 : 0.85}>
        {/* base sky/ground tone so mirrors, glass and paint always have something to reflect */}
        <color attach="background" args={[night ? '#0c1222' : '#8fa3b6']} />
        <mesh position={[0, -40, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={300}>
          <planeGeometry />
          <meshBasicMaterial color={night ? '#05070b' : '#5d5a50'} side={THREE.DoubleSide} />
        </mesh>
        <Lightformer form="rect" intensity={night ? 0.3 : 2.4} color={night ? '#334466' : '#e8f2ff'} scale={[120, 60, 1]} position={[0, 60, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={night ? 0.2 : 1.6} color={night ? '#223355' : '#ffe9cf'} scale={[80, 18, 1]} position={[-60, 18, -30]} rotation={[0, Math.PI / 3, 0]} />
        <Lightformer form="rect" intensity={night ? 0.1 : 0.9} color="#dfe8f0" scale={[80, 14, 1]} position={[60, 12, 40]} rotation={[0, -Math.PI / 1.4, 0]} />
        <Lightformer form="ring" intensity={night ? 1.2 : 0.2} color="#c6ff00" scale={10} position={[0, 8, 60]} />
      </Environment>

      <hemisphereLight args={[night ? '#1a2440' : '#d6e8ff', night ? '#0a0a0a' : '#7a6a55', lerp(0.75, 0.12)]} />
      <directionalLight
        ref={sun}
        position={(night ? MOON : SUN).toArray()}
        color={night ? '#8fa6ff' : '#fff1dc'}
        intensity={lerp(3.1, 0.28)}
        castShadow
        shadow-mapSize={[map, map]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.035}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
        shadow-camera-near={5}
        shadow-camera-far={160}
      />

      <FixtureLights night={night} />
    </>
  )
}

/** Fixed set of 12 point lights (interiors always on; site lights at night). */
function FixtureLights({ night }: { night: boolean }) {
  const cw = L.carWash
  const p = (pos: [number, number, number], color: string, day: number, nightI: number, distance: number) => ({ pos, color, day, night: nightI, distance })
  const lights = [
    // car wash bays
    p([rcx(cw), S.washEaveHeight - 1.0, bayAz], '#f2f7ff', 28, 55, 16),
    p([rcx(cw), S.washEaveHeight - 1.0, bayBz], '#f2f7ff', 28, 55, 16),
    // sim lounge (lime ambient + cool task)
    p([rcx(L.sim), 3.4, L.sim.z0 + 2.6], '#c8ff4a', 14, 26, 12),
    p([rcx(L.sim), 3.4, L.sim.z1 - 2.0], '#ffe2b8', 10, 18, 10),
    // barbershop
    p([rcx(L.barber) + 1.5, 3.1, rcz(L.barber)], '#ffd29a', 16, 32, 11),
    // chill & grill
    p([rcx(L.bar) - 1.6, 2.8, L.bar.z0 + 4.0], '#ffbf73', 0, 30, 12),
    p([rcx(L.bar), 2.8, L.bar.z1 - 2.2], '#ffbf73', 0, 30, 12),
    p([L.bar.x1 - 1.2, 1.4, L.bar.z0 + 1.6], '#ff7a2a', 1.5, 6, 5),
    // site light columns
    ...POLES.map((pl) => p([pl.pos[0], pl.pos[1] + 6.2, pl.pos[2]], '#eef4ff', 0, 75, 24)),
    // garage workshop + 3D print lab
    ...(L.garage
      ? [
          p([rcx(L.garage.workshop) - 5, GARAGE.eave - 0.9, rcz(L.garage.workshop)], '#f2f7ff', 26, 50, 16),
          p([rcx(L.garage.lab), 3.0, rcz(L.garage.lab)], '#e8fff0', 12, 26, 10),
        ]
      : []),
  ]
  return (
    <group>
      {lights.map((l, i) => (
        <pointLight key={i} position={l.pos} color={l.color} intensity={night ? l.night : l.day} distance={l.distance} decay={1.6} />
      ))}
    </group>
  )
}
