#!/bin/sh
cd /home/claude/work/out/levels11/12 && cp demo.js /home/claude/work/critter/levels/blue-ice/demo.js && python3 gen.py && cd /home/claude/work/critter && python3 tools/blueprint.py levels/blue-ice && cp levels/blue-ice/start.jpg levels/blue-ice/start_flat.jpg && node tests/sim.mjs blue-ice
