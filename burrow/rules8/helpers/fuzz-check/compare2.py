import re,sys
L="dig-down stand-guard soft-landing turn-back level1 up-and-over hold-the-line two-ways-down long-way-round home-before-dark".split()
seed=sys.argv[1]
for l in L:
    r={}
    for v in ('orig','mended'):
        t=open('runs2/s%s_%s_%s.log'%(seed,l,v)).read().split('\n')
        r[v]=([x for x in t if not x.startswith('    actions')])
    o,m=r['orig'],r['mended']
    strip=lambda a: re.sub(r'; failed games \d+','',a)
    head=lambda x:[strip(a) for a in x if a.startswith(l+':') or a.startswith('  refusals')]
    print(l,'| counts identical' if head(o)==head(m) else '| COUNTS DIFFER')
    for v,x in r.items():
        print('   ',v,re.findall(r'failed games \d+',x[0])[0],[ (a.split('shortest')[0].strip(' ;')+' ['+a.split('shortest: ')[1][:14]+']') for a in x if a.startswith('  FAIL')])
    print('    ',o[0])
