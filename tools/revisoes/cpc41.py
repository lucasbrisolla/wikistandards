import sys, re
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_41.md'
def alt(prefixo, novo):
    n.alterar(A, prefixo, novo)
alt('4A. Como a companhia', '4A. Se a entidade apresentar os itens de resultado em uma demonstração de resultado separada de uma demonstração do resultado abrangente, conforme o item 12(b) do Pronunciamento Técnico CPC 51 – Apresentação e Divulgação nas Demonstrações Contábeis, ela deve apresentar o resultado por ação somente na demonstração de resultado.')
v = n.linha(A, '13. Todos os itens de receitas e despesas')
old = 'da companhia que forem'
assert old in v and '(ver Pronunciamento Técnico CPC 26 -Apresentação das Demonstrações Contábeis).' in v
alt('13. Todos os itens de receitas e despesas', sp(v).replace(old, 'da entidade que forem').replace('(ver Pronunciamento Técnico CPC 26 -Apresentação das Demonstrações Contábeis).', '(ver CPC 51).'))
alt('67A. Como a companhia', '67A. Se a entidade apresentar itens de resultado em uma demonstração do resultado separada de uma demonstração do resultado abrangente, conforme descrito no item 12(b) do CPC 51, ela apresentará o lucro básico e o diluído por ação, conforme exigido nos itens 66 e 67, na demonstração do resultado.')
alt('68. A companhia que reportar', '68. A entidade que reportar operação descontinuada deve apresentar os resultados por ação básicos e diluídos relativamente à operação descontinuada, demonstração do resultado ou deve divulgar essas informações em notas explicativas.')
alt('68A. Como a companhia', '68A. Se a entidade apresentar itens de resultado em uma demonstração do resultado separada de uma demonstração do resultado abrangente, conforme descrito no item 12(b) do CPC 51, ela apresentará o lucro básico e o diluído por ação para a operação descontinuada, conforme exigido no item 68, na demonstração do resultado ou divulgar essas informações nas notas explicativas.')
# 73 e 73A excluídos
for p in ('73. Se a companhia divulgar', '73A. O item 73 também se aplica'):
    v = n.linha(A, p)
    c = sp(v)
    n.trocar(A, v + '\n', f'<del>{c}</del> {r.ELI}\n')
a = n.linha(A, '<del>73A. O item 73')
n.trocar(A, a + '\n', a + f'''

73B. Além de apresentar o lucro básico por ação e o lucro diluído por ação exigidos por este Pronunciamento, a entidade está autorizada a divulgar nas notas explicativas os valores adicionais por ação usando uma medida de desempenho como numerador diferente daquele exigido pelos itens 12 a 18 e 33 a 35. Contudo, esse(s) numerador(es) será(ão) o(s) valor(es) atribuível(s) aos titulares de ações ordinárias da controladora de: {r.INC}
- (a) um total ou subtotal nos itens 69, 86 e 118 do CPC 51; ou
- (b) uma medida de desempenho definida pela administração, conforme definido no item 117 do CPC 51.

73C. Se, ao aplicar o item 73B, uma entidade divulga um valor adicional por ação, a entidade: {r.INC}
- (a) divulgará os valores básicos e diluídos adicionais por ação com igual destaque.
- (b) calculará o valor adicional por ação utilizando o número médio ponderado de ações ordinárias determinado de acordo com este Pronunciamento.
- (c) divulgará o valor adicional por ação nas notas explicativas. Essas informações não podem ser apresentadas nas demonstrações contábeis primárias.
- (d) divulgará as informações exigidas pelos itens 121 a 125 do CPC 51 para os numeradores que são medidas de desempenho definidas pela administração.

## Data de vigência

74F. A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou os itens 4A, 13, 67A, 68, 68A, acrescentou os itens 73B e 73C e excluiu os itens 73 e 73A. A entidade deve aplicar essas alterações quando aplicar o CPC 51. {r.INC}
''')
# Sumário
l = [x for x in n._abrir(A).split('\n') if x.startswith('| DIVULGAÇÃO ')]
assert len(l) == 1
n.trocar(A, l[0] + '\n', l[0].replace('70 - 73A  ', '70 - 73C  ') + '\n| ' + 'DATA DE VIGÊNCIA'.ljust(len(l[0].split('|')[1]) - 2) + ' |' + ' 74F'.ljust(len(l[0].split('|')[2])) + '|\n')
n.gravar('--gravar' in sys.argv)
