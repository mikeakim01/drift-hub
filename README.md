# DRIFT HUB — Interactive 3D Architectural Model

**WASH. RACE. GROOM. CHILL. GRILL.**

A navigable, real-time 3D concept model of DRIFT HUB: a two-bay car wash with a **garage and 3D print lab behind it**, a three-rig sim lounge, a three-chair barbershop and an open-air Chill & Grill on one rectangular plot with **max 10 parking bays**. It's populated with staff and customers and includes a **cinematic tour**.

Stack: React 19 · TypeScript · Three.js · React Three Fiber · Drei · postprocessing · Zustand · Vite.
No external assets: every texture, sign and screen is generated procedurally, so the model works offline.

## Run

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # production build → dist/
npm run build:single   # one self-contained HTML → dist-single/index.html (for sharing)
```

## Deploy (Vercel)

`vercel.json` is included, so Vercel builds with `npm run build` and serves `dist/`.

* **From GitHub:** push the repo, then in Vercel choose **Add New → Project** and import the repo. It deploys automatically, and every push to `main` redeploys.
* **From your computer:** run `npx vercel` for a preview or `npx vercel --prod` for production.

## Change the plot size

Edit `src/config/site.ts`:

```ts
export const SITE = { width: 40, depth: 30, ... }   // metres, street frontage × depth
```

The garage is a rear strip configured in the same file:

```ts
export const GARAGE = { enabled: true, depth: 13, eave: 5.2, walkway: 1.5, apron: 4.0 }
```

With the garage on, the default plot is **40 × 43 m** (a 30 m main plot plus a 13 m garage strip). Set `enabled: false` to go back to 40 × 30.

Everything is derived from these values: zones, lanes, bays, buildings, cameras, dimension lines and the 2D plan (`src/config/layout.ts`). The layout engine **never places more than `maxParkingSpaces` (10) bays**. It reports warnings in the plan panel when a plot is too small, for example under ~40 × 30 m.

## Master plan (40 × 30 m placeholder)

| Zone | Size | Notes |
|---|---|---|
| Inbound lane (IN) | 6.0 m | one-way, northbound, left-turn entry (Tanzania drives on the left) |
| Rear lane | 4.0 m | wash bypass + service + emergency route, no stopping |
| Outbound lane (OUT) | 6.0 m | one-way, southbound, left-turn exit, raised zebra crossing |
| Parking | 10 bays (2.5 × 5.0 m) | 1 accessible bay + 1.2 m transfer zone, 2 vacuum bays |
| Car wash | 11.5 × 9.7 m, 6.0 m eave | two 4.4 m drive-through bays, west → east |
| Sim lounge | 10.5 × 9.5 m | 3 rigs, spectator tier, leaderboard |
| Barbershop | 10.5 × 7.0 m | 3 stations, glazed frontage, independent entrance |
| Chill & Grill | 10.5 × 11.5 m | pergola dining, bar, grill line (staff only), lounge deck, TV, DJ |
| Service yard | 5.0 × 6.5 m | wash plant room, 2 × 5,000 L tanks, LPG cage, bins, generator |
| Pedestrian spine | 3.0 m | separated from vehicles by a 1.5 m planted buffer + bollards |
| Garage workshop | 28.1 × 9.0 m, 5.2 m eave | tyre bay 6.0 m · engine bay 6.5 m with a 4 t two-post lift · customization bay 7.0 m · parts & tyre store |
| Garage apron | 19.5 × 4.0 m | drop-off off the rear lane; cars never queue in the wash or parking lanes |
| 3D print lab | 8.8 × 6.5 m | 2 large-format + 4 desktop FDM printers, 2 resin printers, scanner, CAD station, parts display |
| Garage reception | 8.8 × 5.7 m | desk, lounge, coffee bar; reached by a walkway from the spine (no lane crossing) |

### Garage workflow
Cars come in from the street, use the one-way loop, then the rear lane, and stop on the garage apron for drop-off. From there they go into the tyre, engine or customization bay. Owners walk along the protected customer path to reception, where they can watch their parts being designed and printed in the lab. The printed parts are fitted in the customization bay.

## Controls

* **Orbit:** left-drag rotates, right-drag pans, the wheel zooms. On touch, use one finger to rotate and two to pinch or pan.
* **Views:** Isometric, Bird's-eye, Street, Plan, Front and Side elevations, and Interiors. The plan and elevations use a long-lens camera and turn on labels and dimensions.
* **Walk:** W A S D moves, Shift runs, drag looks around, Q/E turn. Tablets get an on-screen pad. Walls are walk-through.
* **Click** a building or a marker to see its name, description, features and specifications, with buttons for interior, exterior and cutaway views.
* **Layers:** buildings, roofs (cutaway), interior fit-out, furniture, vehicles, parking, landscaping, labels, dimensions and hotspots.
* **Tour:** a 10-shot cinematic flythrough of about 80 s: arrival, wash, garage service, customization, print lab, sim lounge, barbershop and Chill & Grill at evening. It has captions and letterbox bars. Space pauses and Esc exits.
* **Cinematic:** a slow ambient camera with no captions that loops forever. It drifts through 8 eased drone moves (high orbit, street glide, rising reveal, spine walk, Chill & Grill push-in, garage line, overhead drift, low orbit) with soft fades between them. Speed is 0.5×, 1× or 2×, and the 2.39:1 letterbox and day/night are toggleable. Controls hide after 2.6 s idle. Use ← → to change moves, Space to pause and Esc to exit. Moves are defined in `src/config/cinematic.ts`.
* **People:** about 90 people, including car wash crew in lime hi-vis, mechanics, a wrap installer, print lab technicians, barbers, bar and grill staff, a DJ, sim drivers, security and customers. Some of them walk around the site.
* **Live animation** (Layers panel): walking people. Turn it off to save battery, and the scene renders only on demand.
* **Day/Night**, plus **render quality** (High adds bloom and MSAA; Balanced is lighter for tablets).

### Drone mode

The **Drone** button switches to a free-flying camera with inertia, banking and a stabilised gimbal. It takes off from wherever you are, so entering it from walk mode lifts you straight up from the ground.

* **Keyboard:** <kbd>W A S D</kbd> fly · <kbd>Q</kbd>/<kbd>E</kbd> yaw · <kbd>Space</kbd>/<kbd>Shift</kbd> climb and descend · drag or wheel to tilt the gimbal
* **Shortcuts:** <kbd>1 2 3</kbd> Cine, Normal or Sport (3, 8 or 18 m/s) · <kbd>H</kbd> return home · <kbd>P</kbd> save a PNG photo · <kbd>Esc</kbd> land
* **Phones and tablets:** two thumbsticks, mode 2. The left stick climbs and turns, and the right stick flies.
* **Display:** compass, altitude, distance from home, horizontal and vertical speed, and gimbal tilt. The site plan marker follows the drone.
* **Limits:** 120 m ceiling, 150 m range from the site, never below 0.5 m.

### Site layouts

The **Layout** button switches between three site plans. All three share the same brief.

* **Layout 1, Street-front bar.** The original plan. The Chill & Grill sits on the street with the sim lounge at the back. 40 × 43 m plot, 10 bays.
* **Layout 2, Courtyard hub (recommended, the default).** The Chill & Grill sits at the heart of the site, beside the wash exit, garage reception and service yard. The sim lounge is in the middle, and the glazed barbershop takes the street corner with a 1 m forecourt. 40 × 43 m plot, 10 bays.
* **Layout 3, Hub + parking.** Layout 2 on a plot 11 m deeper (40 × 54 m). It has 18 bays (cap 20) and three washroom blocks:
  * Garage: staff WC with shower, plus an accessible WC
  * Courtyard, between the bar and the sim lounge: ladies, gents, accessible and baby change
  * Street plaza with seating: ladies, gents and accessible

Your choice is saved in the browser. You can also link straight to a plan with `#plan=1`, `#plan=2` or `#plan=3`. Plans are defined in `src/config/plans.ts`: the east-side building order, forecourt width, plot depth, parking cap and washrooms. The layout engine derives everything else.

