import sys, json, re
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from r28 import *
ALT=f'(Alterado pela {R28})'; ALTA=f'(Alterada pela {R28})'; INC=f'(Incluído pela {R28})'; ELI=f'(Eliminado pela {R28})'
NOTA=f'<sup>*</sup> Quando emitiu a {R28} em {DATA}, o CPC alterou o título do CPC 23 para Base de Preparação das Demonstrações Contábeis. {INC}'
A={}
def ab(arq):
    p=REPO+'normas/'+arq
    if p not in A: A[p]=open(p,encoding='utf-8').read()
    return p
def troca(arq,v,n):
    p=ab(arq); assert A[p].count(v)==1,(arq,v[:70],A[p].count(v)); A[p]=A[p].replace(v,n)
def linha(arq,pref):
    p=ab(arq); ls=[l for l in A[p].split('\n') if l.startswith(pref)]; assert len(ls)==1,(arq,pref,len(ls)); return ls[0]
def rot(t,r): assert t.startswith(r+' '),(r,t[:30]); return f'{r}. {t[len(r)+1:]}'
def alterar(arq,pref,novo,nota=ALT,lista=False):
    v=linha(arq,pref); c=sp(v); m=re.search(r'\s*(\((Alterad|Incluíd)[^)]*\))$',c); ant=''
    if m: ant=' '+m.group(1); c=c[:m.start()]
    troca(arq, v+'\n', f'<del>{c}</del>{ant}\n'+('' if lista else '\n')+f'{novo} {nota}\n')
def depois(arq,pref,bloco):
    v=linha(arq,pref); troca(arq, v+'\n', v+'\n\n'+bloco+'\n')
def ref(arq, velho, novo):
    v=linha(arq,'- '+velho); assert sp(v)=='- '+velho,(arq,v); troca(arq, v+'\n', f'- <del>{velho}</del>\n- {novo} {ALT}\n')
def nv(ini,fim,fix=()):
    t=trecho(NOVO,ini,fim)
    for a,b in fix: assert a in t,(ini,a); t=t.replace(a,b)
    return t
