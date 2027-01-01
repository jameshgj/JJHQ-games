exec(open('fix2.py').read().split('for a in')[0])
MAT={0:'air',1:'snow',3:'ice'}
for a in ((144,338,0,320,384,424),(146,338,0,322,386,424),(140,336,0,322,386,428)):
    S=build(*a); pinned={}; 
    for it in range(5):
        fixes=[]
        for y in sorted(set(k[1] for k in pinned)):
            xs=sorted(k[0] for k in pinned if k[1]==y); i=0
            while i<len(xs):
                j=i
                while j+1<len(xs) and xs[j+1]==xs[j]+1 and pinned[(xs[j+1],y)]==pinned[(xs[i],y)]: j+=1
                fixes.append({"mat":MAT[pinned[(xs[i],y)]],"rect":[xs[i],y,xs[j]+1,y+1],"crisp":True}); i=j+1
        m=mask(S+fixes); ys,xs_=np.nonzero(m!=target)
        print(a,'pass',it,'rects',len(fixes),'differ',len(ys),flush=True)
        if not len(ys): break
        for x,y in zip(xs_,ys): pinned[(int(x),int(y))]=int(target[y,x])
    if not len(ys):
        json.dump(S+fixes,open('ice82_%d.json'%len(S+fixes),'w'),separators=(',',':'))
        print('saved',len(S+fixes))
