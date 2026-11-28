import { Washrooms, Plaza, BarScreenWall } from '../buildings/Washrooms'
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { useStore } from '../state/store'
import { Layer } from '../components/primitives'
import { Lighting } from './Lighting'
import { CameraRig, WalkControls } from './CameraRig'
import { DroneControls } from './Drone'
import { Terrain } from '../site/Terrain'
import { Boundary } from '../site/Boundary'
import { Circulation } from '../site/Circulation'
import { Parking } from '../site/Parking'
import { Landscaping, StreetTrees } from '../site/Landscaping'
import { Static } from '../components/Static'
import { SiteFixtures } from '../site/SiteFixtures'
import { CarWash } from '../buildings/CarWash'
import { SimLounge } from '../buildings/SimLounge'
import { Barbershop } from '../buildings/Barbershop'
import { ChillGrill } from '../buildings/ChillGrill'
import { ServiceYard } from '../buildings/ServiceYard'
import { Garage } from '../buildings/Garage'
import { Vehicles } from '../objects/Vehicles'
import { Projector } from '../annotations/overlay'
import { LiveTicker } from './Live'
import { TourPlayer } from './Tour'
import { CinematicPlayer } from './Cinematic'
import { People, Walkers } from '../site/Population'
import { DimensionLines } from '../annotations/Annotations'

/** Scene graph root: site → circulation → buildings → objects → annotations. */
export function Experience() {
  const nav = useStore((s) => s.nav)
  const quality = useStore((s) => s.quality)
  const night = useStore((s) => s.time) === 'night'
  return (
    <>
      <Lighting />
      <CameraRig />
      <LiveTicker />
      <TourPlayer />
      <CinematicPlayer />
      {nav === 'walk' && <WalkControls />}
      {nav === 'drone' && <DroneControls />}

      {/* 1–2. plot, terrain, circulation */}
      <Terrain />
      <Static>
        <Boundary />
      </Static>
      <Circulation />
      <Parking />
      <Static>
        <SiteFixtures />
      </Static>
      <Layer k="landscaping">
        <Landscaping />
      </Layer>
      <Layer k="landscaping" merge={false}>
        <StreetTrees />
      </Layer>

      {/* 3–5. buildings, interiors, equipment */}
      <CarWash />
      <SimLounge />
      <Barbershop />
      <ChillGrill />
      <ServiceYard />
      <Washrooms />
      <Plaza />
      <BarScreenWall />
      <Garage />

      {/* 6. vehicles */}
      <Layer k="vehicles">
        <Vehicles />
      </Layer>

      {/* people: staff on shift, customers, spectators (+ animated walkers) */}
      <Layer k="people">
        <People />
      </Layer>
      <Layer k="people" merge={false}>
        <Walkers />
      </Layer>

      {/* 9. annotations */}
      <Projector />
      <DimensionLines />

      {quality === 'high' && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1.0} luminanceSmoothing={0.2} intensity={night ? 0.9 : 0.35} radius={0.7} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  )
}
