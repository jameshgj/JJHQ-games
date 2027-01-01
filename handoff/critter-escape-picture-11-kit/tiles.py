from common import *
base=Image.open(L+'break-the-fall/start.jpg').convert('RGB'); D=json.load(open(L+'break-the-fall/level.json'))['doorPicture']
t=np.asarray(Image.open(L+'break-the-fall/door.webp').convert('RGBA'),float); B=np.asarray(base,float)
x0,y0=round(D['x']*1075/480),round(D['y']*1075/480); ref=B[y0:y0+214,x0:x0+215]
print('tile origin',x0,y0)
for k,n in enumerate(('ajar','open')):
    a=t[:,k*215:(k+1)*215,3]/255; c=t[:,k*215:(k+1)*215,:3]
    part=(a>0)&(a<1); outer=(a>0)&(a<0.25)
    raw=np.abs(c-ref).mean(-1); laid=raw*a
    print('%s: cover 0..1 pixels %d; tile minus picture mean %.2f p99 %.1f max %.0f; as laid (x cover) mean %.2f max %.1f; outer rim (cover<0.25) raw mean %.2f, laid max %.1f'%(n,part.sum(),raw[part].mean(),np.percentile(raw[part],99),raw[part].max(),laid[part].mean(),laid[part].max(),raw[outer].mean(),laid[outer].max()))
D2=D
sh=Image.new('RGB',(3*645+20,642),'white')
for i in range(3):
    c=tiles(i,base,D,Image.open(L+'break-the-fall/door.webp').convert('RGBA')).crop((x0,y0,x0+215,y0+214))
    sh.paste(c.resize((645,642),Image.BICUBIC),(i*655,0))
sh.save(R+'/tiles_big.png')
