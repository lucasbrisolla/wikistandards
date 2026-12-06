import re, sys, difflib, json
REPO=__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', '..')) + '/'
TUDO=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'r29-tudo.txt')
GRAVAR='--gravar' in sys.argv
R29='Revisão de Pronunciamentos Técnicos nº 29'
sp=lambda s: re.sub(r'\s+',' ',s).strip()

# texto da Revisão (sem o tachado, com o sublinhado), por trecho de linhas do r29-tudo
rev=[l.split('  ',1)[1] if '  ' in l else '' for l in open(TUDO,encoding='utf-8').read().split('\n')]
def revisao(ini, fim):
    s=' '.join(rev[ini-1:fim])
    s=re.sub(r'\[-.*?-\]','',s); s=re.sub(r'\{\+(.*?)\+\}',r'\1',s)
    return sp(s)
def palavras(s):
    s=s.replace('–','-').replace('—','-')
    s=re.sub(r'\((Alterad[oa]|Incluíd[oa]|Eliminad[oa]s?) pela [^)]*\)','',s)
    return re.findall(r'[\wÀ-ú]+',s.lower())
REVW=None
def conferir(nome, novo, _ini=None, _fim=None, esperado=()):
    global REVW
    if REVW is None: REVW=palavras(revisao(1,len(rev)))
    b=palavras(novo)
    chave=b[1:7]
    ks=[k for k in range(len(REVW)) if REVW[k:k+len(chave)]==chave]
    if not ks: print(f'??? {nome}: começo não achado na Revisão: {chave}'); return
    k=ks[0]-1
    a=REVW[k:k+len(b)+15]
    ops=difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes()
    while ops and ops[-1][0]=='delete' and ops[-1][2]==len(a): ops=ops[:-1]
    if ops and ops[-1][0]=='replace' and ops[-1][2]==len(a): pass
    dif=[(op,a[i1:i2],b[j1:j2]) for op,i1,i2,j1,j2 in ops if op!='equal']
    dif=[d for d in dif if (d[1],d[2]) not in esperado]
    print(f'{"ok " if not dif else "DIF"} {nome}' + (f' ({len(ks)} ocorrência(s))' if len(ks)>1 else '') + ('' if not dif else ': '+'; '.join(f'{op} {x}→{y}' for op,x,y in dif)))

def ler(p): return open(REPO+p,encoding='utf-8').read()
arquivos={}
def trocar(p, velho, novo, n=1):
    s=arquivos.get(p) or ler(p)
    assert s.count(velho)==n, (p, velho[:60], s.count(velho))
    arquivos[p]=s.replace(velho,novo)

# ---------------- CPC 03
p='normas/CPCs/CPC_03.md'; s=ler(p)
trocar(p,'| ALTERAÇÃO DO PASSIVO DECORRENTE DE ATIVIDADE DE FINANCIAMENTO | 44A–44E |\n',
         '| ALTERAÇÃO DO PASSIVO DECORRENTE DE ATIVIDADE DE FINANCIAMENTO | 44A–44E |\n| ACORDOS DE FINANCIAMENTO DE FORNECEDORES | 44F |\n')
v37=[l for l in s.split('\n') if l.startswith('37. Quando o critério contábil')][0]
corpo=v37.removesuffix(' (Alterado pela Revisão CPC 03)')
assert corpo!=v37
n37=corpo.replace('ou no método de custo','ou no custo').replace('participe (por exemplo, coligada, empreendimento controlado em conjunto ou controlada), representados','participe representados')
assert n37.count('(')==0
n37+=f' (Alterado pela {R29})'
trocar(p, v37+'\n', f'<del>{corpo}</del> (Alterado pela Revisão CPC 03)\n\n{n37}\n')
conferir('CPC 03 item 37', n37, 59, 67)
n64=f'64. Não utilizado. (Incluído pela {R29})'
n65=f'65. A {R29}, aprovada pelo CPC em 6 de fevereiro de 2026, alterou o item 37. A entidade deve aplicar estas alterações para o período anual de reporte iniciado em, ou após, 1º de janeiro de 2026. (Incluído pela {R29})'
ancora='\n\n## Exemplos ilustrativos'
trocar(p, ancora, '\n\n'+n64+'\n'+n65+ancora)
conferir('CPC 03 itens 64-65', n64+' '+n65, 69, 74)

