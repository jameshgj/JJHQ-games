# Writes the five blueprints (levels 6 to 10) and their demo.js files.  python3 gen2.py [names]
import json,sys
L='/home/claude/work/critter/levels/'
def rect(m,x0,y0,x1,y1,crisp=True): 
    s={"mat":m,"rect":[x0,y0,x1,y1]}
    if crisp: s["crisp"]=True
    return s
def poly(m,pts,crisp=False):
    s={"mat":m,"poly":pts}
    if crisp: s["crisp"]=True
    return s
def room(x0,x1,ceil,floor):
    "a cave with soft upper corners and a flat floor"
    return poly("air",[[x0,ceil+14],[x0+16,ceil],[x1-16,ceil],[x1,ceil+14],[x1,floor],[x0,floor]])
def ground(top,soil=640):
    return [{"mat":"snow","band":[0,480],"top":top,"bottom":soil+80},
            {"mat":"soil","band":[0,480],"top":soil,"bottom":1040,"wobble":[7,0]},
            {"mat":"stone","band":[0,480],"top":975,"bottom":1040,"wobble":[8,0]}]
def pool(x0,x1,floor,depth=34):
    "water in an ice basin sunk into a floor"
    return [rect("ice",x0-10,floor+2,x1+10,floor+depth+10),rect("air",x0,floor-4,x1,floor+6),rect("water",x0,floor+6,x1,floor+depth)]
def bp(name,kicker,start,hint,jobs,spawn,door,teaches,solution,shapes,labels=None,seed=None):
    d={"name":name,"kicker":kicker,"start":start+" Eight must get home. Try for all ten.","allHome":"All ten are home.","lostHint":hint,
       "total":10,"need":8,"jobs":jobs,"spawn":spawn,"door":door,"teaches":teaches,"solution":solution,"shapes":shapes}
    if labels: d["labels"]=labels
    if seed is not None: d["organic_seed"]=seed
    return d
def step(t,x,y): return {"text":t,"at":[x,y]}
def demo(comment,head,entries):
    return "// "+comment+"\n// Each entry is used once, on the first living lemming that matches `when`.\n\n"+head+"\nexport default [\n"+",\n".join(entries)+"\n];\n"
LEVELS={}

# ---- 6 Up and Over
def up_and_over():
    F,E,W,D=560,235,64,12
    shapes=ground(330)+[
      poly("air",[[72,F-105],[97,F-125],[420,F-125],[450,F-102],[450,F],[72,F]]),
      rect("air",72,F-30,450,F), rect("snow",72,F,450,F+40), rect("ice",E-12,F+2,E+W+12,F+D+14), rect("air",E,F-2,E+W,F+D)]
    b=bp("Up and Over","Lesson 5","A gap in the floor is in the way, and its sides are too steep to climb.","Start the steps a little way back from the gap.",
      {"build":3},{"x":94,"y":F,"dir":1},{"x":405,"y":F},"Build lays steps up and ahead, the way the lemming faces.",
      [step("Build, a little way back from the gap.",192,F-26),step("Everyone walks up and over to the door.",300,F-64)],shapes)
    d=demo("One build, given a little way back from the gap. The band follows the steps over.","",
      ["  {key: 'build', job: 'build', when: (b) => b.state === 'walk' && b.dir > 0 && b.y > 550 && b.y < 565 && b.x >= 184 && b.x < 200}"])
    return b,d
LEVELS['up-and-over']=up_and_over

# ---- 7 Hold the Line
def hold_the_line():
    F=440
    shapes=ground(270,700)+[
      room(100,450,F-125,F),
      poly("air",[[26,F-125+14],[42,F-125],[110,F-125],[110,F-4],[100,F+10],[100,F+300],[26,F+300]])]
    shapes+=pool(284,348,F)
    shapes+=[rect("air",26,F-4,106,F+300)]        # the drop has a clean edge and straight walls: nothing to catch on
    b=bp("Hold the Line","Level 2","Cold water lies one way and a long drop the other.","One builds the steps. A guard holds the side by the drop.",
      {"guard":2,"build":2},{"x":214,"y":F,"dir":1},{"x":420,"y":F},"A guard holds one side while another builds. Then send the guard home.",
      [step("Build with the first lemming, before the water.",250,F-28),step("The others turn back. Make one a guard before the drop.",150,F-28),
       step("Everyone crosses. Send the guard home last.",375,F-70)],shapes,{"water":[316,F+80],"ice":[380,F+75]})
    d=demo("The first lemming builds across the water. One that turns back stands guard before the drop, and follows last.",
      "const onShelf = (b) => b.state === 'walk' && b.y > 400 && b.y < 450;\n"
      "const allOver = (state) => state.spawned >= state.level.total && state.lems.every((l) => !l.alive || l.state === 'guard' || l.state === 'exit');\n",
      ["  {key: 'build', job: 'build', when: (b) => b.id === 0 && onShelf(b) && b.dir > 0 && b.x >= 232 && b.x < 248}",
       "  {key: 'guard', job: 'guard', when: (b) => onShelf(b) && b.dir < 0 && b.x < 185 && b.x > 150}",
       "  {key: 'release', release: true, when: (b, state) => allOver(state)}"])
    return b,d
