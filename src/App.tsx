import * as THREE from 'three'
import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Experience } from './scene/Experience'
import { VIEWS } from './config/views'
import { useStore, IS_MOBILE } from './state/store'
import { TopBar } from './ui/TopBar'
import { LayersPanel, InfoPanel, HelpPanel, WalkPad } from './ui/Panels'
import { SitePlan } from './ui/SitePlan'
import { LayoutPicker } from './ui/LayoutPicker'
import { DroneHud } from './ui/DroneHud'
import { TourOverlay } from './ui/TourOverlay'
import { CineOverlay } from './ui/CineOverlay'
import { OverlayLayer } from './annotations/overlay'
import { HotspotOverlay } from './annotations/Hotspots'
import { LabelsOverlay, DimLabelsOverlay } from './annotations/Annotations'

export default function App() {
  const quality = useStore((s) => s.quality)
  const time = useStore((s) => s.time)
  const touring = useStore((s) => s.nav === 'tour' || s.nav === 'cine')
  const droning = useStore((s) => s.nav === 'drone')
  const [ready, setReady] = useState(false)
  return (
    <div className={`app ${time} ${touring ? 'touring' : ''} ${droning ? 'droning' : ''} ${IS_MOBILE ? 'mobile' : ''}`}>
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        frameloop="demand"
        dpr={quality === 'high' ? [1, 2] : [1, 1.5]}
        gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
        camera={{ position: VIEWS.iso.pos, fov: VIEWS.iso.fov, near: 0.1, far: 2500 }}
        onCreated={({ gl, scene }) => {
          ;(window as unknown as { driftHub: { scene?: unknown } }).driftHub.scene = scene
          ;(window as unknown as { driftHub: { gl?: unknown; scene?: unknown } }).driftHub.gl = gl
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.outputColorSpace = THREE.SRGBColorSpace
          requestAnimationFrame(() => setReady(true))
        }}
      >
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>
      <OverlayLayer>
        <DimLabelsOverlay />
        <LabelsOverlay />
        <HotspotOverlay />
      </OverlayLayer>
      <TopBar />
      <LayersPanel />
      <InfoPanel />
      <SitePlan />
      <LayoutPicker />
      <DroneHud />
      <WalkPad />
      <HelpPanel />
      <TourOverlay />
      <CineOverlay />
      <div className="tagline">WASH<i>.</i> RACE<i>.</i> GROOM<i>.</i> CHILL<i>.</i> GRILL<i>.</i></div>
      {!ready && <div className="loading"><span className="brand-mark">DRIFT<i>/</i>HUB</span><small>Building model…</small></div>}
    </div>
  )
}
