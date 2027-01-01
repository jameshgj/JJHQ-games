# gen14 with any parameters, then the level's files. usage: bash build.sh [key=value ...]
cd /home/claude/work/critter && python3 /home/claude/studio/burrow/levels11-tools/14/gen14.py levels/the-scout "$@" && python3 tools/blueprint.py levels/the-scout && cp levels/the-scout/start.jpg levels/the-scout/start_flat.jpg
