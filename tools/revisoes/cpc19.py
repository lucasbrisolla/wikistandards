import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_19.md'
v = n.linha(A, 'C1B. Não obstante os requisitos do item 28 do Pronunciamento Técnico CPC 23,')
novo = v.replace('item 28 do Pronunciamento Técnico CPC 23, quando', 'item 28 do Pronunciamento Técnico CPC 23<sup>*</sup>, quando', 1)
assert novo != v
nota = f'<sup>*</sup> Quando emitiu a Revisão de Pronunciamentos Técnicos nº 28 em {r.data}, o CPC alterou o título do CPC 23 para Base de Preparação das Demonstrações Contábeis. {r.INC}'
n.trocar(A, v + '\n', novo + '\n\n' + nota + '\n')
n.gravar('--gravar' in sys.argv)
