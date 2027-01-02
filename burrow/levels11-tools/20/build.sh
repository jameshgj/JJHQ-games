# gen20 with any parameters, then the level's files. usage: bash build.sh [key=value ...]
cd /home/claude/work/critter && python3 /home/claude/studio/burrow/levels11-tools/20/gen20.py levels/last-light "$@" && python3 tools/blueprint.py levels/last-light && cp levels/last-light/start.jpg levels/last-light/start_flat.jpg
