# OUTRUN PLAY ENGINE

**Version 0.11 — Immersive Lighting**

Mobile-first scripted 3D fitness episode prototype for OUTRUN PLAY FITNESS. Three.js 0.160.1, WebGL, HTML and JavaScript. No paid services or API keys. Internet access is needed for the pinned Three.js CDN module.

## Run
Enable GitHub Pages from Settings > Pages > Deploy from a branch > main > / (root). Open the resulting site in Safari on iPhone, rotate to landscape, choose BALANCED and 1 MIN TEST. Tap START MISSION. If performance is poor, try LOW. Use the iPhone screen recorder for test footage.

## Implemented
- Automatic first-person course, 60/240/300 second durations.
- Three procedural environments, lava gaps, barriers, dodge obstacles and robot targets.
- English advance cues, stick-figure demonstration, progress and scripted pursuit indicators.
- Guardian finale, animated hands, scripted hits, effects and planned exercise totals.
- Graphics presets and FPS indicator; stops when the browser is hidden.

## Limitations
Early prototype, not a finished production engine. Procedural geometry, no imported realistic models, no real motion detection, no direct video export. All counts and outcomes are scripted. Browser execution and device performance require validation on target iPhone. Use clear space, low-impact alternatives, and adult supervision as appropriate.

Source is public for prototype hosting; no project license has been granted. Three.js is separately distributed under its MIT license.

## V0.2 / V0.3 updates
- Procedural PBR metal textures, environment reflections, animated lava, silhouette cutout walls, static mesh instancing, side-mounted exercise HUD.
- V0.3 imports the animated RobotExpressive GLB once and clones its skeleton for actors; includes a bounded load timeout and procedural fallback. The start menu indicates which mode loaded.
- Stationary final encounter with scripted damage, attack animation (when available), hit recoil and defeat; improved jump trajectory and gap geometry.
- Browser downloads the GLB and version-pinned Three.js modules at runtime. No subscription or API keys. Rendering, animations, performance and long sessions still need target-device testing.

### Asset credits
RobotExpressive — Tomás Laulhé (Quaternius), modifications and glTF conversion by Don McCurdy. CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/ . Source: https://github.com/mrdoob/three.js/tree/r160/examples/models/gltf/RobotExpressive . Used at resized scale with scripted animation selection. This is a stylized robot, not a photorealistic character.

## V0.4
- Continuous analytic 3D route with bank-free camera, curves, hills and elevated bridge deck, shared path coordinate frames for props, targets and camera, and exact section boundary geometry.
- Animated lava plane below the bridge, suspension cables and cavern scenery.
- Separate circular stationary guardian arena, reactor and illuminated rings. Preserves imported animated robot with fallback.
- JavaScript syntax checked; numeric route slope and continuity checked for all three durations. Safari WebGL rendering, exercise timing and sustained FPS are not yet verified on-device.

## V0.5
- HIGH (default) accelerates from 11 to 15.5 scene units/s before slowing into the arena; STANDARD uses 9 to 11.5. Speed HUD assumes scene units are meters. Displayed speed is virtual, not actual exercise speed.
- Analytic distance/time mapping keeps obstacles and lava gaps aligned with variable speed. Two rhythm options, progressive exercise density, short alternating punch combos, and separate slower whole-body intervals.
- Animated flying drone targets and scripted lateral chase flybys, simulated pursuit distance HUD, guardian energy armor and attack telegraph. Preserves prior procedural fallback and animated imported robot.
- JS syntax and timeline calculations checked for 60/240/300 seconds and both intensities. HIGH schedules 20/81/101 actions respectively; minimum interval between running-stage actions is approximately 2.49 s; 1.5 s intervals are reserved for boss punch combinations. All gap centers aligned to deck sections in numeric tests. No real motion sensing; Safari visuals and sustained performance require device validation. Use comfortable movement speed, low-impact alternatives and adequate space.

