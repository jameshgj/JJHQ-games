from PIL import Image
import numpy as np, sys
P=1075/480
for path in sys.argv[1:]:
    g=np.asarray(Image.open(path).convert('L'),float)
    print(path)
    for n,(x0,x1,y0,y1) in {'cave inner end':(135,160,470,495),'cave middle':(240,270,468,495),'cave near mouth':(350,375,468,495),'ice cap':(320,372,388,430),'frozen layer':(150,340,503,511),'sky beside cave':(388,415,468,495),'snow':(50,200,530,590)}.items():
        print('  %-16s x%d-%d y%d-%d %.0f'%(n,x0,x1,y0,y1,g[round(y0*P):round(y1*P),round(x0*P):round(x1*P)].mean()))
