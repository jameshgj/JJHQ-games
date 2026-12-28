# Path-traced Norway lemming: SDF body -> mesh, groomed fur strands -> Cycles.
# Run:  RES=700 SPP=48 NHAIR=120000 OUT=/path/out.png python3 lemming.py
import os, math, numpy as np, bpy
from skimage import measure
from scipy.spatial import cKDTree

RES=int(os.environ.get("RES",700)); SPP=int(os.environ.get("SPP",48)); NHAIR=int(os.environ.get("NHAIR",120000))
OUT=os.environ.get("OUT","/home/claude/work/out/lem_pt.png"); SEED=int(os.environ.get("SEED",3))
VIEW=os.environ.get("VIEW","beauty")      # beauty (3/4) or side (game sprite view)
rng=np.random.default_rng(SEED)

# ---------------------------------------------------------------- body as a signed-distance field
def ell(p,c,r):
    c=np.asarray(c,float); r=np.asarray(r,float); q=(p-c)/r
    k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/r,axis=-1)
    return k0*(k0-1.0)/np.maximum(k1,1e-9)
def cap(p,a,b,ra,rb):
    a=np.asarray(a,float); b=np.asarray(b,float); pa=p-a; ba=b-a
    t=np.clip((pa@ba)/(ba@ba),0,1)
    return np.linalg.norm(pa-ba*t[...,None],axis=-1)-(ra+(rb-ra)*t)
def smin2(d1,T1,d2,T2,k):
    h=np.clip(0.5+0.5*(d2-d1)/k,0,1)
    return d2+(d1-d2)*h-k*h*(1-h), T2+(T1-T2)*h
EAR_C=np.array([7.2,9.5,4.05]); EYE_C=np.array([11.7,7.55,3.62]); NOSE_C=np.array([15.55,5.75,0.0])
def ear_d(pz):
    e=pz-EAR_C
    # tilt the flap outward and back
    ca,sa=math.cos(-0.55),math.sin(-0.55)
    ex=e[...,0]; ey=e[...,1]*ca-e[...,2]*sa; ez=e[...,1]*sa+e[...,2]*ca
    q=np.stack([ex,ey,ez],-1)
    return ell(q,[0,0.6,0],[1.05,1.15,0.30])
def parts(p):
    x=p[...,0]; pz=np.stack([x,p[...,1],np.abs(p[...,2])],-1)
    return dict(fpaw=ell(pz,[8.6,0.62,3.3],[1.85,0.62,1.05]), hfoot=ell(pz,[-3.1,0.62,4.15],[2.8,0.62,1.2]),
                ear=ear_d(pz), tail=cap(p,[-11.4,4.2,0],[-13.9,3.6,0],0.75,0.42))
def lem(p):
    """returns (distance, fur length) for points p[...,3] in body space: x forward, y up, z sideways"""
    x=p[...,0]; pz=np.stack([x,p[...,1],np.abs(p[...,2])],-1); one=np.ones(x.shape)
    d,T=ell(p,[-2.0,6.0,0],[9.8,6.0,6.3]),2.5*one
    d,T=smin2(d,T,ell(p,[-7.0,5.6,0],[5.6,5.4,5.7]),2.5,3.0)
    d,T=smin2(d,T,ell(p,[4.5,5.8,0],[6.0,5.6,5.6]),2.3,3.0)
    dh,Th=ell(p,[9.2,6.6,0],[5.2,4.7,4.6]),1.55*one
    dh,Th=smin2(dh,Th,ell(p,[13.3,5.5,0],[2.6,2.3,2.4]),0.42,2.2)
    dh,Th=smin2(dh,Th,ell(pz,[10.8,5.0,2.6],[2.6,2.3,2.0]),1.5,1.5)
    d,T=smin2(d,T,dh,Th,3.0)
    d,T=smin2(d,T,cap(pz,[6.0,3.4,3.0],[7.4,1.0,3.2],1.3,0.85),0.6,1.2)
    pr=parts(p)
    d,T=smin2(d,T,pr['fpaw'],0.10,0.6)
    d,T=smin2(d,T,ell(pz,[-5.2,3.8,3.9],[3.6,3.4,2.4]),1.7,1.6)
    d,T=smin2(d,T,pr['hfoot'],0.10,0.7)
    d,T=smin2(d,T,pr['tail'],0.7,0.9)
    d,T=smin2(d,T,pr['ear'],0.55,0.45)
    # short fur round the eye and nose
    de=np.linalg.norm(pz-EYE_C,axis=-1); dn=np.linalg.norm(p-NOSE_C,axis=-1)
    T=T*np.clip((de-0.8)/1.3,0.08,1)*np.clip((dn-0.5)/1.6,0.05,1)
    return d,T
