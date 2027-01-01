from common import *
S=Sheet(2400,1400); y=10
for tag,lab in (('before','Level 11, as the tool wrote it (sill 618.6, wayIn.y 617.8)'),('after','Level 11, mended (sill 616.1, wayIn.y 616.7)'),('l9','Level 9 for comparison'),('l7','Level 7 for comparison')):
    y+=S.text(10,y,lab,16,'Bold')+4
    for k in range(11):
        S.put(10+k*172,y,Image.open(R+'/shots/door/%s_%02d.png'%(tag,k)).convert('RGB').resize((168,168),Image.LANCZOS))
    y+=178
S.save(R+'/door_strip.jpg')
