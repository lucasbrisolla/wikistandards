import json,re,sys
nome=sys.argv[1]
d=json.load(open('/tmp/claude-1000/-home-lucas-Dropbox-Obsidian-Vault/c113b8f2-059d-4877-95b1-4f5547f7bbd5/scratchpad/div.json'))
f=f'/mnt/9618ecad-f1b2-4372-998c-efd159046c22/home/lucas/wikistandards/normas/CPCs/{nome}.md'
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
