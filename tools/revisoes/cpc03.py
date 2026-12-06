import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_03.md'
D = 'Altera os itens 6, 10, 12, 14, 16, 17, 18, 20, 20A'
SEC = r.novo('Os seguintes termos', '17. Altera', depois=D)
def pega(ini, fim):
    i = SEC.index(ini); j = SEC.index(fim, i + len(ini)); return sp(SEC[i:j])
def alt(prefixo, novo, nota=None, lista=False):
    n.alterar(A, prefixo, novo, nota=nota, lista=lista)
def apos(prefixo, bloco):  # linha(s) novas logo depois de uma linha (alínea), sem linha em branco
    v = n.linha(A, prefixo); n.trocar(A, v + '\n', v + '\n' + bloco + '\n')
INC, ALT, ALTA, ELI = r.INC, r.ALT, r.ALTA, r.ELI
INCA = INC.replace('Incluído', 'Incluída')

# definição de atividades de investimento (item 6)
alt('Atividades de investimento são as referentes', 'Atividades de investimento são as referentes à aquisição e à venda de ativos de longo prazo e de outros investimentos não incluídos nos equivalentes de caixa e o recebimento de juros e dividendos conforme descrito nos itens 34A a 34D.', ALTA)
# 10 e 12
alt('10. A demonstração dos fluxos', '10. A demonstração dos fluxos de caixa deve apresentar os fluxos de caixa do período classificados por atividades operacionais, de investimento e de financiamento. Ao elaborar a demonstração dos fluxos de caixa, uma entidade aplicará este Pronunciamento e também aplicará os requisitos gerais para demonstrações contábeis nos itens de 9 a 43, 113 e 114 do CPC 51 – Apresentação e Divulgação nas Demonstrações Contábeis.')
alt('12. Uma única transação', '12. Uma única transação pode incluir fluxos de caixa classificados em mais de uma atividade.')
# 14: alínea (f) e nova (h)
alt('- (f) pagamentos ou restituição de caixa', '(f) pagamentos ou restituições à vista referentes a impostos sobre a renda, a menos que possam ser especificamente associados a atividades de financiamento e de investimento;', ALTA, lista=True)
apos('- (g) recebimentos e pagamentos de caixa de contratos mantidos', f'- (h) recebimentos de caixa de dividendos e recebimentos e pagamentos de caixa de juros conforme descrito nos itens 34B a 34D. {INCA}')
# 16
alt('16. A divulgação em separado', '16. A apresentação em separado dos fluxos de caixa advindos das atividades de investimento é importante em função de tais fluxos de caixa representarem a extensão em que os dispêndios de recursos são feitos pela entidade com a finalidade de gerar lucros e fluxos de caixa no futuro. Somente desembolsos que resultam em ativo reconhecido nas demonstrações contábeis são passíveis de classificação como atividades de investimento. Exemplos de fluxos de caixa advindos das atividades de investimento são:')
alt('- (c) pagamentos em caixa para aquisição de instrumentos patrimoniais', '(c) pagamentos em caixa para aquisição de instrumentos patrimoniais ou instrumentos de dívida de outras entidades incluindo participações societárias em coligadas e joint ventures (exceto aqueles pagamentos referentes a títulos considerados como equivalentes de caixa ou aqueles mantidos para negociação imediata ou futura);', ALTA, lista=True)
alt('- (d) recebimentos de caixa provenientes da venda de instrumentos', '(d) recebimentos de caixa provenientes da venda de instrumentos patrimoniais ou instrumentos de dívida de outras entidades incluindo participações societárias em coligadas e empreendimentos em conjunto (exceto aqueles recebimentos referentes aos títulos considerados como equivalentes de caixa e aqueles mantidos para negociação imediata ou futura);', ALTA, lista=True)
alt('- (g) pagamentos em caixa por contratos futuros', '(g) pagamentos à vista referentes a contratos de futuros, contratos a termo, contratos de opções e contratos de swap, exceto quando esses contratos sejam mantidos para fins de negociação ou comercialização ou quando os pagamentos sejam classificados como atividades de financiamento;', ALTA, lista=True)
apos('- (h) recebimentos de caixa por contratos futuros', f'- (i) recebimentos de caixa de juros e dividendos conforme descrito nos itens 34A a 34D. {INCA}')
# 17
alt('17. A divulgação separada', '17. A apresentação separada dos fluxos de caixa advindos das atividades de financiamento é importante por ser útil na predição de exigências de fluxos futuros de caixa por parte de fornecedores de capital à entidade. Exemplos de fluxos de caixa advindos das atividades de financiamento são:')
alt('- (d) amortização de empréstimos e financiamentos; e', '(d) amortização de empréstimos e financiamentos;', ALTA, lista=True)
e = n.linha(A, '- (e) pagamentos em caixa pelo arrendatário para redução do passivo relativo a arrendamento. (A expressão')
assert e.endswith('(A expressão “arrendamento mercantil” foi substituída em todo o pronunciamento por “arrendamento” pela Revisão CPC 14)'), e[-80:]
k = e.index(' (A expressão')
n.trocar(A, e + '\n', f'- <del>{sp(e[2:k])}</del>{e[k:]}\n- (e) pagamentos em caixa pelo arrendatário para redução do passivo relativo a arrendamento; {ALTA}\n- (f) pagamentos em caixa de dividendos conforme descrito no item 33A; e {INCA}\n- (g) pagamentos em caixa de juros conforme descrito nos itens 34A a 34D. {INCA}\n')
# 18(b) (com a errata: "o lucro ou o prejuízo operacional")
alt('- (b) o método indireto, segundo o qual', '(b) o método indireto, pelo qual o lucro ou o prejuízo operacional é ajustado para:\n'
    '  - (i) efeitos de transações que não envolvem caixa;\n'
    '  - (ii) efeitos de quaisquer diferimentos ou apropriações por competência sobre recebimentos de caixa ou pagamentos em caixa operacionais passados ou futuros;\n'
    '  - (iii) receitas ou despesas classificadas na categoria operacional na demonstração do resultado para as quais os fluxos de caixa associados são classificados como fluxos de caixa de atividades de investimento ou de financiamento; e\n'
    '  - (iv) fluxos de caixa de atividades operacionais para os quais as receitas ou despesas associadas não são classificadas na categoria operacional da demonstração do resultado.', ALTA, lista=True)