def grad(p,e=0.05):
    g=np.zeros_like(p)
    for i in range(3):
        o=np.zeros(3); o[i]=e
        g[...,i]=lem(p+o)[0]-lem(p-o)[0]
    return g/np.maximum(np.linalg.norm(g,axis=-1,keepdims=True),1e-9)

# ---------------------------------------------------------------- mesh by marching cubes
h=0.16
xs=np.arange(-16,18,h); ys=np.arange(-0.6,13.5,h); zs=np.arange(-8.5,8.5,h)
G=np.stack(np.meshgrid(xs,ys,zs,indexing='ij'),-1)
vol=lem(G.reshape(-1,3))[0].reshape(G.shape[:3])
V,F,_,_=measure.marching_cubes(vol,0.0,spacing=(h,h,h))
V=V+np.array([xs[0],ys[0],zs[0]])
print("mesh",V.shape,F.shape)

def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

# ---------------------------------------------------------------- coat colour (Norway lemming)
def coat(p,n):
    x,y,z=p[:,0],p[:,1],p[:,2]
    ochre=np.array([0.42,0.235,0.075]); rust=np.array([0.33,0.135,0.045]); buff=np.array([0.56,0.42,0.19])
    pale=np.array([0.66,0.58,0.40]); black=np.array([0.016,0.014,0.013]); grey=np.array([0.40,0.34,0.24])
    c=ochre+(rust-ochre)*smooth(1.0,-8.0,x)[:,None]                     # rustier toward the rump
    fl=smooth(8.0,4.2,y)                                                # flanks: yellower, paler
    c=c+(buff-c)*(fl*0.85)[:,None]
    # black: crown, nape and shoulders, thinning into a stripe along the back
    crown=smooth(8.3,9.8,y)*smooth(-1.5,3.5,x)
    stripe=np.exp(-(z/1.7)**2)*smooth(9.6,11.2,y)*smooth(-11.0,-3.0,x)*(1-smooth(-1.5,3.5,x))*0.8
    face=smooth(7.4,8.6,y)*smooth(9.5,12.5,x)                           # black runs down toward the nose
    bk=np.clip(np.maximum(np.maximum(crown,stripe),face),0,1)
    c=c+(black-c)*bk[:,None]
    # cheeks and muzzle sides greyer buff, belly and throat pale
    ch=smooth(6.9,5.6,y)*smooth(7.5,10.0,x)
    c=c+(grey-c)*(ch*0.75)[:,None]
    vent=np.maximum(smooth(-0.15,-0.65,n[:,1])*smooth(8.0,5.0,y), smooth(3.0,1.6,y))
    c=c+(pale-c)*np.clip(vent,0,1)[:,None]
    return c,bk

# ---------------------------------------------------------------- fur strands
def sample_roots(n):
    a=V[F[:,0]]; b=V[F[:,1]]; c=V[F[:,2]]
    area=0.5*np.linalg.norm(np.cross(b-a,c-a),axis=1)
    idx=rng.choice(len(F),size=n,p=area/area.sum())
    u=rng.random(n); v=rng.random(n); m=u+v>1; u[m]=1-u[m]; v[m]=1-v[m]
    return a[idx]+(b[idx]-a[idx])*u[:,None]+(c[idx]-a[idx])*v[:,None]
K=7
def grow(roots,length,nrm,lean=0.85,frizz=0.10):
    n=len(roots)
    comb=np.tile(np.array([-1.0,-0.28,0.0]),(n,1))
    low=smooth(3.6,1.8,roots[:,1])[:,None]                              # on the legs the coat runs downward
    comb=comb*(1-low)+np.array([-0.25,-1.0,0.0])*low
    ct=comb-nrm*np.sum(comb*nrm,axis=1,keepdims=True); ct/=np.maximum(np.linalg.norm(ct,axis=1,keepdims=True),1e-6)
    d0=nrm*0.62+ct*lean+rng.normal(0,frizz,(n,3)); d0/=np.linalg.norm(d0,axis=1,keepdims=True)
    pts=np.zeros((n,K,3)); pts[:,0]=roots; d=d0.copy(); seg=(length/(K-1))[:,None]
    for k in range(1,K):
        s=k/(K-1)
        d=d+ct*0.22+np.array([0,-0.10,0])+rng.normal(0,frizz*0.5,(n,3))   # lay back and droop
        d/=np.linalg.norm(d,axis=1,keepdims=True)
        pts[:,k]=pts[:,k-1]+d*seg
    return pts