### Mobile

Phones are fully supported in both portrait and landscape:

* **Aspect-aware cameras.** On narrow screens, overview and drawing views dolly back so the whole site stays in frame. Eye-level, interior, tour, cinematic and walk cameras widen their vertical FOV to keep the horizontal field of view (`adaptView` / `fovFor` in `src/config/views.ts`).
* **Touch UI.** The info and layers panels become bottom sheets, there's a compact top bar, and the walk pad sits clear of the hint. Hotspots are smaller.
* **Safe areas.** The layout follows notch and home-indicator safe areas (`viewport-fit=cover`, `100dvh`), and pull-to-refresh is disabled.
* **Lighter rendering by default.** Touch devices start on Balanced quality (no bloom, DPR ≤ 1.5, 2K shadows) and skip `backdrop-filter`. You can still switch to High in the settings.

Automation and presentation hook: `window.driftHub.store.getState().goView('top')`.

## Code structure

```
src/
  config/      site.ts (dimensions & standards) · layout.ts (master-plan engine) · tour.ts (guided tour) · cinematic.ts (ambient moves)
               facilities.ts (info panel content) · views.ts (camera presets)
  materials/   materials.ts (central PBR library, day/night emissives) · textures.ts (procedural)
  components/  primitives (Box/Block/Wall/CurtainWall/Layer…) · Static (per-material merging) · merged (markings)
  site/        Terrain · Boundary · Circulation · Parking · Landscaping · SiteFixtures · Population (people + walkers)
  buildings/   CarWash · Garage (workshop + 3D print lab) · SimLounge · Barbershop · ChillGrill · ServiceYard
  objects/     Vehicle(s) · Person · GarageEquipment · RacingRig · BarberStation · Furniture · WashEquipment · Trees · Fixtures
  scene/       Experience · Lighting · CameraRig (orbit + walk) · Tour · Cinematic · Live
  annotations/ overlay (screen-space anchors) · Hotspots · Annotations (labels, dimensions)
  ui/          TopBar · Panels (layers, info, help, walk pad) · SitePlan (live 2D plan) · Icon
  state/       store.ts (Zustand)
```

### Performance notes
* `frameloop="demand"`: the scene only renders when something changes.
* Static meshes are merged per material and layer (about 1,900 → about 400 draw calls).
* Shadow maps are static and re-rendered only when layers or time of day change.
* The light count stays fixed between day and night, so toggling never recompiles shaders.

## Design assumptions to confirm
* The plot is a 40 × 30 m placeholder; replace it with the survey. The garage adds 13 m at the rear, which requires extra land behind the current plot.
* Left-hand traffic and a December afternoon sun (Dar es Salaam).
* Car-wash water tanks and plant are in the service yard, linked by an underground duct.
* Cars inside wash bays are being serviced and are not counted as parked.
