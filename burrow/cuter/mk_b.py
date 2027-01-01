from common import *
base=level(); FLOOR=1928
# ten walking to the door: (x, coat, walk phase, size)
band=[(130,0,0,1),(200,3,3,1),(262,4,6,.78),(326,1,1,1),(402,6,4,1),(470,8,2,.78),(540,2,5,.9),(616,5,7,1),(680,7,2,.78),(752,3,0,1)]
def scene(crop,z):
    x0,y0,x1,y1=crop; im=base.crop(crop).resize((round((x1-x0)*z),round((y1-y0)*z)),Image.LANCZOS)
    for x,c,p,s in band: put(im,cell(c,'walk%d'%p),(x-x0)*z,(FLOOR-y0)*z,scale=s,zoom=z)
    return im
out=Image.new('RGB',(W,1680),BG); title(out,70,'B  Little ones')
label(out,(W/2,140),'in the game')
rounded(out,scene((0,1660,1075,2010),W/1075),0,175,0)
label(out,(W/2,575),'closer')
rounded(out,scene((88,1800,438,1970),W/350),0,610,0)
rounded(out,scene((436,1800,786,1970),W/350),0,1145,0)
save(out,'B_little_ones.jpg')
