import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'ICPCs/ICPC_12.md'
INC = r.INC
# (d) do item 6
d6 = r.novo('(d) O Pronunciamento Técnico CPC 51', '8 A reversão').rstrip(' …').replace('abrangente Ao cumprir','abrangente. Ao cumprir')
d6 = d6.rstrip(' .…') + '.'
assert d6.endswith('separadamente como tal.'), d6[-60:]
n.alterar(A, '- (d) o CPC 26', d6, lista=True)
i8 = r.item('8', r.novo('8 A reversão periódica', 'Data de vigência'))
n.alterar(A, '8. A reversão periódica', i8)
refs = ['CPC 06 - Arrendamentos', 'CPC 51 - Apresentação e Divulgação nas Demonstrações Contábeis',
        'CPC 23 - Base de Preparação das Demonstrações Contábeis', 'CPC 27 - Ativo Imobilizado',
        'CPC 20 - Custos de Empréstimos', 'CPC 01 - Redução ao Valor Recuperável de Ativos',
        'CPC 25 - Provisões, Passivos Contingentes e Ativos Contingentes']
n.trocar(A, '\n## Contexto\n', '\n## Referências\n\n' + '\n'.join(f'- {x} {r.INC_A}' if hasattr(r, 'INC_A') else f'- {x} ' + INC.replace('Incluído', 'Incluída') for x in refs) + '\n\n## Contexto\n')
n.trocar(A, '\n## Exemplos ilustrativos\n', '\n## Data de vigência\n\n' + r.item('9C', r.novo('9C A Revisão', '35. Altera').rstrip(' .…') + '.') + ' ' + INC + '\n\n## Exemplos ilustrativos\n')
n.gravar('--gravar' in sys.argv)