## V0.6
- Three destructible targets: cargo crates, drones and robots. Scripted impacts hide targets and spawn rotating 3D debris with ballistic trajectories and fading shock rings. Debris pool is limited to 96 instanced fragments, not mesh-specific fracture simulation.
- Alternating left/right punch cues; selected HIGH boss strikes are hooks, with distinct arm motion. Moving barriers slide into place ahead of the scheduled dodge/duck. Scripted score, strike count, destruction notices and end-of-mission target totals.
- Preserves HIGH/ STANDARD speed and existing episode duration options. Syntax and timeline checks for all six duration/intensity combinations passed; HIGH 4-minute plan has 81 actions including 32 strikes and 26 ordinary targets (9 crates, 8 drones, 9 robots), plus final guardian, and 6 moving obstacles. No physical input sensing. WebGL rendering, visual quality, and sustained mobile FPS still require device verification.

## V0.7
- Redesigned upper HUD with angular panels, progress and pursuit icons, time remaining, animated cue meter, level-transition banners and score. English interface.
- Original articulated SVG athlete with 12 pose states (run, jump, duck, squat, left/right dodge, reach up, star pose, left/right punch, left/right hook) and interpolated motion. Not a photorealistic 3D avatar.
- End screen reports scripted mission time, score, jumps, punches, dodges, ducks/squats, body poses, targets and virtual distance, with replay or mission selection.
- Prior speed, duration options and combat systems retained. Syntax, static DOM identifiers and avatar pose structure checked; Safari visual and performance testing remains necessary. No actual user exercise tracking.

## V0.8
- Select from Reactor Escape, Alien Invasion and The Ghost Pirate, each with a separate three-zone sequence, route profile, exercise pattern, scenery and finale. Alien scenery features hive pods, organic ribs, acid surface and a procedural alien boss. Pirate scenery uses wooden decks, barrels, sails, cannons, sea and a procedural ghost captain. Reactor retains the imported animated robot with fallback.
- Alternative worlds use procedural mesh assets and simple joint animations, not externally sourced AAA environments; shared drones, silhouette walls, and destruction mechanics remain. No audio or direct MP4 export yet.
- All 18 mission/duration/intensity schedules checked for timing and gap alignment. Syntax and DOM wiring checked. Actual Safari rendering, sustained FPS and graphical appearance remain unverified on target device.

