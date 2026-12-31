import json,sys
L='/home/claude/work/critter/levels/'
SHARED="assets"
def base(name,kicker,start,hint,jobs,spawn,door,teaches,solution,shapes,labels=None):
    bp={"name":name,"kicker":kicker,"start":start+" Eight must get home. Try for all ten.","allHome":"All ten are home.","lostHint":" "+hint,
        "total":10,"need":8,"jobs":jobs,"spawn":spawn,"door":door,"teaches":teaches,"solution":solution,"shapes":shapes}
    if labels: bp["labels"]=labels
    return bp
def ground(snow_to,soil_from,top=250):
    return [{"mat":"snow","band":[0,480],"top":top,"bottom":snow_to},
            {"mat":"soil","band":[0,480],"top":soil_from,"bottom":1040,"wobble":[7,0]},
            {"mat":"stone","band":[0,480],"top":975,"bottom":1040,"wobble":[8,0]}]
def rect(m,x0,y0,x1,y1,crisp=False):
    s={"mat":m,"rect":[x0,y0,x1,y1]}
    if crisp: s["crisp"]=True
    return s
def poly(m,pts,crisp=False):
    s={"mat":m,"poly":pts}
    if crisp: s["crisp"]=True
    return s
def save(folder,bp):
    json.dump(bp,open(L+folder+'/blueprint.json','w'),indent=1)

def up_and_over(H=22,xl=70,face=195,F=560):
    shapes=ground(720,640,top=330)+[
      poly("air",[[xl,F-105],[xl+25,F-125],[430,F-125],[450,F-105],[450,F-H],[face,F-H],[face,F],[xl,F]]),
      rect("air",face,F-105,450,F-H,True),
      rect("air",face-60,F-60,face,F,True),
    ]
    return base("Up and Over","Lesson 5","The door is up on a ledge too high to climb.","Start the steps well back from the ledge.",
      {"build":3},{"x":xl+22,"y":F,"dir":1},{"x":405,"y":F-H},"Build lays steps up and ahead, the way the lemming faces.",
      [{"text":"Build, well back from the ledge.","at":[xl+25,F-30]},{"text":"Everyone walks up the steps to the door.","at":[face+20,F-H-40]}],shapes)
def up_gap(D=16,edge=195,W=60,F=560,xl=72,dx=40):
    far=edge+W
    shapes=ground(720,640,top=330)+[
      poly("air",[[xl,F-95],[xl+25,F-115],[far+dx-5,F-115],[far+dx+18,F-95],[far+dx+18,F],[xl,F]]),
      rect("air",edge,F-2,far,F+D,True),
    ]
    return base("Up and Over","Lesson 5","A gap in the floor is in the way, and the sides are too steep to climb.","Start the steps a little way back from the gap.",
      {"build":3},{"x":xl+18,"y":F,"dir":1},{"x":far+dx,"y":F},"Build lays steps up and ahead, the way the lemming faces.",
      [{"text":"Build, a little way back from the gap.","at":[edge-35,F-30]},{"text":"Everyone walks up and over to the door.","at":[edge+W/2,F-60]}],shapes)
if __name__=='__main__':
    n=sys.argv[1]; args=[float(a) for a in sys.argv[2:]]
    if n=='gap': save('up-and-over',up_gap(*args))
    if n=='up': save('up-and-over',up_and_over(*args))
