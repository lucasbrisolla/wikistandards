"""O que falta de cada Revisão do CPC, lido de controle/revisoes-do-cpc.json (a fonte da verdade; o HANDOFF não guarda número).
Uso: npm run revisoes   (ou: python3 revisoes/pendentes.py [numero])"""
import json
import sys
from pathlib import Path

from aplicar import REPO


def pendentes(repo=REPO):
    """{numero: {'incorporadas': n, 'pendentes': [norma, …]}}"""
    d = json.loads((Path(repo) / 'controle' / 'revisoes-do-cpc.json').read_text(encoding='utf-8'))
    return {r['numero']: {'incorporadas': sum(v == 'incorporada' for v in r['normas'].values()),
                          'pendentes': [a for a, v in r['normas'].items() if v == 'pendente']} for r in d['revisoes']}


if __name__ == '__main__':
    so = int(sys.argv[1]) if len(sys.argv) > 1 else None
    for numero, r in pendentes().items():
        if so in (None, numero):
            falta = ', '.join(a.rsplit('/', 1)[-1].removesuffix('.md') for a in r['pendentes']) or 'nenhuma'
            print(f"Revisão {numero}: {r['incorporadas']} incorporadas; pendentes: {falta}")
