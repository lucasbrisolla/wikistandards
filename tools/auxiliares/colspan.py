import re,sys
def cells(l): return [c.strip() for c in l.strip().strip('|').split('|')]
def conv(s):
    L=s.split('\n'); out=[]; i=0; n=0
    while i<len(L):
        if L[i].startswith('|') and i+1<len(L) and re.match(r'^\|[-| :]+\|$',L[i+1]):
            j=i
            while j<len(L) and L[j].startswith('|'): j+=1
            blk=L[i:j]; h=cells(blk[0])
            dup=any(h[k]==h[k+1] and h[k] for k in range(len(h)-1))
            if dup:
                rows=[cells(x) for x in blk[2:]]
                # linha de cabeçalho com colspan
                hh=[];k=0
                while k<len(h):
                    c=1
                    while k+c<len(h) and h[k+c]==h[k] and h[k]: c+=1
                    hh.append((h[k],c)); k+=c
                html=['<table>','<thead>','<tr>'+''.join(f'<th colspan="{c}">{t}</th>' if c>1 else f'<th>{t}</th>' for t,c in hh)+'</tr>','</thead>','<tbody>']
                for r in rows: html.append('<tr>'+''.join(f'<td>{t}</td>' for t in r)+'</tr>')
                html+=['</tbody>','</table>']
                out+=html; n+=1; i=j; continue
        out.append(L[i]); i+=1
    return '\n'.join(out),n
if __name__=='__main__':
    f=sys.argv[1]; s=open(f,encoding='utf8').read(); s,n=conv(s); open(f,'w',encoding='utf8').write(s); print('tabelas com colspan:',n)