roots=sample_roots(NHAIR)
_,T=lem(roots); nrm=grad(roots)
keep=T>0.06; roots=roots[keep]; T=T[keep]; nrm=nrm[keep]; N=len(roots)
# clumps: lengths and tips gather round guide hairs
guide=rng.random(N)<0.035
length=T*(0.78+0.5*rng.random(N)); guard=rng.random(N)<0.14; length[guard]*=1.32
pts=grow(roots,length,nrm)
tree=cKDTree(roots[guide]); _,gi=tree.query(roots); gp=pts[guide][gi]
s=(np.arange(K)/(K-1))[None,:,None]
cl=(0.30+0.35*rng.random(N))[:,None,None]
pts=pts+(gp-pts)*cl*s**1.6*np.clip(T/2.0,0.2,1)[:,None,None]
base,bk=coat(roots,nrm)
var=(0.82+0.36*rng.random(N))[:,None]
col=np.zeros((N,K,3))
for k in range(K):
    sk=k/(K-1)
    root_c=base*0.30+np.array([0.03,0.03,0.035])                       # slate-grey underfur
    mid=base*var
    tip=np.where((guard|(rng.random(N)<0.22))[:,None], base*0.25, np.clip(base*1.35,0,1))  # dark guard tips, bright others
    c=root_c+(mid-root_c)*smooth(0.12,0.45,np.full(N,sk))[:,None]
    c=c+(tip-c)*smooth(0.72,0.98,np.full(N,sk))[:,None]
    col[:,k]=c
r0=np.where(guard,0.026,0.020)*np.clip(T/1.2,0.45,1.0)
rad=r0[:,None]*(1-0.86*(np.arange(K)/(K-1))[None,:]**1.3)
print("hairs",N)
# whiskers
wn=13; wr=[]; wp=[]
for sgn in (1,-1):
    for i in range(wn):
        a=np.array([13.7+rng.normal(0,0.45),5.1+rng.normal(0,0.5),1.9*sgn+rng.normal(0,0.1)])
        dirn=np.array([-0.15+rng.normal(0,0.22),-0.10+rng.normal(0,0.28),sgn*1.0]); dirn/=np.linalg.norm(dirn)
        L=rng.uniform(4.5,9.5); pp=[a]
        for k in range(1,K):
            dirn=dirn+np.array([-0.07,-0.035,0]); dirn/=np.linalg.norm(dirn); pp.append(pp[-1]+dirn*L/(K-1))
        wp.append(pp)
wp=np.array(wp)

# ---------------------------------------------------------------- Blender scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o,do_unlink=True)
sc=bpy.context.scene
def B(p): p=np.asarray(p); return np.stack([p[...,0],p[...,2],p[...,1]],-1)     # body space -> Blender (z up)
def setin(node,names,val):
    for nm in names:
        if nm in node.inputs:
            node.inputs[nm].default_value=val; return True
    return False
