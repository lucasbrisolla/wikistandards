import sys, re
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_21.md'
NOTA = re.compile(r'\s*(\((?:Alterad|Incluíd|Eliminad)[^)]*\)(?:\s*\((?:Alterad|Incluíd|Eliminad)[^)]*\))*)$')
def alt(prefixo, novo=None, trocas=(), nota=None):
    v = n.linha(A, prefixo)
    ind = v[:len(v) - len(v.lstrip())]
    c = sp(v); marcador = ''
    if c.startswith('- '): marcador, c = '- ', c[2:]
    m = NOTA.search(c); antiga = ''
    if m: antiga, c = ' ' + m.group(1), c[:m.start()]
    t = novo if novo is not None else c
    for a, b in trocas:
        assert t.count(a) == 1, (prefixo, a, t.count(a)); t = t.replace(a, b)
    sep = '\n' if marcador else '\n\n'
    n.trocar(A, v + '\n', f'{ind}{marcador}<del>{c}</del>{antiga}{sep}{ind}{marcador}{t} {nota or (r.ALTA if marcador else r.ALT)}\n')
T51 = 'CPC 51 – Apresentação e Divulgação nas Demonstrações Contábeis'
# 4: definição
alt('Demonstração contábil intermediária significa', trocas=[('CPC 26 - Apresentação das Demonstrações Contábeis) ou', f'{T51}) ou')], nota=r.ALT)
# 5
alt('5. O Pronunciamento Técnico CPC 26', trocas=[('O Pronunciamento Técnico CPC 26 - Apresentação das Demonstrações Contábeis define', 'O CPC 51 define')])
a = n.linha(A, '- (a) balanço patrimonial ao final do período;')
b = [x for x in n._abrir(A).split('\n') if x.startswith('- (b) demonstrações do resultado:')][0]
n.trocar(A, a + '\n- (b) demonstrações do resultado:\n  - (i) do período;\n  - (ii) abrangente do período;\n',
 f'- <del>(a) balanço patrimonial ao final do período;</del>\n- (a) demonstração (ou demonstrações) de desempenho financeiro do período; {r.ALTA}\n- <del>(b) demonstrações do resultado:</del>\n  - <del>(i) do período;</del>\n  - <del>(ii) abrangente do período;</del>\n- (b) balanço patrimonial ao final do período; {r.ALTA}\n')
alt('- (e) notas explicativas, informação de política contábil material', novo='(e) notas explicativas referentes ao período de reporte;')
alt('- (ea) informações comparativas com o período anterior', novo='(ea) informações comparativas relativas ao período anterior, conforme especificado nos itens 31 e 32 do CPC 51;')
alt('- (f) o balanço patrimonial do início do período mais antigo', novo='(f) balanço patrimonial no início do período anterior, se exigido pelo item 37 do CPC 51; e')
v = n.linha(A, '- (g) demonstração do valor adicionado do período')
assert 'CPC 09, se exigido' in v
alt('- (g) demonstração do valor adicionado do período', trocas=[('CPC 09, se exigido', 'CPC 09 – Demonstração do Valor Adicionado, se exigido')])
g = n.linha(A, '- (g) demonstração do valor adicionado do período')
n.trocar(A, g + '\n', g + f'\n\nA entidade pode usar títulos para as demonstrações diferentes daqueles usados neste Pronunciamento. Por exemplo, uma entidade pode utilizar o título “demonstração da posição financeira” em vez de “balanço patrimonial”. {r.INC}\n\n')
# 7
alt('7. Este Pronunciamento não proíbe', trocas=[('(como descrito no Pronunciamento Técnico CPC 26 - Apresentação das Demonstrações Contábeis)', '(como descrito no CPC 51)')])
# 8
a = n.linha(A, '- (a) balanço patrimonial condensado;')
n.trocar(A, a + '\n- (b1) demonstração condensada do resultado do exercício;\n- (b2) demonstração condensada do resultado abrangente;\n',
 f'- <del>(a) balanço patrimonial condensado;</del>\n- (a) demonstração condensada (ou demonstrações condensadas) de desempenho financeiro; {r.ALTA}\n- <del>(b1) demonstração condensada do resultado do exercício;</del>\n- <del>(b2) demonstração condensada do resultado abrangente;</del>\n- (b) balanço patrimonial condensado; {r.ALTA}\n')
