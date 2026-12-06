import re
L=[l for l in open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'r28-tudo.txt'),encoding='utf-8').read().split('\n') if l.startswith('p.')]
T=[l.split('  ',1)[1] if '  ' in l else '' for l in L]
SEC={}
inicios=[i for i,t in enumerate(T) if re.fullmatch(r'\d+\.',t.strip()) and i+1<len(T) and re.match(r'(Altera|Inclui|inclui|Exclui)',T[i+1])]
for k,i in enumerate(inicios):
    fim=inicios[k+1] if k+1<len(inicios) else len(T)
    cab=' '.join(T[i+1:i+4]); m=re.search(r'\b(I?CPC) (\d+)',cab)
    SEC[f'{m.group(1)} {m.group(2)}']=L[i:fim]
