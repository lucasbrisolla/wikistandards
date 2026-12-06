import sys, re
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas, sp
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_23.md'
def N(ini, fim, **kw):
    return re.sub(r'(\.\.\.)+$', '', r.novo(ini, fim, depois='PRONUNCIAMENTO TÉCNICO CPC 23', **kw)).strip()


def bloco(rotulo, texto, nota):
    """'6C Em praticamente… (a) x; (b) y.' → item com a nota no fim da introdução e as alíneas em lista, logo abaixo."""
    texto = r.item(rotulo, texto)
    partes, resto = [], texto
    for l in 'abcde':
        m = re.search(r' \(%s\) ' % l, resto)
        if not m:
            break
        partes.append(resto[:m.start()])
        resto = resto[m.start() + 1:]
    partes.append(resto)
    intro, alineas = partes[0], partes[1:]
    return '\n'.join([f'{intro} {nota}'] + [f'- {a}' for a in alineas])


def sem_titulo(t, *titulos):
    for x in titulos:
        assert t.endswith(' ' + x), (t[-60:], x)
        t = t[:-len(x) - 1]
    return t


# ---- título
n.trocar(A, '<h1 class="standard-title">CPC 23 · Políticas Contábeis, Mudança de Estimativa e Retificação de Erro</h1>',
         '<h1 class="standard-title">CPC 23 · Base de Preparação das Demonstrações Contábeis</h1>')
n.trocar(A, '</div>\n\n| Sumário', '</div>\n\n(Título alterado pela Revisão de Pronunciamentos Técnicos nº 28; antes: "Políticas Contábeis, Mudança de Estimativa e Retificação de Erro".)\n\n| Sumário')

# ---- 1 e 2
t1 = '1 ' + N('O objetivo deste Pronunciamento', '[Excluído]')
v1 = n.linha(A, '1. O objetivo deste Pronunciamento')
t1 = bloco('1', t1, r.ALT)
n.trocar(A, v1 + '\n', f'<del>{sp(v1)}</del>\n\n{t1}\n')
v2 = n.linha(A, '2. Os requisitos de divulgação')
n.trocar(A, v2 + '\n', f'<del>{sp(v2)}</del> {r.ELI}\n')

# ---- 3 e 3A
n.alterar(A, '3. Este Pronunciamento deve ser aplicado', r.item('3', N('3 Este Pronunciamento', '3A O CPC 21')))
n.depois(A, '3. Este Pronunciamento deve ser aplicado na determinação', r.item('3A', N('3A O CPC 21', 'Definições')) + ' ' + r.INC)

# ---- 5: definição de Material (a nota antiga da Revisão 14 fica fora do <del>)
vm = n.linha(A, 'Material é definido no item 7 do CPC 26')
n.trocar(A, vm + '\n', '<del>Material é definido no item 7 do CPC 26 e é utilizado neste Pronunciamento com o mesmo significado.</del> (Definição alterada pela Revisão CPC 14)\n\n'
         + N('Informação Material é definida', 'Base de preparação') + ' ' + r.ALT + '\n')

# ---- 6A a 6N
txt = N('6A As demonstrações contábeis devem', 'Políticas contábeis')
rot = ['6A', '6B', '6C', '6D', '6E', '6F', '6G', '6H', '6I', '6J', '6K', '6L', '6M', '6N']
pedacos = dict(zip(rot, r.cortar(txt, rot)))
pedacos['6J'] = sem_titulo(pedacos['6J'], 'Continuidade')
pedacos['6L'] = sem_titulo(pedacos['6L'], 'Regime de competência')
partes = []
for x in rot:
    if x == '6K':
        partes.append('### Continuidade')
    if x == '6M':
        partes.append('### Regime de competência')
    partes.append(bloco(x, pedacos[x], r.INC))
corpo = '\n\n'.join(partes)
corpo = '## Base de preparação – assuntos gerais\n\n### Apresentação apropriada e conformidade com os Pronunciamentos, Interpretações e Orientações do CPC\n\n' + corpo
n.depois(A, '<del>6. Avaliar se a omissão', corpo)