alt('8A. A demonstração do resultado abrangente', novo='8A. Se a entidade apresentar itens de resultado em uma demonstração do resultado separada de uma demonstração do resultado abrangente, conforme descrito no item 12(b) do CPC 51, ela deve apresentar as informações condensadas intermediárias a partir da demonstração do resultado.')
# 9, 10
alt('9. Caso a entidade divulgue', trocas=[('requisitos do Pronunciamento Técnico CPC 26 - Apresentação das Demonstrações Contábeis, para o conjunto', 'requisitos do CPC 51 para o conjunto')])
alt('10. Se a entidade divulga ou publica', trocas=[('como requeridas por este Pronunciamento. Linhas de itens', 'como requeridas por este Pronunciamento. Ao elaborar demonstrações contábeis condensadas, a entidade deverá aplicar este Pronunciamento e também os requisitos dos itens 41 a 45 do CPC 51 e dos itens 6A a 6N do CPC 23 – Base de Preparação das Demonstrações Contábeis. Linhas de itens')])
# 11A
v = n.linha(A, '11A. (Eliminado).')
n.trocar(A, v + '\n', f'<del>11A. (Eliminado).</del>\n\n11A. Se a entidade apresentar itens de resultado em uma demonstração do resultado separada de uma demonstração do resultado abrangente, conforme descrito no item 12(b) do CPC 51, ela apresentará o lucro básico por ação e o lucro diluído por ação na demonstração do resultado. {r.INC}\n')
alt('12. O Pronunciamento Técnico CPC 26', novo='12. O CPC 51 proporciona orientação para a estrutura das demonstrações contábeis.')
l = n.linha(A, '- (l) a desagregação da receita de contratos com clientes')
n.trocar(A, l + '\n', l + f'\n- (m) as divulgações sobre as medidas de desempenho definidas pela administração exigidas pelos itens 121 a 125 do CPC 51. {r.INCA}\n')
alt('- (b) demonstração do resultado e demonstração do resultado abrangente do período intermediário corrente', novo='(b) demonstração (ou demonstrações) de desempenho financeiro do período intermediário corrente e acumulado no exercício social corrente, comparadas com as dos períodos intermediários do exercício social anterior (corrente e acumulado no ano). Conforme permitido no CPC 51, o relatório intermediário pode apresentar para cada período a demonstração (ou demonstrações) de desempenho financeiro;')
alt('24. O Pronunciamento Técnico CPC 26', novo='24. O CPC 51 define informações materiais e exige divulgação separada de itens materiais, inclusive (por exemplo) operações descontinuadas, e o Pronunciamento Técnico CPC 23 – Base de Apresentação das Demonstrações Contábeis requer divulgações separadas de itens materiais, erros e alterações de políticas contábeis. Os dois Pronunciamentos não contêm orientações quantitativas com relação à materialidade.')
v = n.linha(A, '- (a) por reapresentação das demonstrações contábeis de períodos intermediários anteriores')

alt('- (a) por reapresentação das demonstrações contábeis de períodos intermediários anteriores', trocas=[('Pronunciamento Técnico CPC 23 Políticas Contábeis, Mudança de Estimativa e Retificação de Erro; ou', 'Pronunciamento Técnico CPC 23; ou')])
s = n.linha(A, '60. A Revisão de Pronunciamentos Técnicos n.º 20')
n.trocar(A, s + '\n', s + f'\n\n61. A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em {r.data}, alterou os itens 4, 5, 7, 8, 8A, 9, 10, 11A, 12, 20, 24 e 43 e acrescentou o item 16A(m). A entidade aplicará essas alterações quando aplicar o CPC 51. Nas demonstrações contábeis intermediárias no primeiro ano de aplicação do CPC 51, uma entidade aplicará os itens C4 a C6 do Apêndice C do CPC 51. {r.INC}\n')
n.gravar('--gravar' in sys.argv)
