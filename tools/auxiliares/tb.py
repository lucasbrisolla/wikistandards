import re
F=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', '..', 'normas', 'CPCs')+'/'
def load(n): return open(F+n+'.md',encoding='utf8').read().split('\n')
def save(n,L): open(F+n+'.md','w',encoding='utf8').write('\n'.join(L))
def blocos(L):
    out=[];st=None
    for k,l in enumerate(L+['']):
        if l.startswith('|') or l.startswith('<table'):
            if st is None: st=k
            if l.startswith('<table'):
                j=k
                while L[j]!='</table>': j+=1
                # evita reentrar
                continue
        else:
            if st is not None:
                out.append((st,k)); st=None
    return out
def html(head_rows,rows,sec=None):
    """head_rows: lista de listas de (texto,colspan,rowspan); rows: listas de strings ou ('SEC',texto)"""
    n=sum(c for _,c,_ in head_rows[0]) if head_rows else len(rows[0])
    h=['<table>']
    if head_rows:
        h.append('<thead>')
        for hr in head_rows:
            h.append('<tr>'+''.join('<th%s%s>%s</th>'%((f' colspan="{c}"' if c>1 else ''),(f' rowspan="{r}"' if r>1 else ''),t) for t,c,r in hr)+'</tr>')
        h.append('</thead>')
    h.append('<tbody>')
    for r in rows:
        if isinstance(r,tuple) and r[0]=='SEC':
            h.append(f'<tr><td colspan="{n}"><strong>{r[1]}</strong></td></tr>')
        else:
            h.append('<tr>'+''.join(f'<td>{x}</td>' for x in r)+'</tr>')
    h+=['</tbody>','</table>']
    return h
def num(*cols): return [(t,1,1) for t in cols]
def tabela_ano(rot,rows):
    """tabela 'Ano ($)' de 5 colunas"""
    return html([[('',1,2),('Ano ($)',5,1)],[(str(i),1,1) for i in range(1,6)]],rows)
def troca(L,ini_pred,fim_depois_pred,novo,desde=0):
    """substitui desde a linha que satisfaz ini_pred até a linha anterior à primeira posterior que satisfaz fim_depois_pred"""
    i=next(k for k in range(desde,len(L)) if ini_pred(L[k]))
    j=next(k for k in range(i+1,len(L)) if fim_depois_pred(L[k],k))
    L[i:j]=novo+['']
    return i
def subst_bloco(L,contem,novo,nth=0):
    bs=[(a,b) for a,b in blocos(L) if any(contem in x for x in L[a:b])]
    a,b=bs[nth]
    L[a:b]=novo
    return a
