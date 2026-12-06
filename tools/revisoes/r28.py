import re, difflib
TUDO=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'r28-tudo.txt')
REPO=__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', '..')) + '/'
R28='Revisão de Pronunciamentos Técnicos nº 28'
DATA='10 de outubro de 2025'
sp=lambda s: re.sub(r'\s+',' ',s).strip()
partes=[]
for l in open(TUDO,encoding='utf-8').read().split('\n'):
    m=re.match(r'p\.(\d+)  (.*)$',l)
    if not m or m.group(2).strip()==m.group(1): continue
    partes.append(m.group(2))
BRUTO=' '.join(partes).replace('...',' ').replace('…',' ').replace('[...]',' ')
def limpa(s):
    s=sp(s).replace(' ,',',').replace(' .','.').replace('( ','(').replace(' )',')').replace(' ;',';')
    return re.sub(r'em [Xx]{5} de 2025', 'em '+DATA, s)
NOVO=limpa(re.sub(r'\{\+(.*?)\+\}',r'\1',re.sub(r'\[-.*?-\]','',BRUTO)))
ANTIGO=limpa(re.sub(r'\[-(.*?)-\]',r'\1',re.sub(r'\{\+.*?\+\}','',BRUTO)))
def W(s): return re.findall(r'[\wÀ-ú]+',s.lower())
def trecho(texto, ini, fim, depois=None):
    k=texto.index(depois) if depois else 0
    i=texto.index(ini,k); j=texto.index(fim,i+len(ini)); return sp(texto[i:j])
def dif(a,b):
    a,b=W(a),W(b)
    return [(op,' '.join(a[i1:i2]),' '.join(b[j1:j2])) for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes() if op!='equal']
