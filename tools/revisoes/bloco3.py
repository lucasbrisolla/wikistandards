import re, sys
REPO=__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', '..')) + '/'
TUDO=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'r29-tudo.txt')
GRAVAR='--gravar' in sys.argv; SO40='--cpc40' in sys.argv
R29='Revisão de Pronunciamentos Técnicos nº 29'
INC=f'(Incluído pela {R29})'; INCA=f'(Incluída pela {R29})'; ALT=f'(Alterado pela {R29})'; ALTA=f'(Alterada pela {R29})'; ELA=f'(Eliminada pela {R29})'
sp=lambda s: re.sub(r'\s+',' ',s).strip()
partes=[]
for l in open(TUDO,encoding='utf-8').read().split('\n'):
    m=re.match(r'p\.(\d+)  (.*)$',l)
    if not m or m.group(2).strip()==m.group(1): continue
    partes.append(m.group(2))
T=' '.join(partes)
T=re.sub(r'\[-.*?-\]','',T); T=re.sub(r'\{\+(.*?)\+\}',r'\1',T)
T=T.replace('[...]',' ').replace('[…]',' ')
T=sp(T).replace(' ,',',').replace(' .','.').replace('( ','(').replace(' )',')')
def entre(ini, fim):
    i=T.index(ini); j=T.index(fim,i+len(ini)); return sp(T[i:j])
def corta(txt, marcas):
    out=[]; resto=txt
    for m in marcas:
        if m.endswith(' '):
            mm=re.search(re.escape(m)+r'(?=[A-ZÀ-Ú])', resto); assert mm,(m,resto[:60]); k=mm.start()
        else: k=resto.index(m)
        out.append(sp(resto[:k])); resto=resto[k:]
    out.append(sp(resto)); return out
def item(rot, txt, nota=INC):
    assert txt.startswith(rot+' '),(rot,txt[:40]); return f'- {rot} {txt[len(rot)+1:]} {nota}'
def itens(texto, rotulos):
    ps=corta(texto,[r+' ' for r in rotulos[1:]]); return [item(r,x) for r,x in zip(rotulos,ps)]

arquivos={}
def abrir(p):
    if p not in arquivos: arquivos[p]=open(REPO+p,encoding='utf-8').read()
def trocar(p, velho, novo):
    abrir(p); s=arquivos[p]; assert s.count(velho)==1,(p,velho[:80],s.count(velho)); arquivos[p]=s.replace(velho,novo)
def linha(p, pref):
    abrir(p); ls=[l for l in arquivos[p].split('\n') if l.startswith(pref)]; assert len(ls)==1,(pref,len(ls)); return ls[0]
def alterar(p, pref, novo, nota=ALT, nota_antiga=''):
    v=linha(p,pref); c=sp(v)
    if nota_antiga: assert c.endswith(nota_antiga),(pref,c[-60:]); c=c[:-len(nota_antiga)].rstrip()
    ant=f'<del>{c}</del>' if not c.startswith('- ') else f'<del>{c}</del>'
    trocar(p, v+'\n', f'{ant}{(" "+nota_antiga) if nota_antiga else ""}\n\n{novo} {nota}\n')

# ======================= CPC 40, 11A (c) e (d): redação da Revisão ("ao fim")
if SO40:
    p40='normas/CPCs/CPC_40.md'
    c40=entre('(c) o valor justo ao fim','(d) os dividendos')
    d40=entre('(d) os dividendos reconhecidos','(e) quaisquer transferências de ganho ou perda acumulada dentro do patrimônio líquido durante o período, incluindo')
    v=linha(p40,'- (c) o valor justo ao final do período de relatório;')
    trocar(p40, v, f'- {c40} {ALTA}')
    v=linha(p40,'- (d)  os  dividendos  reconhecidos')
    trocar(p40, v+'\n', f'<del>- {sp(v[2:])}</del>\n- {d40} {ALTA}\n')
    print('CPC 40 (c):',c40); print('CPC 40 (d):',d40)
    if True:
        if GRAVAR: open(REPO+p40,'w',encoding='utf-8').write(arquivos[p40]); print('gravado', p40)
        sys.exit()
    del arquivos[p40]