def new_mat(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links
# skin
me=bpy.data.meshes.new("skin"); me.from_pydata(B(V).tolist(),[],F[:,[0,2,1]].tolist()); me.update()
for poly in me.polygons: poly.use_smooth=True
skin=bpy.data.objects.new("skin",me); sc.collection.objects.link(skin)
pr=parts(V); bare=np.minimum(np.minimum(pr['fpaw'],pr['hfoot']),pr['ear'])
vc=np.where((np.minimum(pr['fpaw'],pr['hfoot'])<0.25)[:,None],np.array([0.50,0.34,0.30]),np.array([0.035,0.03,0.028]))
vc=np.where((pr['ear']<0.2)[:,None],np.array([0.10,0.07,0.06]),vc)
ca=me.color_attributes.new("skinc","FLOAT_COLOR","POINT"); ca.data.foreach_set("color",np.concatenate([vc,np.ones((len(V),1))],1).ravel())
m,nodes,links=new_mat("skin"); bsdf=nodes["Principled BSDF"]; at=nodes.new("ShaderNodeAttribute"); at.attribute_name="skinc"
links.new(at.outputs["Color"],bsdf.inputs["Base Color"]); setin(bsdf,["Roughness"],0.62)
setin(bsdf,["Subsurface Weight","Subsurface"],0.35);
me.materials.append(m)
def curves_obj(name,P,R,C,mat):
    n,k=P.shape[:2]; cu=bpy.data.hair_curves.new(name); cu.add_curves([k]*n)
    cu.attributes["position"].data.foreach_set("vector",B(P).reshape(-1,3).ravel().astype(np.float32))
    ra=cu.attributes.get("radius") or cu.attributes.new("radius","FLOAT","POINT")
    ra.data.foreach_set("value",R.ravel().astype(np.float32))
    fc=cu.attributes.new("fcol","FLOAT_COLOR","POINT")
    fc.data.foreach_set("color",np.concatenate([C.reshape(-1,3),np.ones((n*k,1))],1).ravel().astype(np.float32))
    ob=bpy.data.objects.new(name,cu); sc.collection.objects.link(ob); cu.materials.append(mat); return ob
hm,nodes,links=new_mat("fur")
for nd in list(nodes):
    if nd.type!='OUTPUT_MATERIAL': nodes.remove(nd)
outn=[nd for nd in nodes if nd.type=='OUTPUT_MATERIAL'][0]
hb=nodes.new("ShaderNodeBsdfHairPrincipled");
try: hb.parametrization='COLOR'
except Exception as e: print("param",e)
at=nodes.new("ShaderNodeAttribute"); at.attribute_name="fcol"
links.new(at.outputs["Color"],hb.inputs["Color"]); links.new(hb.outputs[0],outn.inputs["Surface"])
setin(hb,["Roughness"],0.34); setin(hb,["Radial Roughness"],0.60); setin(hb,["Coat"],0.05); setin(hb,["Random Roughness"],0.25); setin(hb,["Random Color"],0.10)
fur=curves_obj("fur",pts,rad,col,hm)
wm,nodes,links=new_mat("whisk")
for nd in list(nodes):
    if nd.type!='OUTPUT_MATERIAL': nodes.remove(nd)
outn=[nd for nd in nodes if nd.type=='OUTPUT_MATERIAL'][0]
wb=nodes.new("ShaderNodeBsdfHairPrincipled")
try: wb.parametrization='COLOR'
except Exception: pass
setin(wb,["Color"],(0.86,0.83,0.76,1)); setin(wb,["Roughness"],0.2); links.new(wb.outputs[0],outn.inputs["Surface"])
wrad=np.tile(0.030*(1-0.9*(np.arange(K)/(K-1))),(len(wp),1))
curves_obj("whiskers",wp,wrad,np.ones((len(wp),K,3))*0.7,wm)
# eyes and nose
def sphere(name,c,r,scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=tuple(B(c)))
    o=bpy.context.active_object; o.name=name; o.scale=scale; bpy.ops.object.shade_smooth(); return o
em,nodes,links=new_mat("eye"); eb=nodes["Principled BSDF"]
setin(eb,["Base Color"],(0.012,0.008,0.006,1)); setin(eb,["Roughness"],0.04); setin(eb,["Coat Weight","Clearcoat"],1.0); setin(eb,["Coat Roughness","Clearcoat Roughness"],0.02)
for sgn in (1,-1):
    o=sphere("eye",EYE_C*np.array([1,1,sgn])+np.array([0.05,0,0.18*sgn]),0.80); o.data.materials.append(em)
nm_,nodes,links=new_mat("nose"); nb=nodes["Principled BSDF"]
setin(nb,["Base Color"],(0.30,0.16,0.14,1)); setin(nb,["Roughness"],0.38); setin(nb,["Subsurface Weight","Subsurface"],0.4)
o=sphere("nose",NOSE_C+np.array([0.05,0.05,0]),0.62,(0.75,1.25,0.95)); o.data.materials.append(nm_)

# ground: wind-packed snow
gs=260; ext=260.0
gx,gy=np.meshgrid(np.linspace(-ext,ext,gs),np.linspace(-ext*0.5,ext*2.2,gs),indexing='ij')
def fbm(x,y,o=5):
    t=np.zeros_like(x); a=1.0; f=1.0
    for i in range(o):
        ph=rng.random(4)*6.28
        t+=a*(np.sin(x*0.021*f+ph[0])*np.cos(y*0.017*f+ph[1])+0.6*np.sin((x+y)*0.013*f*1.7+ph[2])); a*=0.5; f*=2.1
    return t
gz=fbm(gx,gy)*1.4+0.012*(gy.clip(0)**1.25)                               # rises gently behind the animal
gz-= (gz[(np.abs(gx)<12)&(np.abs(gy)<8)].mean()-0.35)                     # the animal sits slightly in the snow
gv=np.stack([gx,gy,gz],-1).reshape(-1,3)
gf=[(i*gs+j,(i+1)*gs+j,(i+1)*gs+j+1,i*gs+j+1) for i in range(gs-1) for j in range(gs-1)]
gm=bpy.data.meshes.new("snow"); gm.from_pydata(gv.tolist(),[],gf); gm.update()
for poly in gm.polygons: poly.use_smooth=True
snow=bpy.data.objects.new("snow",gm); sc.collection.objects.link(snow)
sm,nodes,links=new_mat("snow"); sb=nodes["Principled BSDF"]
setin(sb,["Base Color"],(0.86,0.89,0.93,1)); setin(sb,["Roughness"],0.50)
setin(sb,["Subsurface Weight","Subsurface"],1.0); setin(sb,["Subsurface Radius"],(2.2,3.2,4.6)); setin(sb,["Subsurface Scale"],1.0)
nz=nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value=1.1; nz.inputs["Detail"].default_value=12.0
bp=nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=0.8; bp.inputs["Distance"].default_value=0.9
links.new(nz.outputs["Fac"],bp.inputs["Height"]); links.new(bp.outputs["Normal"],sb.inputs["Normal"])
gm.materials.append(sm)
# far, out-of-focus rocks for depth
rm,nodes,links=new_mat("rock"); rb=nodes["Principled BSDF"]; setin(rb,["Base Color"],(0.10,0.10,0.11,1)); setin(rb,["Roughness"],0.8)
_cp=np.array([52.0,-150.0,13.0]); _dv=np.array([1.5,0.0,5.6])-_cp; _dv/=np.linalg.norm(_dv); _rt=np.array([_dv[1],-_dv[0],0.0]); _rt/=np.linalg.norm(_rt)
for (t,off,r) in [(520,-170,60),(640,120,85),(820,-40,120),(470,230,42),(700,-300,70)]:
    c=_cp+_dv*t+_rt*off; zz=0.012*max(c[1],0)**1.25
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=r,location=(c[0],c[1],zz+r*0.18)); o=bpy.context.active_object; o.scale=(1.5,1,0.55); bpy.ops.object.shade_smooth(); o.data.materials.append(rm)

