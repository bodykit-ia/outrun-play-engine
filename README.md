# OUTRUN PLAY ENGINE

**Version 0.3 — Reactor Escape**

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
