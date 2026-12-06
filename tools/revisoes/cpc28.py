import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_28.md'
v = n.linha(A, '31. O Pronunciamento Técnico CPC 23')
old = 'CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro afirma'
assert old in v
novo = v.replace(old, 'CPC 23 – Base de Preparação das Demonstrações Contábeis afirma', 1)
n.alterar(A, '31. O Pronunciamento Técnico CPC 23', novo)
v85 = n.linha(A, '85H A Revisão')
n.trocar(A, v85, v85 + '\n\n' + f'85I A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou o item 31. A entidade aplicará essas alterações quando aplicar o CPC 51. {r.INC}' + '\n')
n.gravar('--gravar' in sys.argv)