C23V='CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro'; C23N='CPC 23 - Base de Preparação das Demonstrações Contábeis'
C26V='CPC 26 - Apresentação das Demonstrações Contábeis'; C51N='CPC 51 - Apresentação e Divulgação nas Demonstrações Contábeis'
# CPC 04
alterar('CPCs/CPC_04.md','102.  A estimativa', rot(nv('102 A estimativa','Disposições transitórias',[('Contábeis e Erro.','Contábeis.')]),'102'))
depois('CPCs/CPC_04.md','130M. A Revisão', rot(nv('130N A Revisão','INTERPRETAÇÃO TÉCNICA'),'130N')+' '+INC)
ref('CPCs/CPC_04.md', C26V, C51N)
i5=nv('6 Se Esta Interpretação','32. Altera'); alterar('CPCs/CPC_04.md','5. Esta Interpretação', '5. '+i5[2:])
# CPC 16
alterar('CPCs/CPC_16.md','39. Algumas', rot(nv('39 Algumas entidades','Data de vigência'),'39'))
p=ab('CPCs/CPC_16.md'); assert A[p].rstrip().endswith('40 a 42. (Eliminados).')
A[p]=A[p].rstrip('\n')+'\n\n## Data de vigência\n\n'+rot(nv('40H A Revisão','16. Altera'),'40H')+' '+INC+'\n'
# ICPC 07
ref('ICPCs/ICPC_07.md','Pronunciamento Técnico '+C26V,'Pronunciamento Técnico '+C51N)
t=nv('2. O Comitê','Data efetiva'); assert t.endswith('nas notas explicativas'); alterar('ICPCs/ICPC_07.md','2. O Comitê', t+'.')
depois('ICPCs/ICPC_07.md','18. A entidade deve aplicar esta Interpretação', rot(nv('21 A Revisão de Pronunciamentos Técnicos nº 28','40. Altera'),'21')+' '+INC)
# ICPC 16
ref('ICPCs/ICPC_16.md', C23V, C23N); ref('ICPCs/ICPC_16.md', C26V, C51N)
alterar('ICPCs/ICPC_16.md','11. A entidade deve divulgar o ganho', rot(nv('11 A entidade deve apresentar o ganho','Data de transição'),'11'))
depois('ICPCs/ICPC_16.md','13. A entidade deve aplicar uma alteração', rot(nv('18 A Revisão de Pronunciamentos Técnicos nº 28','42. Altera'),'18')+' '+INC)
# ICPC 19
ref('ICPCs/ICPC_19.md', C26V, C51N); ref('ICPCs/ICPC_19.md', C23V, C23N)
v=linha('ICPCs/ICPC_19.md','- A2. Mudanças'); assert v.endswith('Retificação de Erro.')
troca('ICPCs/ICPC_19.md', v+'\n', v[:-1]+'<sup>*</sup>.\n\n'+NOTA+'\n')
# ICPC 20
ref('ICPCs/ICPC_20.md', C26V, C51N); ref('ICPCs/ICPC_20.md', C23V, C23N)
t=nv('10 De acordo com o CPC 23','Data de vigência')
if t.startswith('10 De acordo com o CPC 23 a entidade'): t=t.replace('CPC 23 a entidade','CPC 23, a entidade',1)
assert t.startswith('10 De acordo com o CPC 23, a entidade'); alterar('ICPCs/ICPC_20.md','10. De acordo com o CPC 26', rot(t,'10'))
troca('ICPCs/ICPC_20.md','\n## Exemplos ilustrativos','\n## Data de vigência\n\n'+rot(nv('27D A Revisão','39. Altera'),'27D')+f' {INC}\n\n## Exemplos ilustrativos')
# ICPC 22
v=linha('ICPCs/ICPC_22.md','- '+C26V); troca('ICPCs/ICPC_22.md', v+'\n', f'- <del>{C26V}</del> {ELI}\n')
ref('ICPCs/ICPC_22.md', C23V, C23N)
alterar('ICPCs/ICPC_22.md','14. A entidade deve refletir', rot(nv('14 A entidade deve refletir','Apêndice A – Orientação',[('Contábeis e Erro.','Contábeis.')]),'14'))
alterar('ICPCs/ICPC_22.md','- (a) julgamentos feitos', '- '+nv('(a) julgamentos feitos ao determinar','(b) informações sobre as premissas',[('27G do CPC 23 26;','27G do CPC 23;')]), ALTA, lista=True)
alterar('ICPCs/ICPC_22.md','- (b) informações sobre as premissas', '- '+nv('(b) informações sobre as premissas','Apêndice B',[('31A a 31E do CPC 23125 26.','31A a 31E do CPC 23.')]), ALTA, lista=True)
depois('ICPCs/ICPC_22.md','B1. A vigência', rot(nv('B1A A Revisão','46. Altera'),'B1A')+' '+INC)
for p,s in A.items():
    assert 'XXXXX' not in s and 'xxxxx' not in s
    open(p,'w',encoding='utf-8').write(s)
EST=REPO+'controle/revisoes.json'; d=json.load(open(EST,encoding='utf-8'))
RC=REPO+'controle/revisoes-do-cpc.json'; r=json.load(open(RC,encoding='utf-8')); x=[v for v in r['revisoes'] if v['numero']==28][0]
for p in A:
    rel=p[len(REPO):]
    if rel in d['revisados']: d['tachados'][rel]=len(re.findall('<del>',A[p])); print(rel,'tachados',d['tachados'][rel])
    assert x['normas'][rel]=='pendente'; x['normas'][rel]='incorporada'
x['observacao']+=' CPC 04: o item 5 da Interpretação vem no documento como "6 Se Esta Interpretação…"; mantida a numeração 5 e reproduzido o "Se". ICPC 22, A4(b): "aplicando o os itens de" reproduzido. ICPC 07, item 2: ponto final mantido. Títulos "Data de vigência" criados no CPC 16 e na ICPC 20. ICPC 09 fica à parte (balanços de exemplo).'
json.dump(d,open(EST,'w',encoding='utf-8'),ensure_ascii=False,indent=2); open(EST,'a').write('\n')
json.dump(r,open(RC,'w',encoding='utf-8'),ensure_ascii=False,indent=2); open(RC,'a').write('\n')
print('ok',len(A),'arquivos')
