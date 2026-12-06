import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_50.md'
n.alterar(A, '- (a)  ela  deve  reclassificar', 'ela deve reclassificar no resultado como ajuste de reclassificação (ver CPC 51 – Apresentação e Divulgação nas Demonstrações Contábeis) quaisquer valores remanescentes do grupo (ou contrato) que foram anteriormente reconhecidos no resultado abrangente porque a entidade escolheu a política contábil prevista no item 88(b);', lista=True)
n.alterar(A, '- (b)  ela não deve reclassificar no resultado', 'ela não deve reclassificar no resultado como ajuste de reclassificação (ver CPC 51) quaisquer valores remanescentes do grupo (ou contrato) que foram anteriormente reconhecidos no resultado abrangente porque a entidade escolheu a política contábil prevista no item 89(b).', lista=True)
n.alterar(A, '96. Os itens 29 a 31 do CPC 26', '96. Os itens 41 a 43 do CPC 51 definem os requisitos referentes à agregação e desagregação de informações. São exemplos de características que podem ser apropriadas como uma base para desagregar informações divulgadas sobre contratos de seguro:')
n.alterar(A, '- (c)  componentes de investimento excluídos', 'componentes de investimento excluídos das receitas de seguro e das despesas de seguro (combinados com reembolsos de prêmios, a menos que os reembolsos de prêmios sejam divulgados como parte dos fluxos de caixa no período descrito no item 105(a)(i)).', lista=True)
v = n.linha(A, 'B129.')
c = sp(v)
old = 'CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro,'
assert old in c
n.alterar(A, 'B129.', c.replace(old, 'CPC 23 – Base de Preparação das Demonstrações Contábeis,', 1))
b = n.linha(A, '- (b)  a data de transição é o início do período de relatório anual imediatamente precedente')
n.trocar(A, b + '\n', b + f'\n\nC2B. A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou os itens 91, 96, 103 e B129. A entidade aplicará essas alterações quando aplicar o CPC 51. {r.INC}\n')
a = n.linha(A, '- (a) a entidade não está obrigada a apresentar as informações quantitativas requeridas pelo item 28(f) do CPC 23; e')
n.trocar(A, a + '\n', a.replace('do CPC 23; e', 'do CPC 23<sup>*</sup>; e', 1) + '\n')
b = n.linha(A, '- (b)  a  entidade  não  deve  aplicar  a  opção')
n.trocar(A, b + '\n', b + f'\n\n<sup>*</sup> Quando emitiu a Revisão de Pronunciamentos Técnicos nº 28 em {r.data}, o CPC alterou o título do CPC 23 para Base de Preparação das Demonstrações Contábeis. {r.INC}\n')
n.gravar('--gravar' in sys.argv)