# ======================= CPC 48
p='normas/CPCs/CPC_48.md'
# 2.1(b)(ii)
nii=entre('(ii) passivos de arrendamento reconhecidos','2.3A Os itens')
alterar(p,'- (ii)  passivos de arrendamento reconhecidos por arrendatário estão sujeitos aos requisitos  de  desreconhecimento  do  item  3.3.1', f'- {nii}', ALTA, '(Alterado pela Revisão CPC 13)')
# 2.3A, 2.3B, subtítulo antes do 2.4
n23=itens(entre('2.3A Os itens','Contratos para adquirir ou vender itens não financeiros'),['2.3A','2.3B'])
v=linha(p,'- (c)  compromissos para fornecer empréstimo à taxa de juros abaixo do mercado')
trocar(p, v+'\n\n- 2.4 ', v+'\n\n'+'\n\n'.join(n23)+f'\n\n## Contratos para adquirir ou vender itens não financeiros {INC}\n\n- 2.4 ')
# 2.6, último parágrafo
n26=entre('O contrato, ao qual seja aplicada','2.8 A entidade')
v=linha(p,'O  contrato,  ao  qual  seja  aplicada'); trocar(p, v+'\n', f'<del>{sp(v)}</del>\n\n{n26} {ALT}\n')
# 2.8 depois do 2.7
n28=item('2.8',entre('2.8 A entidade deve aplicar','5.1.3 Apesar'))
v=linha(p,'- 2.7 A opção lançada'); trocar(p, v+'\n', v+'\n\n'+n28+'\n')
# 5.1.3
n513=entre('5.1.3 Apesar','6.10.1 Alguns').replace('CPC 47), se','CPC 47, se')
assert 'pelo montante determinado ao aplicar o CPC 47, se' in n513
alterar(p,'- 5.1.3 Apesar', '- '+n513)
# 6.10.1, 6.10.2 depois do 6.8.12
n610=itens(entre('6.10.1 Alguns','7.1.10 Não utilizado'),['6.10.1','6.10.2'])
trocar(p,'\n\n## Capítulo 7 - Data de vigência e transição', '\n\n'+'\n\n'.join(n610)+'\n\n## Capítulo 7 - Data de vigência e transição')
# 7.1.10 a 7.1.15
n71=itens(entre('7.1.10 Não utilizado','7.2.47 A entidade'),['7.1.10','7.1.11','7.1.12','7.1.13','7.1.14','7.1.15'])
trocar(p,'\n\n## 7.2 Transição', '\n\n'+'\n\n'.join(n71)+'\n\n## 7.2 Transição')
# 7.2.47 a 7.2.53 (7.2.49 com alíneas)
t72=entre('7.2.47 A entidade','Apêndice A – Definição de termos')
rot=['7.2.47','7.2.48','7.2.49','7.2.50','7.2.51','7.2.52','7.2.53']
ps=corta(t72,[r+' ' for r in rot[1:]]); bl=[]
for r,x in zip(rot,ps):
    if r=='7.2.49':
        c,a,b=corta(x,['(a) a categoria','(b) a categoria']); bl.append(item(r,c)+f'\n- {a}\n- {b}')
    else: bl.append(item(r,x))
