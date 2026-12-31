# How the game's lemming sheet is made (reproduced exactly)

Sheet: /home/claude/work/critter/assets/lem.webp, 2048 x 1280, 8 cells across x 4 rows (row 4 has one empty cell), cell 256 x 320, WEBP quality 88, method 6.
Each cell is a 384 x 480 render reduced with LANCZOS and pasted (not alpha-composited). Packer: work/pack_burrow.py.
Render: VIEW=sprite CUTE=1.0 HAIRW=1.5 RES=384 SPP=32 NHAIR=70000, generator defaults for the rest (KEYDIR 0.35,0.50,-0.79, SUN 5.5, SKY 0.9, EXPO -0.2, ORTHO 44, ASPECT 1.25).
Feet: character origin at the middle of the cell across, ground at 0.86 of the height (pixel x 128, y 275 of a cell). The page draws a cell 55 x 68.75 level units with that point on the lemming's position.

Proof: walk_0 and digc_1 rendered with today's generator equal the original frame files pixel for pixel; packing the 31 original files again gives the present lem.webp byte for byte.

| cell | frame | POSE | PHI | coat 1 file (under work/out/kin) |
|---|---|---|---|---|
| 0 | walk_0 | walk | 0 | walkC/w_0.png |
| 1 | walk_1 | walk | 0.125 | walkC/w_1.png |
| 2 | walk_2 | walk | 0.25 | walkC/w_2.png |
| 3 | walk_3 | walk | 0.375 | walkC/w_3.png |
| 4 | walk_4 | walk | 0.5 | walkC/w_4.png |
| 5 | walk_5 | walk | 0.625 | walkC/w_5.png |
| 6 | walk_6 | walk | 0.75 | walkC/w_6.png |
| 7 | walk_7 | walk | 0.875 | walkC/w_7.png |
| 8 | guard | guard | 0 | sprC/guard.png |
| 9 | fall | fall | 0 | sprC/fall.png |
| 10 | fall2 | fall2 | 0 | animC/fall2_0.png |
| 11 | float | float | 0 | sprC/float.png |
| 12 | climb | climb | 0 | sprC/climb.png |
| 13 | front | front | 0 | animC/front_0.png |
| 14 | land | land | 0 | animC/land_0.png |
| 15 | wave | wave | 0 | animC/wave_0.png |
| 16 | digc_0 | digc | 0 | animC/digc_0.png |
| 17 | digc_1 | digc | 0.25 | animC/digc_1.png |
| 18 | digc_2 | digc | 0.5 | animC/digc_2.png |
| 19 | digc_3 | digc | 0.75 | animC/digc_3.png |
| 20 | tunnel_0 | tunnel | 0 | animC/tunnel_0.png |
| 21 | tunnel_1 | tunnel | 0.25 | animC/tunnel_1.png |
| 22 | tunnel_2 | tunnel | 0.5 | animC/tunnel_2.png |
| 23 | tunnel_3 | tunnel | 0.75 | animC/tunnel_3.png |
| 24 | buildc_0 | buildc | 0 | animC/buildc_0.png |
| 25 | buildc_1 | buildc | 0.25 | animC/buildc_1.png |
| 26 | buildc_2 | buildc | 0.5 | animC/buildc_2.png |
| 27 | buildc_3 | buildc | 0.75 | animC/buildc_3.png |
| 28 | exitA | exitA | 0 | animC/exitA_0.png |
| 29 | exitB | exitB | 0 | animC/exitB_0.png |
| 30 | exitC | exitC | 0 | animC/exitC_0.png |
