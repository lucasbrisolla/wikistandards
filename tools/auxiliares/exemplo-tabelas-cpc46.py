import re
f=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', '..', 'normas', 'CPCs')+'/'+'CPC_46.md'
L=open(f,encoding='utf8').read().split('\n')
def idx(pred,ini=0): return next(k for k in range(ini,len(L)) if pred(L[k]))
def tr(cells,tag='td',attrs=None):
    attrs=attrs or {}
    return '<tr>'+''.join(f'<{tag}{attrs.get(i,"")}>{c}</{tag}>' for i,c in enumerate(cells))+'</tr>'
# ---------- Exemplo 15
e15=idx(lambda l:l.startswith('## Exemplo 15'))
p=idx(lambda l:l.startswith('EI60.'),e15)
ini=idx(lambda l:l.startswith('| ($ em milhões)'),p)
fim=idx(lambda l:l.startswith('[a] Com base'),ini)
H=['<table>','<thead>',
 '<tr><th>($ em milhões)</th><th></th><th colspan="3">Mensurações do valor justo na data das demonstrações contábeis, utilizando</th><th></th></tr>',
 '<tr><th>Descrição</th><th>31/12/X9</th><th>Preços cotados em mercados ativos para ativos idênticos (Nível 1)</th><th>Outros dados observáveis significativos (Nível 2)</th><th>Dados não observáveis significativos (Nível 3)</th><th>Total de ganhos (perdas)</th></tr>',
 '</thead>','<tbody>']
def sec(t): return f'<tr><td colspan="6"><strong>{t}</strong></td></tr>'
def row(d,*v):
    v=list(v)+['']*(5-len(v)); return tr([d]+v)
R=[sec('Mensurações do valor justo recorrentes'),
 sec('Títulos patrimoniais para negociação [a]'),
 row('Setor imobiliário','93','70','23'),row('Setor de petróleo e gás','45','45'),row('Outros','15','15'),
 row('<strong>Total de títulos patrimoniais para negociação</strong>','153','130','23'),
 sec('Outros títulos patrimoniais [b]'),
 row('Setor de serviços financeiros','150','150'),row('Setor de assistência médica','163','110','','53'),row('Setor de energia','32','','','32'),
 row('Investimentos de fundo de títulos patrimoniais privados [b]','25','','','25'),row('Outros','15','15'),
 row('<strong>Total de outros títulos</strong>','385','275','','110'),
 '<tr><td colspan="6"><em>Continua...</em></td></tr>',
 '<tr><td colspan="6"><em>...continuação</em></td></tr>',
 sec('Títulos de dívida:'),
 row('Títulos lastreados em hipoteca residencial','149','','24','125'),row('Títulos lastreados em hipoteca comercial','50','','','50'),
 row('Obrigações de dívida garantidas','35','','','35'),row('Títulos governamentais livres de risco','85','85'),row('Títulos de dívida corporativa','93','9','84'),
 row('<strong>Total de títulos de dívida</strong>','412','94','108','210'),
 sec('Investimentos de fundo de cobertura:'),
 row('Patrimônio de longo/curto prazo','55','','55'),row('Oportunidades globais','35','','35'),row('Títulos de dívida de elevado rendimento','90','','','90'),
 row('<strong>Total de títulos de dívida</strong>','180','','90','90'),
 sec('Derivativos:'),
 row('Contratos de taxa de juros','57','','57'),row('Contratos de câmbio','43','','43'),row('Contratos de crédito','38','','','38'),
 row('Contratos de futuros de commodity','78','78'),row('Contratos a termo de commodity','20','','20'),
 row('<strong>Total de derivativos</strong>','236','78','120','38'),
 sec('Propriedades para investimento:'),
 row('Comercial - Ásia','31','','','31'),row('Comercial - Europa','27','','','27'),
 row('<strong>Total de propriedades para investimento</strong>','58','','','58'),
 row('<strong>Total de mensurações do valor justo recorrentes</strong>','1.424','577','341','506'),
 sec('Mensurações do valor justo não recorrentes'),
 row('Ativos mantidos para venda [c]','26','','26','','15'),
 row('<strong>Total de mensurações do valor justo não recorrentes</strong>','26','','26','','15')]
