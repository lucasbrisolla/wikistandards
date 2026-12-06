import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_33.md'
n.alterar(A, '25. Embora este Pronunciamento', '25. Embora este Pronunciamento não exija divulgações específicas acerca de benefícios de curto prazo a empregados, outros pronunciamentos podem exigi-las. Por exemplo, o Pronunciamento Técnico CPC 05 - Divulgação sobre Partes Relacionadas exige divulgação acerca de benefícios concedidos aos administradores da entidade. O Pronunciamento Técnico CPC 51 – Apresentação e Divulgação nas Demonstrações Contábeis exige a divulgação de despesas com benefícios a empregados.')
v = n.linha(A, '134. O item 120')
old = 'no Pronunciamento CPC 26 -Apresentações das Demonstrações Contábeis.'
assert old in v
n.alterar(A, '134. O item 120', v.replace(old, 'no CPC 51.', 1))
n.alterar(A, '158. Embora este Pronunciamento', '158. Embora este Pronunciamento não exija divulgações específicas sobre outros benefícios de longo prazo aos empregados, outros Pronunciamentos do Comitê de Pronunciamentos Contábeis podem requerer tais divulgações. Por exemplo, o Pronunciamento CPC 05 – Divulgação sobre Partes Relacionadas requer divulgações sobre benefícios a empregados para os administradores da entidade. O CPC 51 requer a divulgação das despesas de benefícios aos empregados.')
n.alterar(A, '171. Embora este Pronunciamento', '171. Embora este Pronunciamento não exija divulgações específicas sobre benefícios rescisórios, outros Pronunciamentos emitidos pelo CPC podem exigir tais divulgações. Por exemplo, o Pronunciamento CPC 05 – Divulgação sobre Partes Relacionadas exige divulgações sobre os benefícios rescisórios de administradores da entidade. O CPC 51 exige a divulgação das despesas de benefícios aos empregados.')
# nota de rodapé no item 173
v = n.linha(A, '173. A entidade deve aplicar')
old = 'Retificação de Erro, exceto'
assert old in v
n.trocar(A, v + '\n', v.replace(old, 'Retificação de Erro<sup>*</sup>, exceto', 1) + '\n')
b = n.linha(A, '- (b) em demonstrações contábeis referentes a exercícios sociais iniciados antes de 1º de janeiro de 2014')
n.trocar(A, b + '\n', b + f'\n\n<sup>*</sup> Quando emitiu a Revisão de Pronunciamentos Técnicos nº 28 em {r.data}, o CPC alterou o título do CPC 23 para Base de Preparação das Demonstrações Contábeis. {r.INC}\n')
h = n.linha(A, '178 A Revisão')
n.trocar(A, h + '\n', h + f'\n\n180. A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou os itens 25, 134, 158 e 171. A entidade aplicará essas alterações quando aplicar o CPC 51. {r.INC}\n')
n.gravar('--gravar' in sys.argv)