# ---------------- CPC 12
p='normas/CPCs/CPC_12.md'; s=ler(p)
vb=[l for l in s.split('\n') if l.startswith("- (b) em que situações é requerida a ado'ção")][0]
nb=vb.replace("ado'ção","adoção").replace('passivos , ou','passivos, ou')+f' (Alterada pela {R29})'
trocar(p, vb+'\n', f'<del>{vb}</del>\n{nb}\n')
conferir('CPC 12 item 1(b)', nb, 85, 87, esperado=[([],['b'])])
v7=[l for l in s.split('\n') if l.startswith('7. É necessário observar')][0]
n7=v7.replace('No entando','No entanto').replace('este Pronunicamento','este Pronunciamento')+f' (Alterado pela {R29})'
trocar(p, v7+'\n', f'<del>{v7}</del>\n\n{n7}\n')
conferir('CPC 12 item 7', n7, 89, 99, esperado=[(['entanto','entando'],['entanto'])])

# ---------------- CPC 25
p='normas/CPCs/CPC_25.md'; s=ler(p)
i=s.index('## Exemplo 8 - Contrato oneroso'); j=s.index('## Exemplo 10A - Caso judicial')
bloco=s[i:j].rstrip('\n'); saida=[]
for l in bloco.split('\n'):
    if not l.strip() or l.strip()=='<!-- image -->': saida.append(l); continue
    if l.startswith('## '):
        saida.append('## <del>'+l[3:].strip()+'</del>')
        if l.startswith('## Exemplo'): saida+=['',f'(Eliminado pela {R29})']
    else: saida.append('<del>'+sp(l)+'</del>')
trocar(p, s[i:j], '\n'.join(saida)+'\n\n')
trocar(p,'## Exemplo 10A - Caso judicial\n', f'## Exemplo 10 - Caso judicial\n\n(Alterado pela {R29}; antes, Exemplo 10A)\n')

# ---------------- CPC 36
p='normas/CPCs/CPC_36.md'; s=ler(p)
def linha(prefixo):
    ls=[l for l in s.split('\n') if l.startswith(prefixo)]; assert len(ls)==1,(prefixo,len(ls)); return ls[0]
v9=linha('9. Dois  ou  mais investidores'.replace('mais investidores','mais  investidores'))
n9=sp(v9).replace('CPC 19 -Negócios','CPC 19 – Negócios').replace('CPC 18 -Investimento em Coligada, em Controlada e','CPC 18 – Investimento em Coligada e').replace('CPC 38 -Instrumentos Financeiros: Reconhecimento e Mensuração.','CPC 48 – Instrumentos Financeiros.')
assert 'CPC 48' in n9 and 'Controlada e' not in n9
n9+=f' (Alterado pela {R29})'
trocar(p, v9+'\n', f'<del>{v9}</del>\n\n{n9}\n')
conferir('CPC 36 item 9', n9, 167, 177, esperado=[(['4838'],['48']),(['e'],[])])
v25=linha('4. (b)  reconhecer o investimento')
c25=sp(v25[3:]).removesuffix(' (Alterada pela Revisão CPC 08)')
n25=c25.replace('CPC 38 -Instrumentos Financeiros: Reconhecimento e Mensuração ou','CPC 48 – Instrumentos Financeiros ou')
assert n25!=c25
trocar(p, v25+'\n', f'<del>- {c25}</del> (Alterada pela Revisão CPC 08)\n- {n25} (Alterada pela {R29})\n')
conferir('CPC 36 item 25(b)', n25, 183, 193, esperado=[(['4838'],['48'])])
v31=linha('31. Salvo conforme descrito no item 32')
c31=v31.removesuffix(' (Incluído pela Revisão CPC 04)'); assert c31!=v31
n31=sp(c31).replace('Pronunciamento Técnico CPC 38.','Pronunciamento Técnico CPC 48.')+f' (Alterado pela {R29})'
trocar(p, v31+'\n', f'<del>{c31}</del> (Incluído pela Revisão CPC 04)\n\n{n31}\n')
conferir('CPC 36 item 31', n31, 197, 201, esperado=[(['4838'],['48'])])
v74=linha('- B74.  Esse relacionamento')
n74=sp(v74[2:]).replace('quando o investidor ou aqueles que dirigem as atividades do investidor possuem a capacidade','quando o investidor possui a capacidade').replace('em nome do investidor. Nessas circunstâncias, o investidor deve','em nome do investidor. A parte pode ainda ser um agente de fato quando aqueles que dirigem as atividades do investidor tem a habilidade de dirigir aquela parte a atuar em nome do investidor. O investidor deve').replace('indireta a, ou','indireta a, ou')
assert 'tem a habilidade' in n74 and 'possuem' not in n74
n74+=f' (Alterado pela {R29})'
trocar(p, v74+'\n', f'<del>- {sp(v74[2:])}</del>\n\n- {n74}\n')
conferir('CPC 36 item B74', n74, 203, 210)
v85=linha('- (c)  mensurar seus ativos financeiros ao valor justo')
c85=sp(v85[2:]).removesuffix(' (Incluído pela Revisão CPC 04)')
n85=c85.replace('CPC 38.','CPC 48.')+f' (Alterada pela {R29})'
trocar(p, v85+'\n', f'<del>- {c85}</del> (Incluído pela Revisão CPC 04)\n- {n85}\n')
conferir('CPC 36 item B85L(c)', n85, 220, 221, esperado=[(['4838'],['48'])])
i=s.index('- B91.  O Pronunciamento Técnico CPC 38'); j=s.index('\n',s.index('todos  os  outros  casos,  instrumentos  contendo',i))
v91=s[i:j]; c91=sp(v91.replace('\n',' '))[2:]
n91=c91.replace('CPC 38','CPC 48')+f' (Alterado pela {R29})'
trocar(p, v91, f'<del>- {c91}</del>\n\n- {n91}')
conferir('CPC 36 item B91', n91, 222, 228, esperado=[(['4838'],['48'])]*3)
v99=linha('- B99A. Se a controladora')
c99=sp(v99[2:]); assert c99.count('CPC 38')==1
n99=c99.replace('CPC 38','CPC 48').replace('excontrolada','ex-controlada')+f' (Alterado pela {R29})'
trocar(p, v99+'\n', f'<del>- {c99}</del>\n\n- {n99}\n')
conferir('CPC 36 item B99A', n99, 229, 246, esperado=[(['4838'],['48'])])
nC1B=f'- C1B. A {R29}, aprovada pelo CPC em 6 de fevereiro de 2026, alterou o item B74. A entidade deve aplicar essas alterações para o período anual de reporte iniciado em, ou após, 1º de janeiro de 2026. (Incluído pela {R29})'
trocar(p,'- C1A. (Eliminado). (Incluído pela Revisão CPC 03)\n','- C1A. (Eliminado). (Incluído pela Revisão CPC 03)\n'+nC1B+'\n')
conferir('CPC 36 item C1B', nC1B, 247, 250)

