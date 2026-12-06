import sys; sys.path.insert(0,'/tmp/claude-1000/-home-lucas-Dropbox-Obsidian-Vault/c113b8f2-059d-4877-95b1-4f5547f7bbd5/scratchpad')
from tb import *
L=load('CPC_32')
def idx(pred,ini=0): return next(k for k in range(ini,len(L)) if pred(L[k]))
S=lambda t:('SEC',t)
# --- tabela A: despesa tributária corrente
a=idx(lambda l:l=='Despesa tributária corrente')
b=idx(lambda l:l.startswith('## Base fiscal do ativo imobilizado'),a)
TA=html([[('',1,2),('$',1,1),('$',1,1)],[('X5',1,1),('X6',1,1)]],[
 ['Lucro contábil','8.775','8.740'],S('Adições'),['Depreciação para fins contábeis','4.800','8.250'],['Doações para caridade','500','350'],['Multa por poluição ambiental','700','-'],
 ['Custos de desenvolvimento de produto','250','250'],['Benefícios de plano de saúde','2.000','1.000'],['','17.025','18.590'],S('Exclusões'),
 ['Depreciação para fins fiscais','(8.100)','(11.850)'],['Lucro tributável','8.925','6.740'],['Despesa fiscal corrente a 40%','3.570',''],['Despesa fiscal corrente a 35%','','2.359']])
H3=lambda c:[[('',1,1),('$',1,1),('$',1,1),('$',1,1)],[(c,1,1),('Edifício',1,1),('Veículos',1,1),('Total',1,1)]]
TB=html(H3('Custo'),[
 ['Saldo em 31/12/X4','50.000','10.000','60.000'],['Adições X5','6.000','-','6.000'],['Saldo em 31/12/X5','56.000','10.000','66.000'],
 ['Eliminação da depreciação acumulada na reavaliação em 01/01/X6','(22.800)','-','(22.800)'],['Reavaliação em 01/01/X6','31.800','-','31.800'],
 ['Saldo em 01/01/X6','65.000','10.000','75.000'],['Adições X6','-','15.000','15.000'],['','65.000','25.000','90.000'],
 ['<strong>Depreciação acumulada</strong>','5%','20%',''],['Saldo em 31/12/X4','20.000','4.000','24.000'],['Depreciação X5','2.800','2.000','4.800'],['Saldo em 31/12/X5','22.800','6.000','28.800'],
 ['Reavaliação em 01/01/X6','(22.800)','-','(22.800)'],['Saldo em 01/01/X6','-','6.000','6.000'],['Depreciação X6','3.250','5.000','8.250'],['Saldo em 31/12/X6','3.250','11.000','14.250'],
 S('Saldo Contábil'),['31/12/X4','30.000','6.000','36.000'],['31/12/X5','33.200','4.000','37.200'],['31/12/X6','61.750','14.000','75.750']])
L[a+1:b]=['']+TA+['','Valores contábeis do ativo imobilizado','']+TB+['']
b=idx(lambda l:l.startswith('## Base fiscal do ativo imobilizado'))
c=idx(lambda l:l.startswith('## Ativos e passivos fiscais diferidos e despesas em 31/12/X4'),b)
TC=html(H3('Custo'),[
 ['Saldo em 1/12/X4','50.000','10.000','60.000'],['Adições X5','6.000','-','6.000'],['Saldo em 31/12/X5','56.000','10.000','66.000'],['Adições X6','-','15.000','15.000'],['Saldo em 31/12/X6','56.000','25.000','81.000'],
 ['<strong>Depreciação acumulada</strong>','10%','25%',''],['Saldo em 31/12/X4','40.000','5.000','45.000'],['Depreciação X5','5.600','2.500','8.100'],['Saldo em 31/12/X5','45.600','7.500','53.100'],
 ['Depreciação X 6','5.600','6.250','11.850'],['Saldo em 31/12/X6','51.200','13.750','64.950'],
 S('Base Fiscal'),['31/12/X4','10.000','5.000','15.000'],['31/12/X5','10.400','2.500','12.900'],['31/12/X6','4.800','11.250','16.050']])
L[b+1:c]=['']+TC+['']
def hd(): return [[('',1,1),('$',1,1),('$',1,1),('$',1,1)],[('',1,1),('Saldo Contábil',1,1),('Base Fiscal',1,1),('Diferenças temporárias',1,1)]]
T4=html(hd(),[
 ['Contas a receber','500','500','-'],['Estoque','2.000','2.000','-'],['Custos de desenvolvimento de produto','500','-','500'],['Investimentos','33.000','33.000','-'],['Imobilizado','36.000','15.000','21.000'],
 ['TOTAL DO ATIVO','72.000','50.500','21.500'],['Tributo sobre o lucro corrente a pagar','3.000','3.000','-'],['Contas a pagar','500','500','-'],['Multas a pagar','-','-','-'],
 ['Passivo por benefícios de plano de saúde','-','-','-'],['Dívidas a longo prazo','20.000','20.000','-'],['Tributo sobre o lucro diferido','8.600','8.600','-'],['TOTAL DO PASSIVO','32.100','32.100',''],
 ['Capital social','5.000','5.000','-'],['Reserva de reavaliação','-','-','-'],['Lucros acumulados','34.900','13.400','-'],['TOTAL DO PASSIVO E DO PATRIMÔNIO LÍQUIDO','72.000','50.500',''],
 ['DIFERENÇAS TEMPORÁRIAS','','','21.500'],['Passivo fiscal diferido','21.500 a 40%','','8.600'],['Ativo fiscal diferido','-','-','-'],['Passivo fiscal diferido líquido','','','8.600']])