# light: low sun from front-left, a warm rim from behind, soft sky
w=bpy.data.worlds.new("w") if not sc.world else sc.world; sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes.get("Background"); bg.inputs[0].default_value=(0.52,0.63,0.82,1); bg.inputs[1].default_value=0.85
def sun(name,rot,strength,color,angle):
    l=bpy.data.lights.new(name,'SUN'); l.energy=strength; l.color=color; l.angle=math.radians(angle)
    o=bpy.data.objects.new(name,l); o.rotation_euler=rot; sc.collection.objects.link(o)
sun("key",(math.radians(60),0,math.radians(-40)),4.2,(1.0,0.90,0.76),4.0)
sun("rim",(math.radians(72),0,math.radians(150)),2.6,(1.0,0.78,0.55),3.0)

# camera
cam=bpy.data.cameras.new("cam"); co=bpy.data.objects.new("cam",cam); sc.collection.objects.link(co); sc.camera=co
tgt=np.array([1.5,0.0,5.6])
pos=np.array([52.0,-150.0,13.0]) if VIEW=="beauty" else np.array([1.0,-165.0,7.0])
co.location=tuple(pos)
dv=tgt-pos; yaw=math.atan2(dv[1],dv[0]); pitch=math.atan2(dv[2],math.hypot(dv[0],dv[1]))
co.rotation_euler=(math.pi/2+pitch,0,yaw-math.pi/2)
sc.unit_settings.system='METRIC'; sc.unit_settings.scale_length=0.005
cam.lens=135; cam.sensor_width=36; cam.clip_end=5000
cam.dof.use_dof=True; cam.dof.focus_distance=float(np.linalg.norm(np.array([11.5,-3.6,7.5])-pos)); cam.dof.aperture_fstop=float(os.environ.get("FSTOP",4.0))

# render
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=0.02
cy.max_bounces=8; cy.diffuse_bounces=3; cy.glossy_bounces=4; cy.transmission_bounces=8; cy.volume_bounces=0
try: cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'
except Exception as e: print("denoise",e)
try: sc.cycles_curves.shape='THICK'; sc.cycles_curves.subdivisions=2
except Exception as e: print("curves",e)
sc.render.threads_mode='FIXED'; sc.render.threads=2
sc.render.resolution_x=RES; sc.render.resolution_y=int(RES*9/14); sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'; sc.render.filepath=OUT
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e:
    try: sc.view_settings.look='Medium High Contrast'
    except Exception as e2: print("look",e2)
sc.view_settings.exposure=float(os.environ.get("EXPO",-0.35))
bpy.ops.render.render(write_still=True)
print("rendered",OUT)
