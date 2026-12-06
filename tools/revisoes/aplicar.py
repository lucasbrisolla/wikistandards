"""Aplica uma Revisão do CPC nas normas do wikistandards. Cada lote vira uma lista de chamadas:

    import sys; sys.path.insert(0, 'tools/revisoes')
    from aplicar import Revisao, Normas
    r = Revisao(28, 'r28-tudo.txt', data='10 de outubro de 2025')
    n = Normas(r)
    n.alterar('CPCs/CPC_16.md', '39. Algumas', r.item('39', r.novo('39 Algumas entidades', 'Data de vigência')))
    n.depois('CPCs/CPC_04.md', '130M. A Revisão', r.item('130N', r.novo('130N A Revisão', 'INTERPRETAÇÃO')) + ' ' + r.INC)
    n.ref('ICPCs/ICPC_07.md', 'CPC 26 - Apresentação…', 'CPC 51 - Apresentação…')
    n.gravar('--gravar' in sys.argv)   # sem --gravar, só mostra o diff; com, registra também os tachados
    # depois de conferir de novo as normas concluídas (verificar-fidelidade --registrar ou aceitar --gravar):
    n.incorporar(28, 'CPCs/CPC_16.md')

Regras da casa (decididas pelo usuário): item alterado fica com o texto antigo em <del> e o novo abaixo com
"(Alterado pela …)"; item novo com "(Incluído pela …)"; vale a redação inteira da Revisão; erro de digitação do
documento é reproduzido; "XXXXX de 2025" vira a data do termo de aprovação. Toda troca tem trava: o texto
esperado tem de aparecer exatamente uma vez.

O texto da Revisão vem da leitura do marcas-revisao.mjs gravada em arquivo (linhas "p.N  texto" com {+entra+}
e [-sai-]). Para ver só a seção de uma norma: node ../marcas-revisao.mjs <pdf> --secao "CPC 04".
"""
import copy
import difflib
import os
import re
import subprocess
from pathlib import Path

# o repositório, achado como nas ferramentas em Node (repo.mjs): variável SITE_DIR, ou a pasta que contém tools/
REPO = Path(os.environ['SITE_DIR']).resolve() if os.environ.get('SITE_DIR') else Path(__file__).resolve().parents[2]
AQUI = Path(__file__).resolve().parent


ESTADO_CLI = REPO / 'scripts' / 'estado.mjs'


