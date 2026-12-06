import json,re,sys
nome=sys.argv[1]
d=json.load(open('/tmp/div.json'))
f=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', '..', 'normas', 'CPCs')+'/'+f'{nome}.md'
s=open(f,encoding='utf8').read()
cur=0;n=0
for x in d:
    a,b=x['antes'],x['depois']
    if len(a.split())==1 and re.fullmatch(r'\S*\d',a) and b.replace(' ','')==a and len(b.split())==2:
        base,num=b.split()
        pat=re.compile(re.escape(base)+r'[  ]'+re.escape(num)+r'(?![\d.,])',re.I)
        m=pat.search(s,cur)
        if not m: print('sem',b); continue
        # só se o número cabe como nota: 1-2 dígitos
        if len(num)>2: continue
        orig=m.group(0); b0=orig[:len(base)]
        s=s[:m.start()]+f'{b0}<sup>{num}</sup>'+s[m.end():]
        cur=m.start()+len(b0)+10; n+=1
open(f,'w',encoding='utf8').write(s); print('trocas',n)
