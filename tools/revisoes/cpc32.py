import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_32.md'
T51 = 'CPC 51 – Apresentação e Divulgação nas Demonstrações Contábeis'
# objetivo
v = n.linha(A, 'Este Pronunciamento exige que a entidade contabilize')
old = 'ver Pronunciamento Técnico CPC 26 - Apresentação das Demonstrações Contábeis sobre'
assert old in v
n.alterar(A, 'Este Pronunciamento exige que a entidade contabilize', sp(v).replace(old, f'ver Pronunciamento Técnico {T51} sobre', 1))
# 62A(a)
v = n.linha(A, '- (a) ajuste no balanço de abertura de lucros retidos')
old = 'CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro);'
assert old in v
n.alterar(A, '- (a) ajuste no balanço de abertura de lucros retidos', sp(v)[2:].replace(old, 'CPC 23 – Base de Preparação das Demonstrações Contábeis);', 1), lista=True)
# subtítulos (do Sumário e do corpo) e itens 77 e 78
H1o, H1n = 'Despesa (receita) tributária relacionada a resultado de atividades ordinárias (operacionais)', 'Despesa (receita) tributária relacionada a itens reconhecidos no resultado'
H2o, H2n = 'Diferença de câmbio sobre ativo ou passivo diferido no exterior', 'Diferenças de câmbio sobre ativos e passivos denominados em moeda estrangeira e passivos decorrentes de tributos sobre o lucro'
n.trocar(A, f'#### {H1o}\n', f'#### {H1n}\n')
n.trocar(A, f'#### {H2o}\n', f'#### {H2n}\n')
for o, nv, pg in ((H1o, H1n, '77 - 77A  |'), (H2o, H2n, '78        |')):
    l = [x for x in n._abrir(A).split('\n') if x.startswith('| ' + o)]
    assert len(l) == 1, o
    cel = l[0].split('|')
    larg = len(cel[1]) - 2
    novo = nv.ljust(larg) if len(nv) <= larg else nv
    n.trocar(A, l[0] + '\n', '| ' + novo + ' |' + '|'.join(cel[2:]) + '\n')
n.alterar(A, '77. A despesa (receita) tributária', '77. A despesa (receita) tributária relacionada a itens reconhecidos em resultado de operações em continuidade deve ser apresentada na categoria de tributos sobre o lucro na demonstração do resultado.')
n.alterar(A, '78. O Pronunciamento Técnico CPC 02', f'78. Se as diferenças de câmbio sobre ativos e passivos denominados em moeda estrangeira decorrentes de tributos sobre o lucro forem reconhecidas no resultado de acordo com o CPC 02, tais diferenças devem ser classificadas aplicando os requisitos do item 67 do {T51}.')
# 81(ab) e (h)(ii)
v = n.linha(A, '- (ab) valor do tributo')
n.alterar(A, '- (ab) valor do tributo', '(ab) valor do tributo sobre o lucro relacionado a cada componente de outros resultados abrangentes (ver o item 62 e o item 93 do CPC 51);', lista=True)
n.alterar(A, '  - (ii) resultado das atividades ordinárias (operacionais) da operação descontinuada', '(ii) resultado da operação descontinuada para o período, juntamente com os valores correspondentes a cada período anterior apresentado;', lista=True)
# 98H: nota de rodapé
v = n.linha(A, '98H. A entidade deve aplicar essas alterações retrospectivamente')
old = 'CPC 23 Políticas Contábeis, Mudança de Estimativa e Retificação de Erro.'
assert old in v
n.trocar(A, v + '\n', v.replace(old, 'CPC 23 Políticas Contábeis, Mudança de Estimativa e Retificação de Erro<sup>*</sup>.', 1) + f'\n\n<sup>*</sup> Quando emitiu a Revisão de Pronunciamentos Técnicos nº 28, o CPC alterou o título do CPC 23 para Base de Preparação das Demonstrações Contábeis. {r.INC}\n')
# 98N depois da lista do 98M
b = n.linha(A, '- (b) aplicar os itens 88B e 88D')
n.trocar(A, b + '\n', b + f'\n\n98N A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou o texto do subtítulo “objetivo”, os itens 62A, 77 (e seu respectivo subtítulo) e 78 (e seu respectivo subtítulo) e o item 81. A entidade aplicará essas alterações quando aplicar o CPC 51. {r.INC}\n')
n.gravar('--gravar' in sys.argv)