# ---- 11(b)
n.alterar(A, '- (b) as definições, os critérios de reconhecimento', trocas=[('contidos no CPC 00 - Estrutura Conceitual para Relatório Financeiro.', 'contidos na Estrutura Conceitual.')])

# ---- 27A a 27I (depois do título "Divulgação", antes do item 28)
txt = N('27A A entidade deve divulgar', 'Divulgação de mudanças na política contábil')
rot = ['27A', '27B', '27C', '27D', '27E', '27F', '27G', '27H']
i27i = txt.index('27I (a)')
lista27h = txt[i27i + len('27I '):txt.index('Algumas divulgações feitas')]
p27i = txt[txt.index('Algumas divulgações feitas'):]
ped = dict(zip(rot, r.cortar(txt[:i27i].strip(), rot)))
ped['27H'] = ped['27H'] + ' ' + lista27h.strip()
corpo = ['#### Divulgação de seleção e aplicação de política contábil'] + [bloco(x, ped[x], r.INC) for x in rot] + [r.item('27I', '27I ' + p27i) + ' ' + r.INC, '#### Divulgação de mudanças na política contábil']
n.depois(A, '### Divulgação', '\n\n'.join(corpo))

# ---- 31A a 31I (depois do item 31)
txt = N('31A A entidade deve divulgar, nas notas', 'Data de vigência e transição')
rot = ['31A', '31B', '31C', '31D', '31E', '31F', '31G', '31H', '31I']
ped = dict(zip(rot, r.cortar(txt, rot)))
corpo = ['#### Divulgação de fontes de incerteza na estimativa'] + [bloco(x, ped[x], r.INC) for x in rot]
n.depois(A, '- (e) da avaliação do impacto que se espera', '\n\n'.join(corpo))

# ---- 54J e título da seção de vigência
v54 = n.linha(A, '54I. A Revisão de Pronunciamentos Técnicos n.º 20')
n.trocar(A, v54, '## Data de vigência e transição\n\n' + v54 + '\n\n' + r.item('54J', N('54J A Revisão de Pronunciamentos Técnicos nº 28', ' 18. Altera os itens 13')) + ' ' + r.INC + '\n')

# ---- Sumário
L = lambda a, b: f'| {a:<65} | {b:<7} |'
def row(vel, nov):
    n.trocar(A, vel, nov)
row('| POLÍTICAS CONTÁBEIS                                               | 7 - 31  |', '| POLÍTICAS CONTÁBEIS                                               | 7 - 31I |')
row('| DEFINIÇÕES                                                        | 5 - 6   |\n',
    '| DEFINIÇÕES                                                        | 5 - 6   |\n' + '\n'.join([
        L('BASE DE PREPARAÇÃO – ASSUNTOS GERAIS', '6A - 6N'),
        L('Apresentação apropriada e conformidade com os Pronunciamentos, Interpretações e Orientações do CPC', '6A - 6J'),
        L('Continuidade', '6K - 6L'), L('Regime de competência', '6M - 6N')]) + '\n')
row('| Divulgação                                                        | 28 - 31 |\n',
    '\n'.join([L('Divulgação', '27A - 31I'), L('Divulgação de seleção e aplicação de política contábil', '27A - 27I'),
               L('Divulgação de mudanças na política contábil', '28 - 31'), L('Divulgação de fontes de incerteza na estimativa', '31A - 31I')]) + '\n')
row('| IMPRATICABILIDADE DA APLICAÇÃO E DA REAPRESENTAÇÃO RETROSPECTIVAS | 50 - 53 |\n',
    '| IMPRATICABILIDADE DA APLICAÇÃO E DA REAPRESENTAÇÃO RETROSPECTIVAS | 50 - 53 |\n' + L('DATA DE VIGÊNCIA E TRANSIÇÃO', '54I - 54J') + '\n')
n.gravar('--gravar' in sys.argv)
