import re, sys
REPO=__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', '..')) + '/'
TUDO=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'r29-tudo.txt')
GRAVAR='--gravar' in sys.argv
R29='Revisão de Pronunciamentos Técnicos nº 29'
INC=f'(Incluído pela {R29})'; INCA=f'(Incluída pela {R29})'; ALT=f'(Alterado pela {R29})'; ALTA=f'(Alterada pela {R29})'
sp=lambda s: re.sub(r'\s+',' ',s).strip()

# Texto da Revisão: sem número de página, sem tachado, sublinhado aberto, sem "[...]"
partes=[]
for l in open(TUDO,encoding='utf-8').read().split('\n'):
    m=re.match(r'p\.(\d+)  (.*)$',l)
    if not m or m.group(2).strip()==m.group(1): continue
    partes.append(m.group(2))
T=' '.join(partes)
T=re.sub(r'\[-.*?-\]','',T); T=re.sub(r'\{\+(.*?)\+\}',r'\1',T)
T=T.replace('[...]',' ').replace('[…]',' ')
T=sp(T).replace(' ,',',').replace(' .','.')
T=T.replace('n o 29','nº 29')
def entre(ini, fim):
    i=T.index(ini); j=T.index(fim,i+len(ini)); assert T.count(ini)>=1
    return sp(T[i:j])
def corta(txt, marcas):
    """divide 'txt' nas marcas dadas (na ordem), devolvendo [antes, trecho1, ...]"""
    out=[]; resto=txt
    for m in marcas:
        k=resto.index(m); out.append(sp(resto[:k])); resto=resto[k:]
    out.append(sp(resto)); return out

def item(rotulo, texto, nota=INC): 
    assert texto.startswith(rotulo+' '), (rotulo, texto[:30])
    return f'{rotulo}. {texto[len(rotulo)+1:]} {nota}'

# ---- 5B-5D
i5B=entre('5B O item 30A','5C O item 30B'); i5C=entre('5C O item 30B','5D O item 30C'); i5D=entre('5D O item 30C','11A Se a entidade')
c5D,a5D,b5D=corta(i5D,['(a) no escopo','(b) fora do escopo'])
bloco5=f"\n\n{item('5B',i5B)}\n\n{item('5C',i5C)}\n\n{item('5D',c5D)}\n- {a5D}\n- {b5D}\n"
# ---- 11A / 11B
i11A=entre('11A Se a entidade tiver designado','(a) que investimentos em instrumentos')
f11A=entre('(f) o ganho ou perda na mensuração','11B Se a entidade tiver desreconhecido')
d11B=entre('(d) quaisquer transferências de ganho ou perda acumulada dentro do patrimônio líquido durante o período relacionado','20B A entidade')
# ---- 20B-20D
i20B=entre('20B A entidade deve divulgar','20C Para permitir'); i20C=entre('20C Para permitir','20D Por exemplo'); i20D=entre('20D Por exemplo','Contratos referenciados em energia elétrica dependente da natureza 30A')
c20C,a20C,b20C,cc20C=corta(i20C,['(a) uma descrição','(b) informações quantitativas','(c) o valor contábil'])
bloco20=f"\n\n{item('20B',i20B)}\n\n{item('20C',c20C)}\n- {a20C}\n- {b20C}\n- {cc20C}\n\n{item('20D',i20D)}\n"
# ---- subtítulo + 30A-30C
i30A=entre('30A A entidade deve divulgar em uma única','30B A entidade deve desagregar'); i30B=entre('30B A entidade deve desagregar','30C Se a entidade divulga'); i30C=entre('30C Se a entidade divulga','44KK Não utilizado')
p=corta(i30A,['(a) informações sobre aspectos','(i) variabilidade','(ii) o risco de que','(b) informação sobre compromissos','(i) fluxos de caixa futuros','(ii) informação qualitativa','(c) informações qualitativas e quantitativas','(i) os custos oriundos da aquisição','(ii) os recebimentos','(iii) os custos oriundos das compras'])
c30A,a,ai,aii,b,bi,bii,c,ci,cii,ciii=p
bloco30=(f"## Contratos referenciados em energia elétrica dependente da natureza {INC}\n\n{item('30A',c30A)}\n- {a}\n  - {ai}\n  - {aii}\n- {b}\n  - {bi}\n  - {bii}\n- {c}\n  - {ci}\n  - {cii}\n  - {ciii}\n\n"
         f"{item('30B',i30B)}\n\n{item('30C',i30C)}\n\n")