trocar(p,'\n\n## 7.3.1 e 7.3.2 Eliminados.', '\n\n'+'\n\n'.join(bl)+'\n\n## 7.3.1 e 7.3.2 Eliminados.')
# Apêndice A
nA='Os seguintes termos são definidos no item 11 do CPC 39, no Apêndice A do CPC 40 ou no Apêndice A do CPC 46 e são utilizados neste pronunciamento com os significados especificados no CPC 39, no CPC 40 ou no CPC 46:'
v=linha(p,'Os seguintes termos são definidos no item 11 do CPC 39'); assert sp(v).endswith('no CPC 46 ou no CPC 47:')
trocar(p, v+'\n', f'<del>{sp(v)}</del>\n\n{nA} {ALT}\n')
v=linha(p,'- (g)  preço de transação.'); trocar(p, v+'\n', f'<del>- (g) preço de transação.</del> {ELA}\n')
# B2.7, B2.8 com subtítulo
nB2=itens(entre('B2.7 Alguns contratos','Data de reconhecimento inicial ou desreconhecimento'),['B2.7','B2.8'])
trocar(p,'\n\n## Reconhecimento e desreconhecimento (Capítulo 3)', f'\n\n## Contratos para aquisição de energia elétrica dependente da natureza {INC}\n\n'+'\n\n'.join(nB2)+'\n\n## Reconhecimento e desreconhecimento (Capítulo 3)')
# B3.1.2A com subtítulo
nB312=item('B3.1.2A',entre('B3.1.2A Exceto','B3.3.8 Independentemente'))
trocar(p,'\n\n## Compra ou venda de forma regular de ativo financeiro', f'\n\n## Data de reconhecimento inicial ou desreconhecimento {INC}\n\n{nB312}\n\n## Compra ou venda de forma regular de ativo financeiro')
# B3.3.8 a B3.3.10
t=entre('B3.3.8 Independentemente','B4.1.8A Na avaliação')
b8,b9,b10=corta(t,['B3.3.9 ','B3.3.10 '])
c,a,b,cc=corta(b8,['(a) na entidade','(b) na entidade','(c) o risco'])
bl=[item('B3.3.8',c)+f'\n- {a}\n- {b}\n- {cc}', item('B3.3.9',b9), item('B3.3.10',b10)]
trocar(p,'\n\n## Classificação (Capítulo 4)', '\n\n'+'\n\n'.join(bl)+'\n\n## Classificação (Capítulo 4)')
# B4.1.8A depois do B4.1.8
n8A=item('B4.1.8A',entre('B4.1.8A Na avaliação','B4.1.10 Se o ativo'))
v=linha(p,'- B4.1.8 A  entidade  deve  avaliar'); trocar(p, v+'\n', v+'\n\n'+n8A+'\n')
# B4.1.10 + B4.1.10A
n10=entre('B4.1.10 Se o ativo','B4.1.10A Em alguns'); n10A=item('B4.1.10A',entre('B4.1.10A Em alguns','B4.1.13 Os exemplos'))
alterar(p,'- B4.1.10 Se o ativo', '- '+n10)
trocar(p, '- '+n10+' '+ALT+'\n', '- '+n10+' '+ALT+'\n\n'+n10A+'\n')
# tabelas: Instrumento EA (B4.1.13) e Instrumento I (B4.1.14)
EA_i='**Instrumento EA**<br><br>O instrumento EA é um empréstimo com taxa de juros que é ajustada a cada período de reporte por um número fixo de pontos-base caso o devedor atinja no período de reporte anterior uma redução específica em suas emissões de carbono, definida contratualmente.<br><br>Os ajustes máximos acumulados não podem alterar de maneira significativa a taxa de juros do empréstimo.'
EA_a=('Os fluxos de caixa contratuais constituem exclusivamente pagamentos de principal e juros sobre o montante principal em aberto. A entidade considera se os fluxos de caixa contratuais que podem surgir tanto antes quanto depois de cada alteração nos fluxos de caixa contratuais constituem exclusivamente pagamentos de principal e juros (vide item B4.1.10).<br><br>'
      'Se o evento contingente de atingir a meta de emissões de carbono ocorrer, a taxa de juros é ajustada por um número fixo de pontos-base, resultando em fluxos de caixa contratuais que são consistentes com os de um acordo de empréstimo básico. É somente por conta da natureza do evento contingente em si não se relacionar diretamente com as alterações nos riscos e custos básicos de empréstimo que a entidade não pode concluir – sem análises adicionais – se os fluxos de caixa dos ativos financeiros constituem exclusivamente pagamentos de principal e juros.<br><br>'
      'A entidade então avalia se, em todos os cenários possíveis de acordo com o contrato, os fluxos de caixa contratuais não seriam significativamente diferentes dos fluxos de caixa contratuais de um ativo financeiros com termos contratuais idênticos, mas sem a característica contingente associada às emissões de carbono (vide item B4.1.10A).<br><br>'
      'Uma vez que quaisquer ajustes durante a vida do instrumento não resultariam em fluxos de caixa contratuais que seriam significativamente diferentes, a entidade conclui que o empréstimo possui fluxos de caixa contratuais que constituem exclusivamente pagamentos de principal e juros sobre o valor do principal em aberto.')
