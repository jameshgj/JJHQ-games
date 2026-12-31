exec(open('/home/claude/work/out/levels6/C/trace4.py').read())
MAT={0:'air',1:'snow',3:'ice'}
def merge(rects):
    rects=sorted(rects,key=lambda s:(s['mat'],s['rect'][0],s['rect'][2],s['rect'][1])); out=[]
    for s in rects:
        p=out[-1] if out else None
        if p and p['mat']==s['mat'] and p['rect'][0]==s['rect'][0] and p['rect'][2]==s['rect'][2] and p['rect'][3]==s['rect'][1]: p['rect'][3]=s['rect'][3]
        else: out.append(s)
    return out
def fix(name,bp,passes=6):
    target=np.fromfile('/home/claude/work/out/check4/cured/levels/%s/mask.bin'%name,np.uint8).reshape(1040,480)
    pinned={}; base=copy.deepcopy(bp)
    for it in range(passes):
        fx=[]
        for y in sorted(set(k[1] for k in pinned)):
            xs=sorted(k[0] for k in pinned if k[1]==y); i=0
            while i<len(xs):
                j=i
                while j+1<len(xs) and xs[j+1]==xs[j]+1 and pinned[(xs[j+1],y)]==pinned[(xs[i],y)]: j+=1
                fx.append({"mat":MAT[pinned[(xs[i],y)]],"rect":[int(xs[i]),int(y),int(xs[j])+1,int(y)+1],"crisp":True}); i=j+1
        bp=copy.deepcopy(base); bp['shapes']+=merge(fx)
        m=cells(fine(bp)); ys,xs_=np.nonzero(m!=target)
        print(name,'pass',it,'fix rects',len(merge(fx)),'cells different',len(ys),
              ('x %d..%d y %d..%d'%(xs_.min(),xs_.max(),ys.min(),ys.max())) if len(ys) else '',flush=True)
        if not len(ys): return bp
        for x,y in zip(xs_,ys): pinned[(int(x),int(y))]=int(target[y,x])
    return None
def box_pieces(img,box,mats=(AIR,SNOW,ICE)):
    assert set(np.unique(img[box[1]*4:box[3]*4,box[0]*4:box[2]*4]).tolist())<=set(mats), np.unique(img[box[1]*4:box[3]*4,box[0]*4:box[2]*4])
    return sum((pieces(img,m,box) for m in mats),[])
def turn(img,x0,y0,x1,y1,was,to):
    sub=img[y0*4:y1*4,x0*4:x1*4]; sub[sub==was]=to
def eight(boxes):
    base=load('two-ways-down'); f=fine(base); turn(f,150,430,334,450,SNOW,ICE)
    bp=copy.deepcopy(base); bp['shapes']+=sum((box_pieces(f,b) for b in boxes),[]); return bp
def nine(boxes):
    base=load('long-way-round'); f=fine(base); S=base['shapes']
    turn(f,270,352,276,366,AIR,ICE); turn(f,356,330,394,339,ICE,SNOW); turn(f,96,510,170,576,AIR,SNOW)
    [x for x in S if x.get('rect')==[356,322,394,339]][0]['rect']=[356,322,394,330]
    [x for x in S if x.get('rect')==[356,339,394,360]][0]['rect']=[356,330,394,360]
    S.append({"mat":"ice","rect":[270,352,276,366],"crisp":True})
    for b in boxes: S+=box_pieces(f,b,(AIR,SNOW,ICE,WATER))
    return base
