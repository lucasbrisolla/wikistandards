import sys, json
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from r28 import *
ALT=f'(Alterado pela {R28})'; ALTA=f'(Alterada pela {R28})'; INC=f'(Incluído pela {R28})'
NOTA=f'<sup>*</sup> Quando emitiu a {R28} em {DATA}, o CPC alterou o título do CPC 23 para Base de Preparação das Demonstrações Contábeis. {INC}'
A={}
def ab(p):
    p=REPO+'normas/CPCs/'+p
    if p not in A: A[p]=open(p,encoding='utf-8').read()
    return p
def troca(arq,v,n):
    p=ab(arq); assert A[p].count(v)==1,(arq,v[:70],A[p].count(v)); A[p]=A[p].replace(v,n)
def linha(arq,pref):
    p=ab(arq); ls=[l for l in A[p].split('\n') if l.startswith(pref)]; assert len(ls)==1,(arq,pref,len(ls)); return ls[0]
def rot(t, r):  # "48 Na baixa" -> "48. Na baixa"
    assert t.startswith(r+' '),(r,t[:30]); return f'{r}. {t[len(r)+1:]}'
def alterar(arq, pref, novo, nota=ALT, lista=False):
    v=linha(arq,pref); c=sp(v)
    m=re.search(r'\s*(\((Alterad|Incluíd)[^)]*\))$',c); ant=''
    if m: ant=' '+m.group(1); c=c[:m.start()]
    troca(arq, v+'\n', f'<del>{c}</del>{ant}\n' + ('' if lista else '\n') + f'{novo} {nota}\n')
def depois(arq, pref, bloco):
    v=linha(arq,pref); troca(arq, v+'\n', v+'\n\n'+bloco+'\n')
def nv(ini,fim,fix=()):
    t=trecho(NOVO,ini,fim)
    for a,b in fix: assert a in t,(ini,a); t=t.replace(a,b)
    return t
