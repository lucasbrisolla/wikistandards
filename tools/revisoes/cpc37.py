import sys, re
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_37.md'
NIFRS = 'Normas de Contabilidade IFRS'
def alt(prefixo, trocas=None, novo=None, item=False):
    """Item/alínea alterado preservando o recuo; `trocas`: [(velho, novo)] aplicadas no texto do wiki."""
    v = n.linha(A, prefixo)
    ind = v[:len(v) - len(v.lstrip())]
    c = sp(v)
    marcador = ''
    if c.startswith('- '): marcador, c = '- ', c[2:]
    m = re.search(r'\s*(\((?:Alterad|Incluíd|Eliminad)[^)]*\)(?:\s*\((?:Alterad|Incluíd|Eliminad)[^)]*\))*)$', c)
    antiga = ''
    if m: antiga, c = ' ' + m.group(1), c[:m.start()]
    t = novo if novo is not None else c
    for a, b in (trocas or []):
        assert t.count(a) == 1, (prefixo, a, t.count(a))
        t = t.replace(a, b)
    sep = '\n' if marcador else '\n\n'
    n.trocar(A, v + '\n', f'{ind}{marcador}<del>{c}</del>{antiga}{sep}{ind}{marcador}{t} {r.ALT}\n')

alt('IN9.', [('CPC 26 - Apresentação das Demonstrações Contábeis. Eles', 'CPC 23 – Base de Preparação das Demonstrações Contábeis. Eles'),
             ('e IAS 1 - Presentation of Financial Statements ,', 'e IAS 8 – Basis of Preparation of Financial Statements,'),
             ('no item 19 do Pronunciamento Técnico CPC 26.', 'no item 6E do CPC 23.')])
alt('- (b) proporcionem um ponto de partida', [('com as IFRSs; e', f'com as {NIFRS}; e')])
alt('3. As primeiras demonstrações', [('com tais IFRSs.', f'com tais {NIFRS}.')])
alt('  - (ii) em conformidade com as IFRSs em todos os aspectos', [('de acordo com as IFRSs;', f'de acordo com as {NIFRS};')])
alt('  - (iii) contenham uma declaração explícita', [('de conformidade com algumas, porém não com todas as IFRSs;', f'de cumprimento de algumas, porém não com todas as {NIFRS};')])
v = n.linha(A, '- (c) tiver elaborado um conjunto de demonstrações contábeis de acordo com as IFRSs para fins')
c = sp(v)[2:]
k = c.index('de acordo com a IAS 1')
alt('- (c) tiver elaborado um conjunto de demonstrações contábeis de acordo com as IFRSs para fins', novo=c[:k] + 'de acordo com a IFRS 18 (Pronunciamento Técnico CPC 51 – Apresentação e Divulgação nas Demonstrações Contábeis);')
alt('- (a) tenha interrompido a apresentação', [('de conformidade com as IFRSs;', f'de conformidade com as {NIFRS};')])
alt('- (b) tenha apresentado demonstrações contábeis em anos anteriores de acordo com os requerimentos', [('de conformidade com as IFRSs; ou', f'de conformidade com as {NIFRS}; ou')])
alt('- (c) tenha apresentado demonstrações contábeis em anos anteriores nas quais', [('de conformidade com as IFRSs, independentemente', f'de conformidade com as {NIFRS}, independentemente')])
alt('4A. Independente', [('estão em conformidade com as IFRSs, deve', f'estão em conformidade com as {NIFRS}, deve'),
                         ('CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro).', 'CPC 23 – Base de Preparação das Demonstrações Contábeis).')])
alt('- (a) exigências relativas às mudanças nas políticas contábeis conforme IAS 8', [('conforme IAS 8 - Accounting Policies, Changes in Accounting Estimates and Errors (Pronunciamento Técnico CPC 23 - Políticas Contábeis, Mudança de Estimativa e Retificação de Erro); e', 'conforme IAS 8 (Pronunciamento Técnico CPC 23); e')])
alt('22. Algumas entidades', [('exigida pela IAS 1 (Pronunciamento Técnico CPC 26 Apresentação das Demonstrações Contábeis).', 'exigida pela IFRS 18 (CPC 51).')])
v = n.linha(A, '32. Para cumprir com o disposto no item 23')
old = 'a entidade deve atender, adicionalmente ao exigido pela IAS 34 (Pronunciamento Técnico CPC 21), as seguintes exigências:'
assert old in sp(v)
alt('32. Para cumprir com o disposto no item 23', [(old, 'a entidade deve atender aos requisitos da IAS 34 (Pronunciamento Técnico CPC 21), salvo se de outro modo declarado, bem como os seguintes requisitos:')])
a = n.linha(A, '- (a) se a entidade tiver demonstrações contábeis intermediárias para o período intermediário comparável')
n.trocar(A, a + '\n', f'- (za) A entidade deve apresentar cada título que espera utilizar na aplicação da IFRS 18 (CPC 51) e os subtotais exigidos pelos itens de 69 a 74 desta norma, não obstante os requisitos do item 10 da IAS 34 (CPC 21). A entidade deve aplicar os requisitos do item 10 da IAS 34 (CPC 21) para títulos e subtotais nas demonstrações contábeis condensadas depois de ter emitido as suas primeiras demonstrações contábeis de acordo com a IFRS 18 (CPC 51). {r.INC}\n' + a + '\n')
h = n.linha(A, '39AI A Revisão')
n.trocar(A, h + '\n', h + f'\n\n39AJ A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou os itens IN9, 1, 3, 4, 4A, 5, 22, 32, D30 e E2, alterou o Apêndice A e incluiu a letra (za) ao item 32. A entidade deve aplicar essas alterações quando aplicar o CPC 51. {r.INC}\n')
# glossário
alt('Primeiras demonstrações contábeis em IFRSs são', [('adota as IFRSs por meio', f'adota as {NIFRS} por meio'), ('conformidade com as IFRSs.', f'conformidade com as {NIFRS}.')])
v = n.linha(A, 'Normas Internacionais de Contabilidade (IFRSs) são normas e interpretações')
c = sp(v)
assert c.endswith('(Standing Interpretations Committee ).') or c.endswith('( Standing Interpretations Committee ).') or 'Standing' in c
alt('Normas Internacionais de Contabilidade (IFRSs) são normas e interpretações', [
    ('Normas Internacionais de Contabilidade (IFRSs) são normas e interpretações adotadas', f'{NIFRS} são normas contábeis adotadas'),
    ('( Standing Interpretations Committee ).', '(Standing Interpretations Committee). As Normas de Contabilidade IFRS eram anteriormente conhecidas como Normas Internacionais de Relatório Financeiro, IFRS, IFRSs e Normas IFRS.')])
alt('D30. Quando a data de normalização', [('(conforme requerido pelo item 10 da IAS 1, Pronunciamento Técnico CPC 26 - Apresentação das Demonstrações Contábeis) seja', '(conforme requerido pelo item 10 da IFRS 18 (CPC 51)) seja')])
n.gravar('--gravar' in sys.argv)
