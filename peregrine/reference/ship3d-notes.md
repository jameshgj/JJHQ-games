# Solid ship: notes

**Built.** 4,921 triangles, 4,235 vertices, one draw call. `assets/ship.bin` (97 KB), `ship.json`, `ship_art.jpg` (378 KB). `hero_chase.png` is no longer loaded.
- `.bin`: per vertex 8 int16 (x, y, z, part, normal, 0), then uint16 indices. Part: 0 hull, 1 nozzle, 2 engine throat. `.json`: radius, art boxes, nozzle positions.
- `engine.js`: `MESH_VS/FS`, `loadMesh`, `meshMat`, `meshAt` (craft point to world), a pass before sprites.
- `game.js`: `SHIP`, `TRIM`, chase branch in `draw()`. `hero.roll/pitch/yaw` follow speed; set `hero.pose=true` to drive them.
- TRIM adds 9 degrees nose-up, and up to 13.5 yaw when rolled, to show back or belly. Drawing only.

**Art.** Projection worked in one batch; no fallback. I moved the mesh outline and engines to match the art.

**Another craft.** Follow `ship_delta/`: `build_mesh.py`, `game_mesh.py mesh`, `views`, generate three pictures, `game_art.py` (its `ENDS`/`REAR` landmarks are read by eye, per picture). Add the name to `meshes:[...]`, then `S.meshes.push({mesh,x,y,z,roll,pitch,yaw,scale,gain,tint,sun,glow,glowCol,add})`.

**Hooks in `MESH_FS`.** `albedo`, `roughness`, `metalness`, `emissive`; then `sunTerm`, `fillTerm`, `specTerm`, `envTerm` (replace with an environment map lookup along `R`). Output is linear HDR times exposure.

**Still wrong beside the concept**
- Jagged edges, no anti-aliasing.
- Hull brighter and flatter; painted highlights do not move when it rolls.
- Nozzles burn to white, little ring detail.
- Shadow is the old picture, only narrowed or widened.
- Collisions, guns and shield ignore attitude.
- Phone speed not measured.
