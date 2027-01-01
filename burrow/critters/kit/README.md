# Critter bake kit (lemming in winter woollies, shape 1.3 "rounder")

## Run one coat from a fresh clone (from this folder)
    pip install -r requirements.txt          # Python 3.13; bpy 5.3.1 is Blender as a Python package
    python3 bake2.py --coats winter --out ../bake --hero --threads 2
    python3 pack2.py --in ../bake --out ../sheets && python3 sheet_check.py --sheets ../sheets --coat winter

Coats, by number: 1 asnow, 2 smallcap, 3 longcape, 4 rusty, 5 golden, 6 palebib, 7 winter, 8 summer, 9 brown (`--coats` takes names, numbers or `all`).
Each coat's wool is in WOOLS.md, which bake2.py reads. `--look` defaults to 1.3 (the shape chosen).

## Needs
- Python 3.13 with the packages in requirements.txt. No GPU, no Blender app.
- No asset files at all: a critter render reads nothing but this folder (not the HDRI, not any texture). Proof frames were rendered with ASSETS pointing nowhere.

## Time (measured on one thread of a busy 2-core machine; the estimate is for two free cores with --threads 2)
| | measured | two free cores (estimate) |
|---|---|---|
| one cell (384 x 480, 32 spp) | about 52 s | about 30 s |
| one close-up (1024 x 1280, 32 spp, 140000 hairs) | about 425 s | about 200 s |
| one coat: 34 cells + 4 close-ups | about 58 min | about 30 min |

Run one bake at a time per two cores. It can be stopped and started: frames that exist are skipped. Each frame gets a line in OUT/times.txt and a log beside it.

## How to tell it worked
- bake2.py ends with "all N frames are there" and exits 0.
- pack2.py exits 0 and writes lem_N.webp (2048 x 1600) and hero_N.webp (2560 x 800); with coat 1 also jobs.webp (840 x 120).
- sheet_check.py prints "no cell is empty or cut off", exits 0, and writes check_N_name.jpg to look through by eye.

## Sheet layout
8 cells across, 5 rows, cell 256 x 320, feet at pixel (128, 275). Cells 0 to 30 as in the old lem.webp; 31 joy, 32 wave_1, 33 front_blink; the rest empty.
In `joy` (cell 31) the critter is in the air with its origin where a standing one's is: its lowest pixel is 21 px above the feet point (row 254 of the 320-row cell, feet point 275).
hero_N.webp: front, front_blink, wave, wave_1, each 640 x 800, same framing as a cell.

## Settings the generator takes (bake2.py sets them)
VIEW=sprite CUTE=<look> HAIRW=1.5 COAT WOOL WOOL2 POSE PHI RES SPP NHAIR THREADS OUT. With no WOOL and CUTE=1.0 it renders the old frames pixel for pixel.