# ---------------- CPC 37
p='normas/CPCs/CPC_37.md'; s=ler(p)
v39=[l for l in s.split('\n') if l.startswith('- 39AI A Revisão')][0]
n39=f'- 39AK. A {R29}, aprovada pelo CPC em 6 de fevereiro de 2026, alterou os itens B5 e B6. A entidade deve aplicar essas alterações para o período anual de reporte iniciado em, ou após, 1º de janeiro de 2026. (Incluído pela {R29})'
trocar(p, v39+'\n', v39+'\n'+n39+'\n')
conferir('CPC 37 item 39AK', n39, 255, 258)
vB5=[l for l in s.split('\n') if l.startswith('- B5.') and 'IFRS  9  (CPC  48)' in l][0]
cB5=sp(vB5[2:]).removesuffix(' (Alterado pela Revisão CPC 12)')
nB5=cB5.replace('risco de moeda). Contudo','risco de moeda) (vide item 6.4.1(a) do CPC 48). Contudo'); assert nB5!=cB5
trocar(p, vB5+'\n', f'<del>- {cB5}</del> (Alterado pela Revisão CPC 12)\n\n- {nB5} (Alterado pela {R29})\n')
conferir('CPC 37 item B5', nB5, 260, 270)
vB6=[l for l in s.split('\n') if l.startswith('- B6.') and 'IFRS 9 (CPC 48)' in l][0]
cB6=sp(vB6[2:]).removesuffix(' (Alterado pela Revisão CPC 12)')
nB6=cB6.replace('não atende às condições previstas na IFRS 9','não atende aos critérios qualificáveis do item 6.4.1(b) e (c) da IFRS 9'); assert nB6!=cB6
trocar(p, vB6+'\n', f'<del>- {cB6}</del> (Alterado pela Revisão CPC 12)\n\n- {nB6} (Alterado pela {R29})\n')
conferir('CPC 37 item B6', nB6, 271, 279)

if GRAVAR:
    for p,s in arquivos.items(): open(REPO+p,'w',encoding='utf-8').write(s)
    print('gravado:', ', '.join(arquivos))