LEVELS['hold-the-line']=hold_the_line

# ---- 8 Two Ways Down
def two_ways_down():
    shapes=ground(300,640)+[
      room(30,330,372,440),                        # gallery B
      poly("air",[[372,348],[388,334],[438,334],[452,348],[452,668],[372,668]]),       # the deep cave
      room(30,200,512,580), room(250,350,512,580),  # gallery C, two rooms with a wall between
      rect("snow",200,505,250,582), rect("air",140,550,200,580), rect("snow",140,580,200,584),
      room(60,358,652,720),                        # the door gallery
      {"mat":"ice","lens":[0,172,306,24]}, rect("ice",322,304,378,326), rect("ice",446,304,480,326),
      rect("ice",184,446,334,470), rect("stone",24,585,214,606), rect("stone",55,724,365,742)]
    b=bp("Two Ways Down","Level 3","The door is far below, and there are not enough seeds for all.","Look under your feet. Dig only where the next floor is close.",
      {"dig":4,"tunnel":2,"glide":2},{"x":62,"y":300,"dir":1},{"x":95,"y":720},"Short falls are safe. Choose where to dig.",
      [step("Dig between the ice and the deep cave.",250,272),step("Walk back and dig where there is no ice.",100,412),
       step("Tunnel through the wall.",188,552),step("Dig again. Everyone drops to the door.",300,552)],shapes,
      {"ice":[100,322],"stone":[120,596],"soil":[200,860],"snow":[300,490]})
    d=demo("Three digs and a tunnel. Every fall is short.","const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 7;\n",
      ["  {key: 'dig1', job: 'dig', when: (b) => on(b, 300) && b.dir > 0 && b.x >= 225 && b.x < 240}",
       "  {key: 'dig2', job: 'dig', when: (b) => on(b, 440) && b.dir < 0 && b.x <= 115 && b.x > 100}",
       "  {key: 'tunnel', job: 'tunnel', when: (b) => (b.id === 0 || b.id === 5) && on(b, 580) && b.dir > 0 && b.x >= 176 && b.x < 177}",
       "  {key: 'dig3', job: 'dig', when: (b) => on(b, 580) && b.x > 292 && b.x < 315}"])
    return b,d
LEVELS['two-ways-down']=two_ways_down

# ---- 9 The Long Way Round
def long_way_round():
    A,B,C=360,470,610
    shapes=ground(230,690)+[
      room(76,400,255,A),
      poly("air",[[14,270],[28,256],[86,256],[86,A-4],[64,A+8],[64,640],[14,640]]),    # the drop behind
      poly("air",[[388,300],[400,285],[450,285],[462,300],[462,B],[404,B],[404,A],[388,A]]),   # the step down
      room(90,462,400,B),                                               # gallery B
      room(106,290,515,C),                                              # the door cave, entered from its side
      rect("ice",312,300,386,322), rect("snow",330,322,368,A),          # the ice-roofed step
    ]
    shapes+=pool(196,256,A)
    shapes+=[rect("air",14,A-4,80,640)]            # a drop with a clean edge and straight walls
    shapes+=[rect("air",86,A-30,186,A), rect("ice",82,A,186,A+20)]                   # ice underfoot at the start: nothing can be cut here
    shapes+=[rect("air",278,A-30,330,A), rect("ice",256,A,404,A+20)]             # ice underfoot up to the step down: no slope can start up here
    shapes+=[rect("snow",256,A-22,278,A+2)]                              # a lip on the far bank
    shapes+=pool(140,290,B,26)
    shapes+=[rect("ice",140,400,286,424), rect("ice",286,400,326,444), rect("ice",290,B-16,310,B+4), rect("stone",96,C+3,300,C+22)]
    b=bp("The Long Way Round","Level 4","Water, a wall under ice and a wide pool are in the way.","Save the slope for the pool that is too wide to cross.",
      {"guard":2,"build":2,"slant":2,"tunnel":2},{"x":134,"y":A,"dir":1},{"x":140,"y":C},"Each thing in the way needs its own job.",
      [step("Build over the small pool.",160,A-26),step("Guard the drop behind.",106,A-62),step("Tunnel through the step under the ice.",322,A-26),
       step("The pool is too wide. Slant down under it.",408,B-26),step("Send the guard home last.",215,C-26)],shapes,
      {"water":[216,B+56],"ice":[349,282],"snow":[60,720],"soil":[240,790]})
    d=demo("Build over the pool, guard the drop, tunnel the step, slant under the wide pool, then send the guard home.",
      "const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 8;\n"
      "const rest = (state) => state.spawned >= state.level.total && state.counts.slant < state.level.jobs.slant &&\n"
      "  state.lems.every((l) => !l.alive || l.state === 'guard' || l.y > 560);\n",
      ["  {key: 'build', job: 'build', when: (b) => b.id === 0 && on(b, 360) && b.dir > 0 && b.x >= 148 && b.x < 164}",
       "  {key: 'guard', job: 'guard', when: (b) => on(b, 360) && b.dir < 0 && b.x < 118 && b.x > 96}",
       "  {key: 'tunnel', job: 'tunnel', when: (b) => (b.id === 0 || b.id === 5) && on(b, 360) && b.dir > 0 && b.x >= 306 && b.x < 307}",
       "  {key: 'slant', job: 'slant', when: (b) => on(b, 470) && b.dir < 0 && b.x < 420 && b.x > 400}",
       "  {key: 'release', release: true, when: (b, state) => rest(state)}"])
    return b,d