c=idx(lambda l:l.startswith('## Ativos e passivos fiscais diferidos e despesas em 31/12/X4'))
d=idx(lambda l:l.startswith('## Ativos e passivos fiscais diferidos e despesas em 31/12/X5'),c)
L[c+1:d]=['']+T4+['']
T5=html(hd(),[
 ['Contas a receber','500','500','-'],['Estoque','2.000','2.000','-'],['Custos de desenvolvimento de produto','250','-','250'],['Investimentos','33.000','33.000','-'],['Imobilizado','37.200','12.900','24.300'],
 ['TOTAL DO ATIVO','72.950','48.400','24.550'],['Tributo sobre o lucro corrente a pagar','3.570','3.570','-'],['Contas a pagar','500','500','-'],['Multas a pagar','700','700','-'],
 ['Passivo por benefícios de plano de saúde','2.000','-','(2.000)'],['Dívidas a longo prazo','12.475','12.475','-'],['Tributo sobre o lucro diferido','9.020','9.020','-'],['TOTAL DO PASSIVO','28.265','26.265','(2.000)'],
 ['Capital Social','5.000','5.000','-'],['Reserva de reavaliação','-','-','-'],['Lucros acumulados','39.685','17.135','-'],['TOTAL DO PASSIVO E DO PAT. LÍQUIDO','72.950','48.400',''],
 ['DIFERENÇAS TEMPORÁRIAS','','','22.550'],['Passivo fiscal diferido','24.550 a 40%','','9.820'],['Ativo fiscal diferido','(2.000 a 40%)','','(800)'],['Passivo fiscal diferido líquido','','','9.020'],
 ['Menos: Passivo fiscal diferido na abertura','','','(8.600)'],['Despesa (receita) fiscal diferida referente a origem e reversão de diferenças temporárias','','','420']])
d=idx(lambda l:l.startswith('## Ativos e passivos fiscais diferidos e despesas em 31/12/X5'))
e=idx(lambda l:l.startswith('## Ativos, passivos fiscais diferidos e despesas em 31/12/X6'),d)
L[d+1:e]=['']+T5+['']
T6=html(hd(),[
 ['Contas a receber','500','500','-'],['Estoque','2.000','2.000','-'],['Custos de desenvolvimento de produto','-','-','-'],['Investimentos','33.000','33.000','-'],['Imobilizado','75.750','16.050','59.700'],
 ['TOTAL DO ATIVO','111.250','51.550','59.700'],['Tributo sobre o lucro corrente a pagar','2.359','2.359','-'],['Contas a pagar','500','500','-'],['Multas a pagar','700','700','-'],
 ['Passivo por benefícios de plano de saúde','3.000','-','(3.000)'],['Dívidas a longo prazo','12.805','12.805','-'],['Tributo sobre o lucro diferido','19.845','19.845','-'],['TOTAL DO PASSIVO','39.209','36.209','(3.000)'],
 ['Capital Social','5.000','5.000','-'],['Reserva de reavaliação','19.637','-',''],['Lucros acumulados','47.404','19.341','-'],['TOTAL DO PASSIVO E DO PAT. LÍQUIDO','111.250','51.550',''],
 ['DIFERENÇAS TEMPORÁRIAS','','','56.700'],['Passivo fiscal diferido','59.700 a 35%','','20.895'],['Ativo fiscal diferido','(3.000 a 35%)','','(1.050)'],['Passivo fiscal diferido líquido','','','19.845'],
 ['Menos: Passivo fiscal diferido na abertura','','','(9.020)'],['Ajuste no passivo fiscal diferido de abertura resultante da redução na alíquota do tributo','22.550 a 5%','','1.127'],
 ['Tributo diferido atribuível à reserva de reavaliação','31.800 a 35%','','(11.130)'],['Despesa (receita) fiscal diferida relacionada com a origem e reversão de diferenças temporárias','','','822']])
e=idx(lambda l:l.startswith('## Ativos, passivos fiscais diferidos e despesas em 31/12/X6'))
f=idx(lambda l:l.startswith('## Exemplo 3 - Combinação de negócios'),e)
L[e+1:f]=['']+T6+['']
save('CPC_32',L); print('ok')
