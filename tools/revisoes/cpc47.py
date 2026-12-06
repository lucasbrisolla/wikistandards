import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_47.md'
P = '43. À medida que as circunstâncias'
v = n.linha(A, P)
old = 'CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro.'
assert old in v
n.alterar(A, P, v.replace(old, 'CPC 23 – Base de Preparação das Demonstrações Contábeis.', 1))
c = n.linha(A, 'C1C. A Revisão')
n.trocar(A, c + '\n', c + f'\n\nC1D. A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou o item 43. A entidade aplicará essas alterações quando aplicar o CPC 51. {r.INC}\n')
a = n.linha(A, '- (a) retrospectivamente, a cada período anterior, apresentado de acordo com o CPC 23,')
assert 'de acordo com o CPC 23, sujeito' in a
n.trocar(A, a + '\n', a.replace('com o CPC 23, sujeito', 'com o CPC 23<sup>*</sup>, sujeito', 1) + '\n')
b = n.linha(A, '- (b) retrospectivamente, com efeito cumulativo da aplicação inicial')
n.trocar(A, b + '\n', b + f'\n\n<sup>*</sup> Quando emitiu a Revisão de Pronunciamentos Técnicos nº 28 em {r.data}, o CPC alterou o título do CPC 23 para Base de Preparação das Demonstrações Contábeis. {r.INC}\n')
n.gravar('--gravar' in sys.argv)
