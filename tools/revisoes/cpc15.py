import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_15.md'
D = 'Altera os itens 50 e B64'
t50 = r.novo('50 Após o encerramento', 'Vigência e transição', depois=D).rstrip(' .…').removesuffix(' Erro') + '.'
n.alterar(A, '50. Após o encerramento', r.item('50', t50))
t64r = r.novo('64R A Revisão', 'Apêndice B', depois=D).rstrip(' .…') + '.'
n.depois(A, '64Q. A Revisão CPC 19', r.item('64R', t64r) + ' ' + r.INC)
tb = r.novo('Para o caso de ser impraticável', 'CPC 23 – Base de Preparação das Demonstrações Contábeis', depois=D) + 'CPC 23 – Base de Preparação das Demonstrações Contábeis.'
tb = tb.replace('TécnicoCPC', 'Técnico CPC')
print(tb)
n.alterar(A, 'Para o caso de ser impraticável', tb)
n.gravar('--gravar' in sys.argv)
