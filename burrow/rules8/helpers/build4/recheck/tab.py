# the first checker's classes, per group: A.txt and B_*.txt tables
import sys,re
for f in sys.argv[1:]:
    print('=====',f)
    for l in open(f):
        if l.startswith('==') or l.startswith('│') or l.startswith('tries') or 'followers' in l or ' tries ' in l: print(l.rstrip())
