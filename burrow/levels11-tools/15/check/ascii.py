# ascii.py x0 x1 y0 y1 [sx sy]: the ground from mask.bin in letters. # soft (snow/soil)  I ice  S stone  ~ water  . air
import sys
W,H=480,1040
m=open('/home/claude/work/critter/levels/waiting-pit/mask.bin','rb').read()
x0,x1,y0,y1=map(int,sys.argv[1:5]); sx=int(sys.argv[5]) if len(sys.argv)>5 else 1; sy=int(sys.argv[6]) if len(sys.argv)>6 else 1
def ch(c):
    if c&4: return '~'
    if not c&1: return '.'
    if c&2: return 'S' if c&8 else 'I'
    return '#' if not c&8 else '%'
print('      '+''.join(str((x//100)%10) if (x-x0)//sx%5==0 else ' ' for x in range(x0,x1,sx)))
print('      '+''.join(str((x//10)%10) if (x-x0)//sx%5==0 else ' ' for x in range(x0,x1,sx)))
print('      '+''.join(str(x%10) if (x-x0)//sx%5==0 else ' ' for x in range(x0,x1,sx)))
for y in range(y0,y1,sy):
    print('%4d  '%y+''.join(ch(m[y*W+x]) for x in range(x0,x1,sx)))
