import sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from aplicar import Revisao, Normas
r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
n = Normas(r)
A = 'CPCs/CPC_07.md'
D = 'Altera os itens 16, 29 e 32'
t16 = r.novo('16 É fundamental', 'Apresentação da subvenção', depois=D).rstrip(' .…') + '.'
assert t16.endswith('foi recebida. o reconhecimento da receita de subvenção governamental no resultado.'), t16[-90:]
n.alterar(A, '16. É fundamental', r.item('16', t16))
t29 = r.novo('29 A subvenção relacionada', 'Perda da subvenção', depois=D)
t29 = t29[:t29.index('despesa relacionada.') + len('despesa relacionada.')]
n.alterar(A, '29. A subvenção é algumas', r.item('29', t29))
n.trocar(A, '### Apresentação da subvenção na demonstração do resultado\n', '### Apresentação da subvenção relacionada a resultado\n')
t32 = r.novo('32 Uma subvenção governamental', 'Data de vigência', depois=D)
t32 = t32[:t32.index('reconhecida como despesa.', t32.index('depreciação adicional')) + len('reconhecida como despesa.')]
n.alterar(A, '32. Uma subvenção', r.item('32', t32))
c = r.novo('49 A Revisão', '23. Altera', depois=D)
n.trocar(A, '42 a 46. Eliminados.\n', '42 a 46. Eliminados.\n\n## Data de vigência\n\n' + r.item('49', c.rstrip(' .…') + '.') + ' ' + r.INC + '\n')
n.gravar('--gravar' in sys.argv)
