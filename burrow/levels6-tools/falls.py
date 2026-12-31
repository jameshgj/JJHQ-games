# for each drop behind the start: from the shelf edge, how far does a walker fall?
import numpy as np
for n,y,x0 in (('home-before-dark',300,150),):
    m=np.frombuffer(open('/home/claude/work/critter/levels/%s/mask.bin'%n,'rb').read(),np.uint8).reshape(1040,480)
    x=x0
    while m[y+5,x]&1: x-=1
    for xx in range(x,x-14,-2):
        j=y-20
        while m[j,xx]&1: j+=1
        while not m[j,xx]&1: j+=1
        print(n,'edge',x,'x',xx,'floor below at',j,'drop',j-y)
