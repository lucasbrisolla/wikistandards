import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_46.md'
v = n.linha(A, '51. Para utilizar a exceção do item 48')
old = 'CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro.'
assert old in v
n.alterar(A, '51. Para utilizar a exceção do item 48', v.replace(old, 'CPC 23 – Base de Preparação das Demonstrações Contábeis.', 1))
v3 = n.linha(A, 'C3. Os requerimentos de divulgação')
n.trocar(A, v3 + '\n', v3 + f'\n\nC7. A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou o item 51. A entidade aplicará essas alterações quando aplicar o CPC 51. {r.INC}\n')
n.gravar('--gravar' in sys.argv)