LEVELS['long-way-round']=long_way_round

# ---- 10 Home Before Dark
def home_before_dark():
    A,B,C,D=300,440,580,720
    shapes=ground(200,660)+[
      room(96,462,185,A),
      poly("air",[[20,200],[34,186],[106,186],[106,A-4],[84,A+8],[84,560],[20,560]]),      # the drop behind
      room(316,462,372,B), room(100,286,372,B), rect("snow",286,365,316,B+2),            # gallery B, wall between
      room(100,286,512,C),                                                              # gallery C
      room(40,440,652,D),                                                               # the door hall
    ]
    shapes+=pool(232,292,A)
    shapes+=[rect("air",20,A-4,84,560)]            # a drop with a clean edge and straight walls
    shapes+=[rect("ice",292,A-22,314,A+2), rect("ice",300,A+1,330,A+26),
      rect("ice",80,A+1,226,A+28), rect("ice",322,A+6,372,A+26), rect("ice",322,B+4,458,B+26),
      rect("stone",34,D+3,446,D+22), rect("air",316,B-30,380,B), rect("snow",316,B,380,B+4)]
    b=bp("Home Before Dark","Level 5","It is a long way home, over water and far down.","Hold the drop, cross the water, then go down a floor at a time.",
      {"guard":2,"build":2,"dig":4,"tunnel":2},{"x":168,"y":A,"dir":1},{"x":318,"y":D},"Everything from the four lessons before, in two halves.",
      [step("Build over the water.",196,A-26),step("Guard the drop behind.",125,A-60),step("Dig down, right of the ice.",415,A-26),
       step("Tunnel through the wall.",345,B-26),step("Dig where there is no ice.",160,B-26),step("Dig once more, down to the door.",225,C-26),step("Send the guard home last.",330,D-30)],shapes,
      {"ice":[400,B+16],"stone":[250,D+40],"snow":[60,620],"soil":[130,800]})
    d=demo("Over the water with a guard behind, then down three floors. The guard follows last.",
      "const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 8;\n"
      "const rest = (state) => state.spawned >= state.level.total && state.counts.dig <= 1 &&\n"
      "  state.lems.every((l) => !l.alive || l.state === 'guard' || l.y > 600);\n",
      ["  {key: 'build', job: 'build', when: (b) => b.id === 0 && on(b, 300) && b.dir > 0 && b.x >= 184 && b.x < 200}",
       "  {key: 'guard', job: 'guard', when: (b) => on(b, 300) && b.dir < 0 && b.x < 150 && b.x > 120}",
       "  {key: 'dig1', job: 'dig', when: (b) => on(b, 300) && b.x > 400 && b.x < 420}",
       "  {key: 'tunnel', job: 'tunnel', when: (b) => (b.id === 0 || b.id === 5) && on(b, 440) && b.dir < 0 && b.x <= 340 && b.x > 339}",
       "  {key: 'dig2', job: 'dig', when: (b) => on(b, 440) && b.x > 140 && b.x < 165}",
       "  {key: 'dig3', job: 'dig', when: (b) => on(b, 580) && b.x > 215 && b.x < 240}",
       "  {key: 'release', release: true, when: (b, state) => rest(state)}"])
    return b,d
LEVELS['home-before-dark']=home_before_dark

for n in (sys.argv[1:] or LEVELS):
    b,d=LEVELS[n]()
    json.dump(b,open(L+n+'/blueprint.json','w'),indent=1)
    open(L+n+'/demo.js','w').write(d)