def estado(repo, *args):
    """Muda o controle editorial pelo comando de linha do estado (nunca gravando o JSON direto)."""
    r = subprocess.run(['node', str(ESTADO_CLI), *map(str, args), '--raiz', str(repo)], capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError((r.stderr or r.stdout).strip())
    return r.stdout.strip()


def sp(s):
    return re.sub(r'\s+', ' ', s).strip()


PALAVRAS_JS = REPO / 'scripts' / 'lib' / 'palavras.mjs'


def palavras_de(textos):
    """Palavras de cada texto pela regra única do repositório (palavras.mjs, a do verificador de fidelidade),
    numa chamada só ao Node. Portar a regra para Python seria uma segunda cópia a manter igual."""
    import json
    js = f"import {{ palavrasDe }} from {json.dumps(PALAVRAS_JS.as_uri())};" \
         "let e='';process.stdin.on('data',(d)=>(e+=d)).on('end',()=>console.log(JSON.stringify(JSON.parse(e).map(palavrasDe))));"
    r = subprocess.run(['node', '--input-type=module', '-e', js], input=json.dumps(textos), capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.strip())
    return json.loads(r.stdout)


ITENS_JS = REPO / 'scripts' / 'lib' / 'itens.mjs'


def separar_colados(texto):
    """Põe a linha em branco que o lint exige onde um item ou um <del> ficaria colado na linha de cima
    (defeitos item-colado e tachado-colado), pela regra única do repositório (itens.mjs)."""
    import json
    js = f"import {{ itemColado, tachadoColado }} from {json.dumps(ITENS_JS.as_uri())};" \
         "let e='';process.stdin.on('data',(d)=>(e+=d)).on('end',()=>process.stdout.write(" \
         "itemColado.consertar(tachadoColado.consertar(JSON.parse(e).split('\\n'))).join('\\n')));"
    r = subprocess.run(['node', '--input-type=module', '-e', js], input=json.dumps(texto), capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.strip())
    return r.stdout


def palavras(s):
    return palavras_de([s])[0]


def dif(a, b):
    """Diferenças palavra a palavra: [(op, trecho de a, trecho de b)]."""
    a, b = palavras_de([a, b])
    m = difflib.SequenceMatcher(None, a, b, autojunk=False)
    return [(op, ' '.join(a[i1:i2]), ' '.join(b[j1:j2])) for op, i1, i2, j1, j2 in m.get_opcodes() if op != 'equal']


class Revisao:
    def __init__(self, numero, leitura, data=None):
        self.numero = numero
        self.nome = f'Revisão de Pronunciamentos Técnicos nº {numero}'
        self.data = data
        for sigla, txt in [('ALT', 'Alterado'), ('ALTA', 'Alterada'), ('INC', 'Incluído'), ('INCA', 'Incluída'),
                           ('ELI', 'Eliminado'), ('ELA', 'Eliminada')]:
            setattr(self, sigla, f'({txt} pela {self.nome})')
        texto = Path(leitura) if Path(leitura).is_absolute() else AQUI / leitura
        partes = []
        for l in texto.read_text(encoding='utf-8').split('\n'):
            m = re.match(r'p\.(\d+)  (.*)$', l)
            if m and m.group(2).strip() != m.group(1):  # tira a linha que é só o número da página
                partes.append(m.group(2))
        self.bruto = ' '.join(partes)
        self.NOVO = self._limpa(re.sub(r'\{\+(.*?)\+\}', r'\1', re.sub(r'\[-.*?-\]', '', self.bruto)))
        self.ANTIGO = self._limpa(re.sub(r'\[-(.*?)-\]', r'\1', re.sub(r'\{\+.*?\+\}', '', self.bruto)))

    def _limpa(self, s):
        s = s.replace('[...]', ' ').replace('[…]', ' ')
        s = re.sub(r'(?<!\S)(?:\.\.\.|…)(?!\S)', ' ', s)  # "..." sozinho marca trecho omitido; colado no ponto do item viraria "...."
        s = sp(s).replace(' ,', ',').replace(' .', '.').replace('( ', '(').replace(' )', ')').replace(' ;', ';')
        if self.data:
            dia_mes = self.data.rsplit(' de ', 1)[0]
            s = re.sub(r'[Xx]{5}(?= de \d{4})', dia_mes, s)
        return s

    def _trecho(self, texto, ini, fim, depois=None, fix=()):
        k = texto.index(depois) if depois else 0
        n = texto.count(ini, k)
        assert n == 1 or (depois and n > 1), (f'"{ini[:50]}" aparece {n}x no texto da Revisão: recorte com secao("…") ou aponte depois=' if n else f'"{ini[:50]}" não aparece')
        i = texto.index(ini, k)
        j = texto.index(fim, i + len(ini)) if fim else len(texto)
        t = sp(texto[i:j])
        for a, b in fix:
            assert a in t, (ini, a)
            t = t.replace(a, b)
        return t

    def secao(self, inicio):
        """Cópia só com a seção da norma: do texto `inicio` (único no documento) até o próximo cabeçalho
        "NN. Altera/Inclui/Exclui…". Com ela, `novo`/`antigo` não casam com texto de outra norma."""
        c = copy.copy(self)
        for attr in ('bruto', 'NOVO', 'ANTIGO'):
            t = getattr(self, attr)
            assert t.count(inicio) == 1, (attr, inicio, t.count(inicio))
            i = t.index(inicio) + len(inicio)
            m = re.search(r'(?<!\S)\d{1,2}\. (?:Altera|Inclui|Exclui|Revoga|Acrescenta)\b', t[i:])
            setattr(c, attr, t[t.index(inicio):i + m.start() if m else len(t)])
        return c

    def novo(self, ini, fim, depois=None, fix=()):
        """Texto como fica depois da Revisão, de `ini` até antes de `fim` (None: até o fim; busca a partir de `depois`)."""
        return self._trecho(self.NOVO, ini, fim, depois, fix)

    def antigo(self, ini, fim, depois=None, fix=()):
        return self._trecho(self.ANTIGO, ini, fim, depois, fix)

    @staticmethod
    def item(rotulo, texto):
        """'48 Na baixa…' → '48. Na baixa…' (o documento da Revisão não põe ponto depois do rótulo)."""
        assert texto.startswith(rotulo + ' ') or texto.startswith(rotulo + '. '), (rotulo, texto[:40])
        resto = texto[len(rotulo):].lstrip('.').lstrip()
        return f'{rotulo}. {resto}'

    @staticmethod
    def cortar(texto, rotulos):
        """Parte um trecho com vários itens seguidos: ['20B …', '20C …', '20D …'] (rótulo seguido de maiúscula)."""
        out, resto = [], texto
        for r in rotulos[1:]:
            m = re.search(re.escape(r) + r'\.? (?=[A-ZÀ-Ú])', resto)
            assert m, (r, resto[:60])
            out.append(sp(resto[:m.start()]))
            resto = resto[m.start():]
        out.append(sp(resto))
        for r, t in zip(rotulos, out):
            assert t.startswith(r), (r, t[:30])
        return out


NOTA_FINAL = re.compile(r'\s*(\((?:Alterad|Incluíd|Eliminad)[^)]*\)(?:\s*\((?:Alterad|Incluíd|Eliminad)[^)]*\))*)$')


class Normas:
    def __init__(self, revisao, repo=REPO):
        self.r = revisao
        self.repo = Path(repo)
        self.textos, self.originais = {}, {}

    def _abrir(self, arq):
        if arq not in self.textos:
            self.textos[arq] = self.originais[arq] = (self.repo / 'normas' / arq).read_text(encoding='utf-8')
        return self.textos[arq]

    def trocar(self, arq, velho, novo):
        s = self._abrir(arq)
        assert s.count(velho) == 1, (arq, velho[:70], s.count(velho))
        self.textos[arq] = s.replace(velho, novo)

    def linha(self, arq, prefixo):
        ls = [l for l in self._abrir(arq).split('\n') if l.startswith(prefixo)]
        assert len(ls) == 1, (arq, prefixo, len(ls))
        return ls[0]

    def alterar(self, arq, prefixo, novo=None, nota=None, lista=None, trocas=()):
        """Item alterado: o antigo vai para <del> (nota antiga "(Alterado pela Revisão X)" fica fora do <del>),
        o novo entra abaixo com a nota desta Revisão. A indentação e o marcador "- " da linha são mantidos
        (alínea aninhada fica no lugar); alínea fica na lista, sem linha em branco entre o antigo e o novo
        (lista=False/True força). `novo` omitido: parte do texto atual, com `trocas` [(velho, novo)], cada
        `velho` aparecendo exatamente uma vez. Nota padrão: "Alterado" (item) ou "Alterada" (alínea)."""
        v = self.linha(arq, prefixo)
        ind = v[:len(v) - len(v.lstrip())]
        c = sp(v)
        marcador = ''
        if c.startswith('- '):
            marcador, c = '- ', c[2:]
        m = NOTA_FINAL.search(c)
        antiga = ''
        if m:
            antiga, c = ' ' + m.group(1), c[:m.start()]
        t = c if novo is None else novo
        for a, b in trocas:
            assert t.count(a) == 1, (arq, prefixo, a, t.count(a))
            t = t.replace(a, b)
        if lista is None:
            lista = bool(marcador)
        sep = '\n' if lista else '\n\n'
        nota = nota or (self.r.ALTA if marcador else self.r.ALT)
        self.trocar(arq, v + '\n', f'{ind}{marcador}<del>{c}</del>{antiga}{sep}{ind}{marcador}{t} {nota}\n')

    def depois(self, arq, prefixo, bloco):
        """Põe `bloco` (item novo, já com a nota) como parágrafo depois da linha que começa com `prefixo`."""
        v = self.linha(arq, prefixo)
        self.trocar(arq, v + '\n', v + '\n\n' + bloco + '\n')

    def ref(self, arq, velho, novo):
        """Linha de lista de referências trocada: antiga tachada, nova abaixo com "(Alterado pela …)"."""
        v = self.linha(arq, '- ' + velho)
        assert sp(v) == '- ' + velho, (arq, v)
        self.trocar(arq, v + '\n', f'- <del>{velho}</del>\n- {novo} {self.r.ALT}\n')

    def _final(self, arq):
        """Texto como vai para o arquivo: o editado, só nas normas que mudaram, com as linhas em branco do lint."""
        s = self.textos[arq]
        return s if s == self.originais[arq] else separar_colados(s)

    def diff(self):
        out = []
        for arq in self.textos:
            s = self._final(arq)
            if s != self.originais[arq]:
                out += difflib.unified_diff(self.originais[arq].split('\n'), s.split('\n'), arq, arq, n=0, lineterm='')
        return '\n'.join(out)

    def gravar(self, gravar=False):
        print(self.diff())
        if gravar:
            for arq in self.textos:
                s = self._final(arq)
                if s != self.originais[arq]:
                    (self.repo / 'normas' / arq).write_text(s, encoding='utf-8')
            # todo <del> novo precisa estar em "tachados" no controle (senão o check falha)
            for arq, s in self.textos.items():
                if s != self.originais[arq]:
                    print(estado(self.repo, 'registrar-tachados', f'normas/{arq}'))
            print(f'\nGravado: {sum(s != self.originais[a] for a, s in self.textos.items())} arquivo(s).')

    def incorporar(self, numero, arq):
        """Marca a Revisão como incorporada na norma. Recusa (RuntimeError) se a conferência estiver velha:
        depois de gravar o texto da Revisão numa norma concluída, confira de novo antes de incorporar."""
        print(estado(self.repo, 'incorporar-revisao', numero, f'normas/{arq}'))
        gerador = self.repo / 'scripts' / 'gerar-indice.mjs'
        if gerador.exists():  # o índice de consulta (normas/INDEX.json) lista as Revisões incorporadas
            subprocess.run(['node', str(gerador)], cwd=self.repo, check=True, capture_output=True)
