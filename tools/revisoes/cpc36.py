import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_36.md'
v = n.linha(A, 'C2. A entidade deve aplicar este Pronunciamento Técnico retrospectivamente')
old = 'Retificação de Erro, salvo conforme especificado nos itens C2A a C6.'
assert old in v
novo = v.replace(old, 'Retificação de Erro<sup>*</sup>, salvo conforme especificado nos itens C2A a C6.', 1)
nota = f'<sup>*</sup> Quando emitiu a Revisão de Pronunciamentos Técnicos nº 28 em {r.data}, o CPC alterou o título do CPC 23 para Base de Preparação das Demonstrações Contábeis. {r.INC}'
n.trocar(A, v + '\n', novo + '\n\n' + nota + '\n')
n.gravar('--gravar' in sys.argv)
