import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_06.md'
t = r.novo('49 Na demonstração do resultado', 'Apêndice C', depois='Altera o item 49 e inclui o item C1E').rstrip(' .…')
print('NOVO 49:', t)
n.alterar(A, '49. Na  demonstração', r.item('49', t + '.'))
c1e = r.novo('C1E A Revisão', 'Uma nota de rodapé', depois='Altera o item 49 e inclui o item C1E')
n.depois(A, 'C1D. A Revisão', r.item('C1E', c1e) + ' ' + r.INC)
nota = f'<sup>*</sup> Quando emitiu a Revisão de Pronunciamentos Técnicos nº 28 em {r.data}, o CPC alterou o título do CPC 23 para Base de Preparação das Demonstrações Contábeis. {r.INC}'
a = n.linha(A, '- (a)  retrospectivamente, a cada período')
assert a.rstrip().endswith('Retificação de Erro; ou')
n.trocar(A, a + '\n', a.replace('Retificação de Erro; ou', 'Retificação de Erro<sup>*</sup>; ou') + '\n')
b = n.linha(A, '- (b) retrospectivamente,  com  efeito')
n.trocar(A, b + '\n', b + '\n\n' + nota + '\n')
n.gravar('--gravar' in sys.argv)
