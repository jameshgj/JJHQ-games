exec(open('/home/claude/work/out/levels6/C/trace4.py').read())
base=load('two-ways-down'); f=fine(base)
assert np.array_equal(cells(f),np.fromfile(C+'/before/two-ways-down/mask.bin',np.uint8).reshape(1040,480))
# exactness of the tracing itself: paint the pieces of a box back and compare pixels
box=(150,430,330,446)
P=sum((pieces(f,m,box) for m in (AIR,SNOW,ICE)),[])
bp=copy.deepcopy(base); bp['shapes']+=P; g=fine(bp)
a,b,c,d=[v*4 for v in box]
print('pieces',len(P),'points',sum(len(p['poly']) for p in P),'pixels in box that differ',int((g[b:d,a:c]!=f[b:d,a:c]).sum()))
