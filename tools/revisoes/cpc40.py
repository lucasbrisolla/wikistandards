import sys, re
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_40.md'
T51 = 'CPC 51 – Apresentação e Divulgação nas Demonstrações Contábeis'
def alt(prefixo, trocas):
    v = n.linha(A, prefixo)
    ind = v[:len(v) - len(v.lstrip())]
    c = sp(v); marcador = ''
    if c.startswith('- '): marcador, c = '- ', c[2:]
    m = re.search(r'\s*(\((?:Alterad|Incluíd|Eliminad)[^)]*\)(?:\s*\((?:Alterad|Incluíd|Eliminad)[^)]*\))*)$', c)
    antiga = ''
    if m: antiga, c = ' ' + m.group(1), c[:m.start()]
    t = c
    for a, b in trocas:
        assert t.count(a) == 1, (prefixo, a, t.count(a)); t = t.replace(a, b)
    sep = '\n' if marcador else '\n\n'
    n.trocar(A, v + '\n', f'{ind}{marcador}<del>{c}</del>{antiga}{sep}{ind}{marcador}{t} {r.ALT}\n')
alt('- (f) instrumentos que são necessariamente', [('CPC 39 - Instrumentos Financeiros: Apresentação.', 'CPC 39. Contudo, as divulgações requeridas pelos itens 19A e 19B são requeridas para esses instrumentos.')])
alt('8. O valor contábil de cada categoria', [('deve ser divulgado no balanço patrimonial ou nas notas explicativas:', 'deve ser apresentado no balanço patrimonial ou divulgado nas notas explicativas:')])
alt('20. A entidade deve divulgar os seguintes itens', [('A entidade deve divulgar os seguintes itens de receita, despesa, ganho e perda, quer na demonstração do resultado abrangente, na demonstração do resultado ou nas notas explicativas:', f'A entidade deve apresentar, observados os requisitos de apresentação do {T51}, os seguintes itens de receita, despesa, ganho e perda, quer na demonstração do resultado abrangente ou divulgá-las nas notas explicativas:')])
alt('21. De acordo com o item 117', [('De acordo com o item 117 do Pronunciamento Técnico CPC 26 - Apresentação das Demonstrações Contábeis,', 'De acordo com o item 27A do CPC 23 – Base de Preparação das Demonstrações Contábeis,')])
alt('  - (iv) o valor reclassificado da reserva de hedge', [('(ver CPC 26)', '(ver CPC 51)')])
alt('  - (v) a rubrica na demonstração do resultado abrangente que inclui o ajuste de reclassificação', [('(ver CPC 26); e', '(ver CPC 51); e')])
alt('24E. A entidade deve fornecer', [('com o CPC 26, que,', 'com o CPC 51, que,')])
alt('24F. A entidade deve divulgar', [('A entidade deve divulgar as informações', 'A entidade deve fornecer as informações'), ('pode ser fornecida nas notas', 'pode ser divulgada nas notas')])
alt('- (c) ao descontinuar a mensuração do instrumento financeiro', [('de acordo com o CPC 26, a entidade', 'de acordo com o CPC 51, a entidade')])
alt('O item 122 do CPC 26', [('O item 122 do CPC 26 - Apresentação das Demonstrações Contábeis também', 'O item 27G do CPC 23 – Base de Preparação das Demonstrações Contábeis também')])
alt('B7. O item 34(a)', [('O Pronunciamento Técnico CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro discute', 'O CPC 23 discute')])
alt('B46. Os valores que devem ser divulgados', [('se a entidade determina que a agregação ou desagregação de valores de rubricas de demonstrações contábeis individuais fornece informações mais relevantes, ela deve conciliar os valores agregados ou desagregados divulgados no item 13C(c) para os valores',
   'se a entidade que aplica os requisitos do CPC 51 agrega ou desagrega os valores apresentados em rubricas de demonstrações contábeis individuais quando a entidade fornece os valores requeridos pelo item 13C(c), ela deve conciliar esses valores agregados ou desagregados para os valores')])
# 19A e 19B com subtítulo
H = 'Instrumentos financeiros classificados como patrimônio líquido de acordo com os itens 16A e 16B ou itens 16C e 16D do CPC 39'
bloco = f'''#### {H}

19A. Para instrumentos financeiros com opção de venda classificados como instrumentos patrimoniais de acordo com os itens 16A e 16B do CPC 39, uma entidade divulgará (na medida em que não tenha divulgado em outro lugar): {r.INC}
- (a) dados quantitativos resumidos sobre o valor classificado como patrimônio líquido;
- (b) seus objetivos, políticas e processos para gerenciar a sua obrigação de recomprar ou resgatar os instrumentos, quando for obrigada a fazê-lo pelos titulares desses instrumentos, incluindo quaisquer alterações em relação ao período anterior;
- (c) a saída de caixa esperada por ocasião do resgate ou recompra dessa classe de instrumentos financeiros; e
- (d) informações sobre como a saída de caixa esperada por ocasião do resgate ou recompra foi determinada.

19B. Se uma entidade tiver reclassificado quaisquer dos seguintes instrumentos financeiros entre passivos financeiros e patrimônio líquido, ela divulgará o valor reclassificado para/de cada categoria (passivos financeiros ou patrimônio líquido) e a época e o motivo dessa reclassificação: {r.INC}
- (a) um instrumento financeiro com opção de venda classificado como um instrumento patrimonial aplicando os itens 16A e 16B do CPC 39, ou
- (b) um instrumento que impõe à entidade uma obrigação de entregar a uma outra parte uma parcela pro rata dos ativos líquidos da entidade apenas por ocasião da liquidação da entidade e que é classificado como um instrumento patrimonial aplicando os itens 16C e 16D do CPC 39.

'''
n.trocar(A, '### Demonstrações do resultado e do resultado abrangente\n', bloco + '### Demonstrações do resultado e do resultado abrangente\n')
l = [x for x in n._abrir(A).split('\n') if x.startswith('| Descumprimento de compromisso contratual')]
assert len(l) == 1
cel = l[0].split('|')
linha = '| ' + H.ljust(len(cel[1]) - 2) + ' |' + ' 19A - 19B'.ljust(len(cel[2])) + '|' + '|'.join(cel[3:]) if len(cel) > 3 else None
n.trocar(A, l[0] + '\n', l[0] + '\n| ' + H.ljust(len(cel[1]) - 2) + ' |' + ' 19A - 19B'.ljust(len(cel[2])) + '|\n')
# 44II: nota de rodapé; 44KK
v = n.linha(A, '44II. A Revisão')
old = 'a partir de 1º de janeiro de 2023.' if False else 'ou após 1º de janeiro de 2023.'
assert old in v
n.trocar(A, v + '\n', v.replace(old, old + '<sup>*</sup>', 1) + f'\n\n<sup>*</sup> Quando emitiu a Revisão de Pronunciamentos Técnicos nº 28, o CPC transferiu os requisitos de divulgar informação de política contábil material do CPC 26 para o CPC 23. {r.INC}\n')
v = n.linha(A, '44KK. Não utilizado.')
n.trocar(A, v + '\n', f'44KK. A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou os itens 3, 8, 20, 21, 24C, 24E, 24F, 24G, B5, B7 e B46, e acrescentou os itens 19A e 19B e um subtítulo correspondente. A entidade aplicará essas alterações quando aplicar o CPC 51. {r.INC}\n')
n.gravar('--gravar' in sys.argv)