## V0.9 — Realism Edition
- Adds optional photographic PBR color, OpenGL normal and roughness maps from Poly Haven at 1K resolution. Selected assets: [Metal Plate](https://polyhaven.com/a/metal_plate), [Wood Planks](https://polyhaven.com/a/wood_planks), [Rock Boulder Cracked](https://polyhaven.com/a/rock_boulder_cracked), CC0. Browser loads them from the public CDN; built-in textures remain available if a request fails. The menu shows confirmed loaded sets. Live CDN requests and actual rendered quality have not been verified on Safari.
- Moving directional shadows, 512/1024 shadow map resolutions in Balanced/High; low disables shadows and optional atmospheric particles. Higher-detail rocky geometry, cinematic lighting, procedural cloud cover and particles, water/acid surface shader with Fresnel-like reflection and foam, lava shader with animated turbulence and distance fog. These are approximations, not ray-traced reflections or full fluid simulation.
- Keeps the three selectable missions, exercise schedules and the existing separate Mars link. Syntax, static DOM identifiers and 18 timeline combinations checked. Actual visual quality, shader compilation, asset downloads and sustained device FPS require real browser testing. No video export in this release.

## V0.10 — Cinematic Detail
- Optional 1K glTF models from Poly Haven: [Barrel 03](https://polyhaven.com/a/barrel_03), [Wine Barrel 01](https://polyhaven.com/a/wine_barrel_01), [Boulder 01](https://polyhaven.com/a/boulder_01). CC0 source assets; metadata-based download limits when metadata is available, triangle budgets, timeouts and procedural fallback. External asset download and rendering not yet verified in Safari.
- Beveled industrial armor and structural elements, additional pipes, seams, robot joints, alien shell plates, pirate clothing and facial details. Imported assets reuse geometry and materials. Procedural characters remain stylized.
- Adaptive internal resolution for Balanced and High, with sustained low-FPS detection and recovery, preserving gameplay timeline. LOW omits optional model clones. Resolution scale may decrease to 65% of its selected starting value; no guaranteed frame rate.
- Preserves three selectable missions and separate Mars mission link. Syntax, static DOM identifiers and all 18 timeline combinations checked; real browser, GPU shader compilation, asset downloads and visual quality still require target-device tests. Direct video export not implemented.

## V0.11 — Immersive Lighting
- Twelve architectural layouts (four per existing world), selected deterministically in blocks of eight track segments. Existing arenas and episode timelines are retained; decorative objects are kept outside the central running lane. The HUD identifies the active layout.
- Optional 1K HDRI environment maps from Poly Haven, CC0: [Machine Shop 01](https://polyhaven.com/a/machine_shop_01), [Workshop](https://polyhaven.com/a/workshop), [Kloppenheim 07 Pure Sky](https://polyhaven.com/a/kloppenheim_07_puresky). RGBE loader and PMREM environment conversion with original procedural fallback. External assets have not been loaded or visually verified in a browser during development.
- Simulated volumetric light cones, optional screen-space glow and subtle vignette in HIGH, automatically disabled at lower render scale; no ray tracing, real volumetric scattering or guaranteed frame rate. LOW and BALANCED avoid the full-size postprocess render target.
- Syntax, HTML identifiers, all 18 existing exercise timelines and layout coverage checked. Separate Mars link and older engine files preserved. Actual WebGL compilation and device performance still require Safari testing; direct MP4 export is not implemented.

## Engine 3.2 — Evolution Protocol
Independent mission at `evolution.html`, based on V0.11. Fixed 300-second schedule: Jungle Gate, Lost City, Sky Bridge, Crystal Mine and Guardian’s Arena. Levels start at 0, 60, 120, 180 and 240 seconds; unlock overlays run 57–60, 117–120, 177–180 and 237–240. Scripted victory overlay 297–300. Plan has 76 actions: 25 jumps, 21 dodges, 7 ducks, 3 squats, 15 punches, 5 uppercuts, and 22 two-action combos. No motion tracking. Original avatar ZIP files were unavailable; the mission does not substitute other demonstration characters, and image slots are empty until verified originals are assigned. Geometry, shadows, HDRI and PBR derive from V0.11, with new procedural trees, ruins, bridges and crystals, not photorealistic assets. `evolution-render.mjs` supports monotonic frame stepping and silent H.264 export at 1920x1080 60fps, two compression levels. Full render requires `evolution-originals/manifest.json` mapping verified source images to movement keys; the renderer refuses to run without the required files. Workflow includes ffprobe and full decode verification; neither MP4 has been generated or validated. Static schedule/syntax/DOM checks passed. Browser smoke and Safari visual verification pending.

## Engine 3.3 — Cinematic Render (experimental branch)
- Evolution Protocol keeps the same five one-minute levels, exercise events, HUD and original-avatar requirements.
- HIGH adds the Three.js r160 EffectComposer pipeline: RenderPass, 16-sample SSAOPass, UnrealBloomPass and OutputPass (ACES/sRGB). Half-float HDR is capability-gated. Half-float MSAA uses 4 or 2 samples only when reported by WebGL2; no unsupported sample count is forced. Legacy glow/direct rendering remains available; expensive passes are disabled at reduced adaptive resolution and in BALANCED/LOW.
- HIGH requests up to 2048 shadow-map resolution, bounded by GPU max texture size. Procedural floor and metal textures now have 512x512 pixels with generated tangent-space normal maps; optional photographic PBR downloads retain precedence. These are procedural height approximations, not measured surface geometry.
- Capture waits for the optional cinematic addon setup along with other assets. No change to exercise schedule or original avatar requirements.
- JavaScript syntax checked. Actual GPU shader compilation, browser smoke tests, Safari FPS, asset availability and MP4 export are **not verified**. Original avatar assets remain required. Parallax mapping, scene planar reflections, real temporal motion blur, SSAA and baked lightmaps are not implemented by this branch. Existing HDRI/PMREM is not a baked lightmap.
