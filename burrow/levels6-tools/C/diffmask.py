import sys, numpy as np
from scipy.ndimage import label, find_objects
a=np.fromfile(sys.argv[1],np.uint8).reshape(1040,480); b=np.fromfile(sys.argv[2],np.uint8).reshape(1040,480)
d=a!=b
print('changed cells',int(d.sum()))
lab,n=label(d)
for k,sl in enumerate(find_objects(lab)):
    ys,xs=sl; m=lab[sl]==k+1
    pairs={}
    for p,q in zip(a[sl][m],b[sl][m]): pairs[(int(p),int(q))]=pairs.get((int(p),int(q)),0)+1
    print(' x %d..%d y %d..%d  n %d  %s'%(xs.start,xs.stop,ys.start,ys.stop,m.sum(),pairs))
