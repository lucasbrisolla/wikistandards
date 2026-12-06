import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp, dif
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'ICPCs/ICPC_09.md'

# 23(b) e 34(b): só a classificação muda
n.alterar(A, '- (b) o  ágio  por  expectativa', trocas=[('classificado no subgrupo de intangíveis no balanço', 'classificado separadamente no balanço')])
n.alterar(A, '- (b) a  diferença  mencionada  no  item  23(b)', trocas=[('classificada no grupo do intangível nas', 'classificada separadamente nas')])

# 26: redação inteira da Revisão ("do" some junto com "no subgrupo", como na imagem da p.59)
novo26 = r.item('26', r.novo('26 No balanço consolidado', '34 (b)', fix=[('registrado do separadamente', 'registrado separadamente')]))
print('DIFERENÇAS 26:', dif(sp(n.linha(A, '26. No balanço')), novo26))
n.alterar(A, '26. No balanço', novo26)

# balanços: a linha do goodwill deixa de ser "Intangível (goodwill)"
for velho_rot in ('| Intangível (goodwill) | $ 254        |', '| Intangível (goodwill) | $ 360     |'):
    n.trocar(A, velho_rot, velho_rot.replace('Intangível (goodwill)', '<del>Intangível (goodwill)</del> Goodwill'))
n.trocar(A, '| Totais                  | $ 2.954      |                         | $ 2.954        |\n',
         '| Totais                  | $ 2.954      |                         | $ 2.954        |\n\n' + r.ALTA.replace('(Alterada', '(Tabela alterada') + '\n')
n.trocar(A, '| Totais                  | $ 3.060   |                         | $ 3.060   |\n',
         '| Totais                  | $ 3.060   |                         | $ 3.060   |\n\n' + r.ALTA.replace('(Alterada', '(Tabela alterada') + '\n')

# nota (*) do Balanço Consolidado 1 (o wiki só tem o "(*)" na linha do goodwill, sem o texto da nota)
n.trocar(A, '| Total             | $ 2.550  | Total                          | $ 2.550  |\n\nAdmita-se,  agora,',
         '| Total             | $ 2.550  | Total                          | $ 2.550  |\n\n'
         '(*) Note-se que o ágio (goodwill) está registrado separadamente, no balanço consolidado, em nível de conta, e não de subconta como no balanço individual. ' + r.INC + '\n\nAdmita-se,  agora,')

# parágrafo do exemplo: "ao ativo intangível." → "ao seu ativo."
n.alterar(A, 'Segundo a determinação do Pronunciamento Técnico CPC 36, a contabilização desses $ 25',
          trocas=[('acréscimo ao ativo intangível.', 'acréscimo ao seu ativo.')])
n.gravar('--gravar' in sys.argv)
