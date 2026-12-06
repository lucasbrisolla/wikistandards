import sys, difflib
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_39.md'
DEP = 'Altera os itens 34, 39, 40, 41 e AG29'
def rev(ini, fim, fix=()):
    k = r.NOVO.index(DEP)
    i = r.NOVO.index(ini, k); j = r.NOVO.index(fim, i + len(ini))
    t = sp(r.NOVO[i:j])
    for a, b in fix:
        assert a in t, (ini, a); t = t.replace(a, b)
    return t
T = {
 '34. O montante': rev('O montante de ações em tesouraria', 'Juros, dividendos, perdas', [('relacionadas', 'relacionadas.'), ('Demonstrações Contábeis A entidade', 'Demonstrações Contábeis. A entidade')]),
 '39. O montante': rev('O montante dos custos de transação', '40.', [('CPC 51 O montante', 'CPC 51. O montante'), ('no patrimônio líquido e divulgado', 'no patrimônio líquido e divulgado')]),
 '40. Dividendos': rev('Dividendos classificados', '41 Ganhos', [('CPC 40 Em', 'CPC 40. Em'), ('abrangente resultado.', 'abrangente. ')] if False else [('CPC 40 Em', 'CPC 40. Em'), ('abrangente resultado.', 'abrangente.')]),
 '41. Ganhos': rev('Ganhos e perdas relacionados', '...', [('CPC 51 a entidade', 'CPC 51, a entidade'), ('da entidade', 'da entidade')]),
}
T['34. O montante'] = '34. ' + T['34. O montante']
T['39. O montante'] = '39. ' + T['39. O montante']
T['40. Dividendos'] = '40. ' + T['40. Dividendos']
T['41. Ganhos'] = '41. ' + T['41. Ganhos']
T['41. Ganhos'] = T['41. Ganhos'].rstrip('. ') + '.'
v = n.linha(A, 'AG29.')
c = sp(v)
old = 'de acordo com os Pronunciamentos Técnicos CPC 26 -Apresentação das Demonstrações Contábeis e CPC 36 -Demonstrações Consolidadas.'
assert old in c
novo = c.replace(old, 'de acordo com os Pronunciamentos Técnicos CPC 51 e CPC 36 – Demonstrações Consolidadas.', 1)
if '--ver' in sys.argv:
    a, b = novo.split(), rev('AG29 Nas demonstrações', 'Alcance').split() if False else (None, None)
for pref, texto in T.items():
    n.alterar(A, pref, texto)
n.alterar(A, 'AG29.', novo)
h = n.linha(A, '97T A Revisão')
n.trocar(A, h + '\n', h + f'\n\n97U A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou os itens 34, 39, 40, 41 e AG29. A entidade aplicará essas alterações quando aplicar o CPC 51. {r.INC}\n')
n.gravar('--gravar' in sys.argv)
