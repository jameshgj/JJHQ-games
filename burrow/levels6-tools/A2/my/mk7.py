# writes a trial Level 7 blueprint. usage: python3 mk7.py OUTFOLDER [name=value ...]
import json,sys
P=dict(lip=56,wall=12,spawn=210,water=358,wide=52,right=466,door=443,porch=428,proof=406,over=74,oroof=414,every=100)
for a in sys.argv[2:]:
    k,v=a.split('='); P[k]=int(v)
b=json.load(open('/home/claude/work/out/levels6/A2/before/hold-the-line/blueprint.json'))
W,E,L,X,R=P['water'],P['water']+P['wide'],P['lip'],P['wall'],P['right']
air=lambda **k:dict(mat='air',**k)
s=b['shapes'][:3]
s+=[{'mat':'air','poly':[[X,329],[X+16,315],[R-16,315],[R,329],[R,440],[L,440],[L,740],[X,740]]},
    {'mat':'ice','rect':[W-10,442,E+10,484],'crisp':True},
    {'mat':'air','rect':[W,436,E,446],'crisp':True},
    {'mat':'water','rect':[W,446,E,474],'crisp':True},
    {'mat':'air','rect':[X,436,L,740],'crisp':True}]
p=P['porch']
s+=[{'mat':'snow','poly':[[p-12,300],[480,300],[480,P['proof']],[p+10,P['proof']],[p,P['proof']-8]],'crisp':True},
    {'mat':'ice','rect':[E,424,E+10,444],'crisp':True}]
if P['over']:
    o=P['over']
    s+=[{'mat':'snow','poly':[[0,300],[o,300],[o,P['oroof']-8],[o-8,P['oroof']],[0,P['oroof']]],'crisp':True}]
b['shapes']=s
b['spawn']={'x':P['spawn'],'y':440,'dir':1,'first':0.6,'every':P['every']/100}
b['burrow']={'x':P['spawn'],'y':440,'flip':False}
b['door']={'x':P['door'],'y':440}
b['labels']={'water':[(W+E)//2,520],'ice':[E+10,515]}
b['solution'][0]['at']=[W-42,412]; b['solution'][1]['at']=[L+110,412]; b['solution'][2]['at']=[E-5,370]
json.dump(b,open(sys.argv[1]+'/blueprint.json','w'),indent=1)