# ---- 44KK-44PP
rot=['44KK','44LL','44MM','44NN','44OO','44PP']
t44=entre('44KK Não utilizado','B38 O item 42G(a)')
ps=corta(t44,[r+' ' for r in rot[1:]])
bloco44='\n\n'+'\n\n'.join(item(r,x) for r,x in zip(rot,ps))
# ---- B38
nB38=entre('B38 O item 42G(a)','7. Inclui os itens 2.3A')
assert 'não observáveis conforme' in nB38; nB38=nB38.replace('não observáveis conforme','não observáveis, conforme')

for nome,v in [('5B-5D',bloco5),('11A intro',i11A),('11A (f)',f11A),('11B (d)',d11B),('20B-20D',bloco20),('30A-30C',bloco30),('44KK-44PP',bloco44),('B38',nB38)]:
    print(f'===== {nome}\n{v}\n')

if GRAVAR:
    p='normas/CPCs/CPC_40.md'; s=open(REPO+p,encoding='utf-8').read()
    def trocar(velho,novo):
        global s; assert s.count(velho)==1,(velho[:70],s.count(velho)); s=s.replace(velho,novo)
    L=s.split('\n')
    def linha(pref):
        ls=[l for l in L if l.startswith(pref)]; assert len(ls)==1,(pref,len(ls)); return ls[0]
    # 5B-5D depois do 5A
    l5A=linha('5. 5A.  Os requisitos de divulgação de risco de crédito'); trocar(l5A+'\n', l5A+bloco5)
    # 11A
    v=linha('- 11A.  Se  a  entidade  tiver  designado'); c=sp(v[2:])
    assert sp(i11A).startswith('11A ') and sp(c).removesuffix(':').replace('11A. ','11A ') in i11A
    trocar(v+'\n', f'<del>- {c}</del>\n- 11A. {i11A[4:]} {ALT}\n')
    v=linha('- (c)   o valor justo de cada um desses investimentos'); c=sp(v[2:])
    n=c.replace('o valor justo de cada um desses investimentos ao final','o valor justo ao final'); assert n!=c
    trocar(v+'\n', f'<del>- {c}</del>\n- {n} {ALTA}\n')
    v=linha('- (e)   quaisquer  transferências  de  ganho  ou  perda'); c=sp(v[2:]).removesuffix(' (Incluído pela Revisão CPC 12)')
    assert c.endswith('transferências.')
    trocar(v+'\n', f'<del>- {c}</del> (Incluído pela Revisão CPC 12)\n- {c[:-1]}; {ALTA}\n- {f11A} {INCA}\n')
    # 11B
    v=linha('- (c)   o ganho ou a perda acumulada na alienação.'); c=sp(v[2:]).removesuffix(' (Incluído pela Revisão CPC 12)')
    assert c.endswith('alienação.')
    trocar(v+'\n', f'<del>- {c}</del> (Incluído pela Revisão CPC 12)\n- {c[:-1]}; {ALTA}\n- {d11B} {INCA}\n')
    # 20B-20D depois do 20A
    l20A=linha('- 20A. A entidade deve divulgar a análise'); trocar(l20A+'\n', l20A+bloco20)
    # subtítulo + 30A-30C antes de "Natureza e extensão dos riscos decorrentes"
    trocar('## Natureza e extensão dos riscos decorrentes de instrumentos financeiros\n', bloco30+'## Natureza e extensão dos riscos decorrentes de instrumentos financeiros\n')
    # 44KK-44PP depois do 44JJ
    l44=linha('44JJ A Revisão de Pronunciamentos Técnicos nº 24'); trocar(l44+'\n', l44+bloco44+'\n')
    # B38
    v=linha('- B38.  O item 42G(a) requer'); c=sp(v[2:])
    assert c.endswith('dados significativos que não eram baseados em dados de mercado observáveis, conforme descrito no item 27A.')
    trocar(v+'\n', f'<del>- {c}</del>\n\n- B38. {nB38[4:]} {ALT}\n')
    open(REPO+p,'w',encoding='utf-8').write(s); print('gravado', p)
