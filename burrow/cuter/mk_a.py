from common import *
base=level()
F=[Image.open('r/a_front_%d.png'%i).convert('RGBA') for i in range(1,5)]
Wk=[Image.open('r/a_walk_%d.png'%i).convert('RGBA') for i in range(1,7)]
def tile(a,w,h,bg=(198,208,224)):
    t=Image.new('RGB',(w,h),bg); c=a.crop((108,216,468,634)).resize((w,h),Image.LANCZOS); t.paste(c,(0,0),c); return t
out=Image.new('RGB',(W,2520),BG); title(out,70,'A  Winter woollies')
for i,a in enumerate(F): rounded(out,tile(a,529,614),7+(i%2)*537,140+(i//2)*622,28)
for i,a in enumerate(Wk[:4]): rounded(out,tile(a,261,303),7+i*268,1390,20)
label(out,(W/2,1740),'in the game')
order=[0,1,2,3,4,5,1,0,3,2]; xs=[130,200,266,334,402,470,540,612,684,754]
def scene(crop,z):
    x0,y0,x1,y1=crop; im=base.crop(crop).resize((round((x1-x0)*z),round((y1-y0)*z)),Image.LANCZOS)
    for x,k in zip(xs,order): put(im,Wk[k],(x-x0)*z,(1928-y0)*z,zoom=z)
    return im
rounded(out,scene((60,1780,930,1970),W/870),0,1775,0)
rounded(out,scene((88,1810,438,1960),W/350),0,2030,0)
out=out.crop((0,0,W,2030+round(150*W/350))); save(out,'A_woollies.jpg')
