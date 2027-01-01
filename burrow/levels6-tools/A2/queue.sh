# runs the waiting long jobs one after another, once the pid given as $1 has ended
A=/home/claude/work/out/levels6/A2
while [ -n "$1" ] && kill -0 "$1" 2>/dev/null; do sleep 30; done
shift
for f in "$@"; do sh $A/$f; done
