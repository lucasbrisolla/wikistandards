import sys, re
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_31.md'
DEP = 'Altera os itens 2, 3, 5A, 5B, 13'
def rev(ini, fim, fix=()):
    k = r.NOVO.index(DEP)
    i = r.NOVO.index(ini, k); j = r.NOVO.index(fim, i + len(ini))
    t = sp(r.NOVO[i:j])
    for a, b in fix:
        assert a in t, (ini, a, t); t = t.replace(a, b)
    return t
T = {}
T['2'] = rev('Os requisitos de classificação', '3 Os ativos')
T['3'] = rev('Os ativos classificados', '...')
T['5A'] = rev('A classificação, apresentação', '5B')
T['5Bp'] = rev('Divulgações adicionais sobre ativos', 'Classificação de ativo não')
T['13'] = rev('A entidade não deve classificar', '...')
T['17'] = rev('Quando se espera que a venda', '...')
T['26Aa'] = rev('não deve seguir a orientação', '...')
T['33'] = rev('A entidade deve apresentar ou evidenciar', '...')
T['33biv'] = rev('as despesas de tributos sobre o lucro', 'A análise pode')
T['33bp'] = rev('A análise pode ser', '(c)')
T['33c'] = rev('os fluxos de caixa líquidos', '(d)')
T['33d'] = rev('o montante do resultado das operações continuadas', '33A')
T['33A'] = rev('Se a entidade apresentar a demonstração', '34 A')
T['34'] = rev('A entidade deve reapresentar', '35')
T['35'] = rev('Os ajustes efetuados', '...')
T['36'] = rev('Se a entidade deixar de classificar', '36A')
T['36A'] = rev('A entidade que esteja compromissada', '...')
T['38'] = rev('A entidade deve apresentar o ativo', '39 Se')
T['39'] = rev('Se o grupo de ativos mantido', '...')

def f(k, *pares, fim=None):
    t = T[k]
    for a, b in pares:
        assert a in t, (k, a); t = t.replace(a, b)
    if fim: t = t.rstrip() + fim
    T[k] = t
f('3', ('Contábeis Contábeis,', 'Contábeis,'), fim='.')
f('5A', ('apresentação, a mensuração', 'apresentação, mensuração'))
f('5Bp', ('Contábeis 26, em particular os itens 6A e 31A do CPC 2315 Norma.', 'Contábeis, em particular os itens 6A e 31A do CPC 23.'))
f('13', fim='.'); f('17', fim='.')
f('26Aa', ('apresentação, e mensuração', 'apresentação, mensuração'))
f('33bp', ('explicativas Se', 'explicativas. Se'), ('descontinuadas isto', 'descontinuadas, isto'))
f('33c', ('explicativas Essas', 'explicativas. Essas'))
f('33d', ('explicativas resultado.', 'explicativas.'))
f('33A', ('CPC 5110A 26,', 'CPC 51,'))
f('35', ('descontinuadas A natureza', 'descontinuadas. A natureza'))
f('36', ('descontinuadas de acordo', 'descontinuadas, de acordo'))
f('36A', fim='.'); f('39', fim='.')

def alt(prefixo, novo):
    v = n.linha(A, prefixo)
    ind = v[:len(v) - len(v.lstrip())]
    c = sp(v); marcador = ''
    if c.startswith('- '): marcador, c = '- ', c[2:]
    m = re.search(r'\s*(\((?:Alterad|Incluíd|Eliminad)[^)]*\)(?:\s*\((?:Alterad|Incluíd|Eliminad)[^)]*\))*)$', c)
    antiga = ''
    if m: antiga, c = ' ' + m.group(1), c[:m.start()]
    sep = '\n' if marcador else '\n\n'
    n.trocar(A, v + '\n', f'{ind}{marcador}<del>{c}</del>{antiga}{sep}{ind}{marcador}{novo} {r.ALT}\n')

alt('2. Os requisitos de classificação', '2. ' + T['2'])
alt('3. Os ativos classificados', '3. ' + T['3'])
alt('5A. A classificação', '5A. ' + T['5A'])
alt('Divulgações adicionais sobre ativos não circulantes', T['5Bp'])
alt('13. A entidade não deve classificar', '13. ' + T['13'])
alt('17. Quando se espera', '17. ' + T['17'])
alt('- (a) não deve seguir a orientação dos itens 27 a 29', T['26Aa'])
alt('33. A entidade deve evidenciar', '33. ' + T['33'])
alt('  - (iv) as despesas de imposto de renda', '(iv) ' + T['33biv'])
alt('A análise pode ser apresentada nas notas', T['33bp'])
alt('- (c) os fluxos de caixa líquidos atribuíveis', '(c) ' + T['33c'])
alt('- (d) o montante do resultado das operações continuadas', '(d) ' + T['33d'])
alt('33A. Se a entidade apresentar', '33A. ' + T['33A'])
alt('34. A entidade deve apresentar novamente', '34. ' + T['34'])
alt('35. Os ajustes efetuados', '35. ' + T['35'])
alt('36. Se a entidade deixar de classificar', '36. ' + T['36'])
alt('36A. A entidade que esteja', '36A. ' + T['36A'])
alt('38. A entidade deve apresentar o ativo', '38. ' + T['38'])
alt('39. Se o grupo de ativos mantido', '39. ' + T['39'])
# 26A(a) e 33(b) tem marcador "- (a)": o alt preserva "- "
# títulos e Sumário
H = [('Classificação de ativo não circulante como mantido para venda', 'Classificação de ativo não circulante (ou grupos de ativos) como mantido para venda ou mantido para distribuição a sócios', '## '),
     ('Mensuração de ativo não circulante classificado como mantido para venda', 'Mensuração de ativo não circulante (ou grupos de ativos) classificado como mantidos para venda', '## '),
     ('Mensuração de ativo não circulante mantido para venda', 'Mensuração de ativo não circulante (ou grupos de ativos)', '### '),
     ('Apresentação de operação descontinuada', 'Operação descontinuada', '### '),
     ('Apresentação de ativo não circulante classificado como mantido para venda', 'Ativo não circulante ou grupo de ativos classificado como mantido para venda', '### ')]
for o, nv, nivel in H:
    n.trocar(A, f'{nivel}{o}\n', f'{nivel}{nv}\n')
    ls = [x for x in n._abrir(A).split('\n') if x.startswith('| ') and x[2:].split('|')[0].strip().lower() == o.lower()]
    assert len(ls) == 1, o
    l = ls[0]; cel = l.split('|')
    novo = nv.upper() if cel[1].strip().isupper() else nv
    n.trocar(A, l + '\n', '| ' + novo.ljust(len(cel[1]) - 2) + ' |' + '|'.join(cel[2:]) + '\n')
h = n.linha(A, '44M A Revisão')
n.trocar(A, h + '\n', h + f'\n\n44N A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou os itens 2, 3, 5A, 5B, 13, 17, 26A, 33–36A, 38 e 39, e os títulos antes dos itens 31 e 38. A entidade deverá aplicar essas alterações quando aplicar o CPC 51. {r.INC}\n')
n.gravar('--gravar' in sys.argv)