# 20 (com a errata: "o lucro ou prejuízo operacional")
alt('20. De acordo com o método indireto', '20. De acordo com o método indireto, o fluxo de caixa líquido advindo das atividades operacionais é determinado ajustando o lucro ou prejuízo operacional quanto aos efeitos de:')
alt('- (b) itens que não afetam o caixa, tais como', '(b) itens que não afetam o caixa, como depreciação, provisões e, ganhos e perdas cambiais não realizados classificados na categoria operacional; e', ALTA, lista=True)
alt('- (c) todos os outros itens tratados como fluxos de caixa', '(c) receitas ou despesas classificadas na categoria operacional na demonstração do resultado tratadas como fluxos de caixa advindas das atividades de investimento e de financiamento; e', ALTA, lista=True)
apos('- (c) receitas ou despesas classificadas na categoria operacional', f'- (d) fluxos de caixa operacionais, tais como tributos sobre o lucro (de acordo com o item 35), para os quais as receitas ou despesas correspondentes não são classificadas na categoria operacional na demonstração do resultado. {INCA}')
alt('Alternativamente, o fluxo de caixa líquido advindo das atividades operacionais pode ser apresentado pelo método indireto', 'Alternativamente, o fluxo de caixa líquido advindo das atividades operacionais pode ser apresentado pelo método indireto, mostrando-se as receitas e despesas classificadas na demonstração do resultado, as variações ocorridas no período nos estoques e nas contas operacionais a receber e a pagar e quaisquer outros fluxos de caixa operacionais para os quais as correspondentes receitas ou despesas não são classificadas na categoria operacional.')
# 20A
t20a = pega('20A A conciliação', '...')
alt('20A. A conciliação', r.item('20A', t20a))
# 31 a 35
alt('31. Os fluxos de caixa referentes a juros', '31. Os fluxos de caixa referentes a juros, dividendos e juros sobre o capital próprio recebidos e pagos devem ser apresentados separadamente. Cada um deles deve ser classificado de maneira consistente, de período a período, aplicando os itens 32, 33A e 34A a 34D.')
alt('32. O montante total dos juros', '32. ' + n.linha(A, '32. O montante total dos juros')[4:].replace('é divulgado na demonstração', 'é incluído na demonstração'))
for pref in ('33. Os juros pagos e recebidos', '34. Os dividendos e os juros'):
    v = n.linha(A, pref); n.trocar(A, v + '\n', f'<del>{sp(v)}</del> {ELI}\n')
v33 = n.linha(A, '<del>33. Os juros pagos')
n.trocar(A, v33 + '\n', v33 + f'\n\n33A. A entidade deve classificar os dividendos pagos como fluxos de caixa das atividades de financiamento. {INC}\n')
v34a = n.linha(A, '34A. Este Pronunciamento encoraja')
c = sp(v34a)
n.trocar(A, v34a + '\n', f'<del>{c}</del>\n\n34A. A entidade, que não as entidades descritas no item 34B, deve classificar:\n- (a) juros pagos (conforme descrito no item 32) como fluxos de caixa das atividades de financiamento.\n- (b) juros e dividendos recebidos como fluxos de caixa das atividades de investimento. {ALT}\n\n' + '34B. ' + pega('A entidade que investe', '34C Ao aplicar') + f' {INC}\n\n' + r.item('34C', pega('34C Ao aplicar', '34D Ao aplicar')) + f' {INC}\n\n' + r.item('34D', pega('34D Ao aplicar', 'Impostos sobre a renda')) + f' {INC}\n')
alt('35. Os fluxos de caixa referentes ao imposto de renda', '35. ' + n.linha(A, '35. Os fluxos de caixa referentes ao imposto')[4:].replace('Os fluxos de caixa referentes ao imposto de renda (IR) e contribuição social sobre o lucro líquido (CSLL) devem ser divulgados', 'Fluxos de caixa referentes a tributos sobre o lucro devem ser apresentados'))
# 46 e 47
alt('46. Em função da variedade', '46. Em função da variedade de práticas de gestão de caixa e de produtos bancários ao redor do mundo, e com vistas a atentar para o Pronunciamento Técnico CPC 23 – Base de Preparação das Demonstrações Contábeis, a entidade deve divulgar a política que adota na determinação da composição do caixa e equivalentes de caixa.')
alt('47. O efeito de qualquer mudança', '47. O efeito de qualquer mudança na política para determinar os componentes de caixa e equivalentes de caixa, como, por exemplo, a mudança na classificação dos instrumentos financeiros previamente considerados como parte da carteira de investimentos da entidade, deve ser apresentado de acordo com o Pronunciamento Técnico CPC 23.')
# 64: o item 64 da Revisão 28 ocupa o lugar do "Não utilizado" que a Revisão 29 reservou
ph = n.linha(A, '64. Não utilizado.')
n.trocar(A, ph + '\n', r.item('64', sp(SEC[SEC.index('64 A Revisão'):]).rstrip(' .…') + '.') + f' {INC}\n')
import re
n.textos[A] = re.sub(r'([^\n])\n(<del>)', r'\1\n\n\2', n.textos[A])
n.gravar('--gravar' in sys.argv)