I_i='**Instrumento I**<br><br>O Instrumento I é um empréstimo com taxa de juros que é ajustada a cada período de reporte para acompanhar os movimentos de um indexador de mercado relacionado ao preço do carbono durante o período de reporte anterior.'
I_a='Os fluxos de caixa contratuais não constituem exclusivamente pagamentos de principal e juros sobre o valor do principal em aberto.<br><br>Os fluxos de caixa contratuais são indexados a uma variável (o índice de preço de carbono) que não é um risco ou custo básico de empréstimo. Os fluxos de caixa contratuais são, desta forma, inconsistentes com um acordo de empréstimo básico (vide item B4.1.8A).'
tab=lambda i,a: f'| Instrumento | Análise |\n|---|---|\n| {i} | {a} |\n\n{INC}\n\n'
trocar(p,'\n- B4.1.14 Os exemplos', '\n'+tab(EA_i,EA_a)+'- B4.1.14 Os exemplos')
trocar(p,'\n- B4.1.15 Em alguns casos', '\n'+tab(I_i,I_a)+'- B4.1.15 Em alguns casos')
# B4.1.16 (partido em dois parágrafos) + B4.1.16A
n16=entre('B4.1.16 Esse pode','B4.1.16A A situação'); n16A=item('B4.1.16A',entre('B4.1.16A A situação','B4.1.17 Contudo'))
abrir(p); s=arquivos[p]; i=s.index('- B4.1.16 Esse'); j=s.index('\n\n- B4.1.17',i); v=s[i:j]
trocar(p, v, f'<del>- {sp(v[2:])}</del>\n\n- {n16} {ALT}\n\n{n16A}')
# B4.1.17
n17=entre('B4.1.17 Contudo','B4.1.20 Em alguns'); alterar(p,'- B4.1.17 Contudo', '- '+n17)
# B4.1.20 + B4.1.20A
n20=entre('B4.1.20 Em alguns','B4.1.20A Algumas'); n20A=item('B4.1.20A',entre('B4.1.20A Algumas','B4.1.21 '))
alterar(p,'- B4.1.20 Em alguns', '- '+n20)
trocar(p, '- '+n20+' '+ALT+'\n', '- '+n20+' '+ALT+'\n\n'+n20A+'\n')
# B4.1.21 (introdução)
n21=entre('B4.1.21 Em transações','B4.1.23 O conjunto'); alterar(p,'- B4.1.21 Nessas  transações', '- '+n21)
# B4.1.23
n23b=entre('B4.1.23 O conjunto','8. Altera os itens 5, 7 da OCPC'); alterar(p,'- B4.1.23 O conjunto', '- '+n23b)

for nome,v in [('2.1(b)(ii)',nii),('2.3A/B',n23),('2.6',n26),('2.8',n28),('5.1.3',n513),('6.10',n610),('7.1.x',n71),('7.2.47-53',bl if False else ps),('B2.7/8',nB2),('B3.1.2A',nB312),('B3.3.8-10',[b8,b9,b10]),('B4.1.8A',n8A),('B4.1.10',n10),('B4.1.10A',n10A),('B4.1.16',n16),('B4.1.16A',n16A),('B4.1.17',n17),('B4.1.20',n20),('B4.1.20A',n20A),('B4.1.21',n21),('B4.1.23',n23b)]:
    print(f'== {nome}: {v if isinstance(v,str) else " || ".join(v)}\n')
if GRAVAR:
    for q,s in arquivos.items(): open(REPO+q,'w',encoding='utf-8').write(s)
    print('gravado', ', '.join(arquivos))
