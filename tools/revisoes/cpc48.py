import sys, re, difflib
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_48.md'
DEP = 'item 7.1.11 no CPC 48'
# (prefixo no wiki, início na Revisão, fim na Revisão, trocas wiki->novo)
V = 'ver CPC 26'
Rr = [
 ('- 5.6.5 ', '5.6.5 Se a entidade', '...', [('(ver CPC 26 -Apresentação das Demonstrações Contábeis)', '(ver CPC 51 – Apresentação e Divulgação nas Demonstrações Contábeis)')]),
 ('- 5.6.7 ', '5.6.7 Se a entidade', '5.7 Ganhos', [(V, 'ver CPC 51')]),
 ('- 5.7.10 ', '5.7.10 O ganho', '...', [(V, 'ver CPC 51')]),
 ('  - (i) se a transação prevista protegida resultar', '(i) se a transação prevista protegida resultar', '(ii) para hedges', [(V, 'ver CPC 51')]),
 ('  - (ii) para hedges de fluxo de caixa que não', '(ii) para hedges de fluxo', '(iii) contudo', [(V, 'ver CPC 51')]),
 ('  - (iii) contudo, se esse valor', '(iii) contudo', '6.5.12', [(V, 'ver CPC 51')]),
 ('- (b) se não se espera mais que ocorram fluxos', '(b) se não se espera mais que ocorram', 'Hedges de investimento', [(V, 'ver CPC 51')]),
 ('- 6.5.14 ', '6.5.14 O ganho', 'Contabilização do valor de opção', [(V, 'ver CPC 51')]),
 ('  - (i) se o item protegido resultar', '(i) se o item protegido resultar', '(ii) para relação', [(V, 'ver CPC 51')]),
 ('  - (ii) para relação de proteção que não', '(ii) para relação de proteção', '(iii) entretanto', [(V, 'ver CPC 51')]),
 ('  - (iii) entretanto, se não se espera', '(iii) entretanto', 'a alteração no valor justo do valor de opção', [(V, 'ver CPC 51')]),
 ('- (c) a alteração no valor justo do valor de opção', 'a alteração no valor justo do valor de opção no tempo que cobre item', '...', [('(ver CPC 26). Entretanto', '(ver CPC 51). Entretanto'), ('(ver CPC 26).', '(vide CPC 51).')]),
 ('- 6.7.2 ', '6.7.2 Se o instrumento', '...', [(V, 'ver CPC 51')]),
]
def feito(prefixo, ini, fim, trocas):
    v = n.linha(A, prefixo)
    ind = v[:len(v) - len(v.lstrip())]
    c = sp(v)[2:]
    novo = c
    for a, b in trocas:
        assert novo.count(a) >= 1, (prefixo, a)
        novo = novo.replace(a, b, 1) if a != V else novo.replace(a, b)
    return v, ind, c, novo
REV_INTEIRO = {6, 7, 11}  # a Revisão cita o item com palavras diferentes do PDF compilado
def aplicar():
    for k, (p, ini, fim, tr) in enumerate(Rr):
        v, ind, c, novo = feito(p, ini, fim, tr)
        if k in REV_INTEIRO:
            kk = r.NOVO.index(DEP); i = r.NOVO.index(ini, kk); j = r.NOVO.index(fim, i + len(ini))
            novo = sp(r.NOVO[i:j]).replace(' 26)', ')')
            if k == 11:
                novo = '(c) ' + novo + '.'
        antiga = ''
        m = re.search(r'\s*(\((?:Alterad|Incluíd|Eliminad)[^)]*\))$', c)
        if m: antiga, c = ' ' + m.group(1), c[:m.start()]
        n.trocar(A, v + '\n', f'{ind}- <del>{c}</del>{antiga}\n{ind}- {novo} {r.ALT}\n')
    # nota "não utilizado" do 7.1.11 vira o item da Revisão 28
    v = n.linha(A, '- 7.1.11 Não utilizado.')
    n.trocar(A, v + '\n', f'- <del>7.1.11 Não utilizado.</del> (Incluído pela Revisão de Pronunciamentos Técnicos nº 29)\n\n- 7.1.11 A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou os itens 5.6.5, 5.6.7, 5.7.10, 6.5.11, 6.5.12, 6.5.14, 6.5.15, 6.7.2 e B4.1.2A. A entidade aplicará essas alterações quando aplicar o CPC 51. {r.INC}\n')
    v = n.linha(A, '- B4.1.2A ')
    c = sp(v)[2:]
    assert '(ver CPC 23)' in c
    n.alterar(A, '- B4.1.2A ', c.replace('(ver CPC 23)', '(ver CPC 23 – Base de Preparação das Demonstrações Contábeis)', 1), lista=True)
    v = n.linha(A, '- 7.2.1 ')
    old = 'CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro, exceto'
    assert old in v
    n.trocar(A, v + '\n', v.replace(old, 'CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro<sup>*</sup>, exceto', 1) + f'\n\n<sup>*</sup> Quando emitiu a Revisão de Pronunciamentos Técnicos nº 28 em {r.data}, o CPC alterou o título do CPC 23 para Base de Preparação das Demonstrações Contábeis. {r.INC}\n')
    n.gravar('--gravar' in sys.argv)
if __name__ == '__main__':
    aplicar()