CPC51='CPC 51 – Apresentação e Divulgação nas Demonstrações Contábeis'
# CPC 02
alterar('CPC_02.md','48. Na baixa', rot(nv('48 Na baixa','Disposições transitórias',[('Contábeis Contábeis).','Contábeis).')]),'48'))
v=linha('CPC_02.md','60. Todas as outras alterações'); assert v.endswith('Retificação de Erro.')
troca('CPC_02.md', v+'\n', v[:-1]+'<sup>*</sup>.\n\n'+NOTA+'\n')
depois('CPC_02.md','- 60M ', '- '+rot(nv('60N A Revisão','Uma nota de rodapé'),'60N')+' '+INC)
# CPC 05
alterar('CPC_05.md','20. A classificação', rot(nv('20 A classificação','Disposições transitórias'),'20'))
troca('CPC_05.md','28 e 29. (Eliminados)\n','28 e 29. (Eliminados)\n\n'+rot(nv('28D A Revisão','Inclui uma nota de rodapé ao item 18G'),'28D')+' '+INC+'\n')
# CPC 18
alterar('CPC_18.md','10. Pelo método', rot(nv('10 Pelo método','Disposições transitórias',[('Contábeis – Contábeis).','Contábeis).')]),'10'))
depois('CPC_18.md','45K. Se a entidade', rot(nv('45L A Revisão','27. Altera'),'45L')+' '+INC)
# CPC 22
f=nv('(f) itens materiais','Transição e data'); assert f.endswith('Contábeis'); f+=';'
alterar('CPC_22.md','- (f) itens materiais', '- '+f, ALTA, lista=True)
troca('CPC_22.md','\n## APÊNDICE A - GUIA DE IMPLEMENTAÇÃO', f'\n## Transição e data de vigência\n\n'+rot(nv('36D A Revisão','7. Altera'),'36D')+f' {INC}\n\n## APÊNDICE A - GUIA DE IMPLEMENTAÇÃO')
# CPC 24
t=nv('13 Se forem','Continuidade'); assert t.endswith('Contábeis'); alterar('CPC_24.md','13. Se forem', rot(t+'.','13'))
alterar('CPC_24.md','16. O Pronunciamento Técnico CPC 26', rot(nv('16 O CPC 23','(a) as demonstrações contábeis não forem'),'16'))
p=ab('CPC_24.md'); A[p]=A[p].rstrip('\n')+'\n\n## Data de vigência\n\n'+rot(nv('23D A Revisão','19. Altera'),'23D')+' '+INC+'\n'
# CPC 27
alterar('CPC_27.md','51. O valor residual', rot(nv('51 O valor residual','Data de vigência',[('Contábeis Erro.','Contábeis.')]),'51'))
depois('CPC_27.md','81N. A Revisão CPC 19', rot(nv('81O A Revisão','21. Altera'),'81O')+' '+INC)
# CPC 29
v=linha('CPC_29.md','50. A entidade deve apresentar'); n50=v.replace('deve apresentar a conciliação','deve divulgar a conciliação'); assert n50!=v
troca('CPC_29.md', v+'\n', f'<del>{sp(v)}</del>\n\n{sp(n50)} {ALT}\n')
t=nv('53 A atividade agrícola','Data de vigência',[('Contábeis Exemplos','Contábeis. Exemplos')]); alterar('CPC_29.md','53. A atividade agrícola', rot(t,'53'))
depois('CPC_29.md','65. A Revisão CPC 19', rot(nv('66 A Revisão','34. Altera'),'66')+' '+INC)
# CPC 42
alterar('CPC_42.md','8. As demonstrações contábeis', rot(nv('8 As demonstrações contábeis da entidade cuja','Demonstrações contábeis pelo custo'),'8'))
alterar('CPC_42.md','25. No final do primeiro', rot(nv('25 No final do primeiro','Vigência',[('CPC 51 26.','CPC 51.')]),'25'))
depois('CPC_42.md','41. A vigência', rot(nv('42 A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em 10 de outubro de 2025, alterou os itens 8','28. Altera'),'42')+' '+INC)
# CPC 45
alterar('CPC_45.md','- B14.  As  informações', '- '+rot(nv('B14 As informações','(a) os valores incluídos'),'B14'), ALT, lista=True)
alterar('CPC_45.md','- (b) a entidade deve  fornecer', '- '+nv('(b) a entidade deve fornecer uma conciliação','Apêndice C'), ALTA, lista=True)
p=ab('CPC_45.md'); A[p]=A[p].rstrip('\n')+'\n\n## Apêndice C - Data de vigência e transição\n\n'+rot(nv('C1E A Revisão','11. Altera'),'C1E')+' '+INC+'\n'
for p,s in A.items():
    assert 'XXXXX' not in s and 'xxxxx' not in s
    open(p,'w',encoding='utf-8').write(s)
# controle
EST=REPO+'controle/revisoes.json'; d=json.load(open(EST,encoding='utf-8'))
r=json.load(open(REPO+'controle/revisoes-do-cpc.json',encoding='utf-8')); x=[v for v in r['revisoes'] if v['numero']==28][0]
for p in A:
    rel=p[len(REPO):]
    if rel in d['revisados']: d['tachados'][rel]=len(re.findall('<del>',A[p])); print(rel,'tachados',d['tachados'][rel])
    x['normas'][rel]='incorporada'
json.dump(d,open(EST,'w',encoding='utf-8'),ensure_ascii=False,indent=2); open(EST,'a').write('\n')
x['observacao']+=' Nos itens 13 do CPC 24 e 53 do CPC 29, o documento tacha o ponto final junto com o texto antigo; o ponto foi mantido. No item 51 do CPC 27 o documento escreve "Pronunciamento Técnico 23" (sem "CPC"); reproduzido. Títulos de vigência criados onde o texto compilado não os tinha (CPC 22, 24 e 45), com o nome que a Revisão usa.'
json.dump(r,open(REPO+'controle/revisoes-do-cpc.json','w',encoding='utf-8'),ensure_ascii=False,indent=2); open(REPO+'controle/revisoes-do-cpc.json','a').write('\n')
print('ok', len(A),'arquivos')