T15=H+R+['</tbody>','</table>','']
L[ini:fim]=T15
# ---------- Exemplo 16
e16=idx(lambda l:l.startswith('## Exemplo 16'))
p=idx(lambda l:l.startswith('EI61.'),e16)
e62=idx(lambda l:l.startswith('EI62.'),p)
# notas [a][b][c] e Observação existentes
na=L[idx(lambda l:l.startswith('- [a] Transferido'),p)]; nb=L[idx(lambda l:l.startswith('- [b] A política'),p)]
nc=L[idx(lambda l:l.startswith('[c] Transferido do Nível 3'),p)]
ob=L[idx(lambda l:l.startswith('( Observação'),p)]
H16=['<table>','<thead>',
 '<tr><th rowspan="2">($ em milhões)</th><th colspan="3">Outros títulos patrimoniais</th><th colspan="3">Títulos de dívida</th><th>Investimentos de fundo de cobertura</th><th>Derivativos</th><th colspan="2">Propriedades para investimento</th><th rowspan="2">Total</th></tr>',
 '<tr><th>Setor de assistência médica</th><th>Setor de energia</th><th>Fundo de títulos patrimoniais privados</th><th>Títulos lastreados em hipoteca residencial</th><th>Títulos lastreados em hipoteca comercial</th><th>Obrigações de dívida garantidas</th><th>Títulos de dívida de elevado rendimento</th><th>Contratos de crédito</th><th>Ásia</th><th>Europa</th></tr>',
 '</thead>','<tbody>',
 tr(['Saldo de abertura','49','28','20','105','39','25','145','30','28','26','495']),
 tr(['Transferências para Nível 3','','','','60 [a] [b]','','','','','','','60']),
 tr(['Transferências do Nível 3','','','','(5) [b] [c]','','','','','','','(5)']),
 tr(['<strong>Total de ganhos ou perdas do período</strong>','','','','','','','','','','','']),
 tr(['Incluído no resultado','','','5','(23)','(5)','(7)','7','5','3','1','(14)']),
 tr(['Incluído em outros resultados abrangentes','3','1','','','','','','','','','4']),
 tr(['<strong>Compras, emissões, vendas e liquidações</strong>','','','','','','','','','','','']),
 tr(['Compras','1','3','','','16','17','','18','','','55']),
 tr(['Emissões','','','','','','','','','','','']),
 tr(['Vendas','','','','(12)','','','(62)','','','','(74)']),
 tr(['Liquidações','','','','','','','','(15)','','','(15)']),
 tr(['Saldo de fechamento','53','32','25','125','50','35','90','38','31','27','506']),
 tr(['Mudança em ganhos ou perdas não realizadas do período incluídos no resultado para ativos mantidos no final do período de relatório','','','5','(3)','(5)','(7)','(5)','2','3','1','(9)']),
 '</tbody>','</table>']
bloco=[L[p],'']+H16+['',na[2:],'',nb[2:],'',nc,'',ob]
L[p:e62]=bloco+['']
# ---------- EI62 tabela
e62=idx(lambda l:l.startswith('EI62.'))
t=idx(lambda l:l.startswith('| ($ em milhões)'),e62)
fim=t
while L[fim].startswith('|') or L[fim] in ('','4'): 
    if L[fim]=='' and not L[fim+1].startswith('|') and L[fim+1] not in ('4',''): break
    fim+=1
# volta ao começo: remove stray "4" antes da tabela
s=e62+1
T62=['<table>','<thead>','<tr><th>($ em milhões)</th><th>Receita financeira</th><th>Receita não financeira</th></tr>','</thead>','<tbody>',
 tr(['Total de ganhos ou perdas do período incluídos na demonstração do resultado','(18)','4']),
 tr(['Mudança em ganhos ou perdas não realizados do período incluídos na demonstração do resultado para ativos mantidos na data das demonstrações contábeis','(13)','4']),
 '</tbody>','</table>']
# acha a linha da Observação depois da tabela
ob2=idx(lambda l:l.startswith('( Observação'),t)
L[e62+1:ob2]=['']+T62+['']
open(f,'w',encoding='utf8').write('\n'.join(L))
print('ok')
