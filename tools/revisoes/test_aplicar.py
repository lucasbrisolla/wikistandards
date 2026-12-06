"""Testes do aplicar.py. Rodar: python3 -m unittest discover -s revisoes  (da pasta tools/)."""
import tempfile
import unittest
from pathlib import Path

from aplicar import Normas, Revisao, dif

LEITURA = """p.1  1.
p.1  Altera o item 39 do CPC 16, que passa a vigorar:
p.1  39 Algumas entidades [-classificam despesas por função-] {+classificam despesas por natureza+}.
p.1  {+40H A Revisão de Pronunciamentos Técnicos nº 28, aprovada pelo CPC em XXXXX de 2025, alterou o item 39.+}
p.1  {+20B A entidade deve divulgar. 20C Para cada classe. 20D Por exemplo, a taxa.+}
p.1  1
"""


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        raiz = Path(self.tmp.name)
        (raiz / 'leitura.txt').write_text(LEITURA, encoding='utf-8')
        (raiz / 'normas' / 'CPCs').mkdir(parents=True)
        (raiz / 'controle').mkdir()
        (raiz / 'controle' / 'revisoes.json').write_text('{}\n', encoding='utf-8')
        self.md = raiz / 'normas' / 'CPCs' / 'CPC_16.md'
        self.md.write_text('38. Texto.\n\n39. Algumas entidades classificam despesas por função. (Alterado pela Revisão CPC 03)\n\n'
                           '- CPC 26 - Apresentação\n- (a) alínea;\n', encoding='utf-8')
        self.r = Revisao(28, raiz / 'leitura.txt', data='10 de outubro de 2025')
        self.n = Normas(self.r, repo=raiz)

    def tearDown(self):
        self.tmp.cleanup()


class TestRevisao(Base):
    def test_novo_e_antigo(self):
        self.assertEqual(self.r.novo('39 Algumas', '40H'), '39 Algumas entidades classificam despesas por natureza.')
        self.assertEqual(self.r.antigo('39 Algumas', None), '39 Algumas entidades classificam despesas por função.')

    def test_novo_recusa_inicio_repetido_sem_depois(self):
        # o mesmo início em duas normas: sem recorte nem depois=, falha em vez de pegar a primeira
        leitura = Path(self.tmp.name) / 'dupla.txt'
        leitura.write_text('p.1  17. Altera o item 3 do CPC 23.\np.1  3 Este Pronunciamento {+vale+} aqui.\n'
                           'p.1  18. Altera o item 3 do CPC 99.\np.1  3 Este Pronunciamento {+vale+} ali.\n', encoding='utf-8')
        r = Revisao(28, leitura)
        with self.assertRaises(AssertionError):
            r.novo('3 Este Pronunciamento', None)
        self.assertEqual(r.secao('17. Altera').novo('3 Este Pronunciamento', None), '3 Este Pronunciamento vale aqui.')
        self.assertEqual(r.secao('18. Altera').novo('3 Este Pronunciamento', None), '3 Este Pronunciamento vale ali.')

    def test_reticencias_sozinhas_nao_viram_pontos_colados(self):
        leitura = Path(self.tmp.name) / 'ret.txt'
        leitura.write_text('p.1  3A Texto novo.\np.1  ...\np.1  Definições\n', encoding='utf-8')
        self.assertEqual(Revisao(28, leitura).novo('3A', 'Definições'), '3A Texto novo.')

    def test_data_preenchida_sem_repetir_o_ano(self):
        self.assertIn('em 10 de outubro de 2025, alterou', self.r.novo('40H', '20B'))

    def test_linha_so_com_numero_da_pagina_sai(self):
        self.assertFalse(self.r.NOVO.endswith(' 1'))

    def test_item_poe_ponto_no_rotulo(self):
        self.assertEqual(Revisao.item('39', '39 Algumas'), '39. Algumas')
        with self.assertRaises(AssertionError):
            Revisao.item('40', '39 Algumas')

    def test_cortar_itens_seguidos(self):
        t = self.r.novo('20B', None)
        self.assertEqual(Revisao.cortar(t, ['20B', '20C', '20D']),
                         ['20B A entidade deve divulgar.', '20C Para cada classe.', '20D Por exemplo, a taxa.'])

    def test_notas(self):
        self.assertEqual(self.r.INC, '(Incluído pela Revisão de Pronunciamentos Técnicos nº 28)')

    def test_dif(self):
        self.assertEqual(dif('a b c', 'a x c'), [('replace', 'b', 'x')])


class TestRepositorio(unittest.TestCase):
    """O repositório é achado como nas ferramentas em Node (repo.mjs): SITE_DIR, ou a pasta irmã wikistandards."""

    def _repo(self, **env):
        import os
        import subprocess
        import sys
        r = subprocess.run([sys.executable, '-c', 'import aplicar; print(aplicar.REPO)'], cwd=Path(__file__).parent,
                           env={**os.environ, **env}, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)
        return Path(r.stdout.strip())

    def test_site_dir_vence(self):
        with tempfile.TemporaryDirectory() as d:
            self.assertEqual(self._repo(SITE_DIR=d), Path(d).resolve())

    def test_sem_site_dir_usa_a_pasta_irma(self):
        import os
        env = {k: v for k, v in os.environ.items() if k != 'SITE_DIR'}
        self.assertEqual(self._repo(**env, SITE_DIR=''), Path(__file__).resolve().parents[2])


class TestPalavras(unittest.TestCase):
    """A biblioteca compara trechos pela regra única de palavras do repositório (a do verificador de fidelidade)."""

    def test_exemplos_de_referencia_do_repositorio(self):
        import json
        from aplicar import REPO, palavras
        exemplos = json.loads((REPO / 'scripts' / 'lib' / 'palavras.exemplos.json').read_text(encoding='utf-8'))['exemplos']
        self.assertGreaterEqual(len(exemplos), 10)
        for e in exemplos:
            self.assertEqual(palavras(e['texto']), e['palavras'], e['texto'])

    def test_dif_ve_o_porcento_e_o_numero_inteiro(self):
        self.assertEqual(dif('taxa de 10% sobre 1.000,50', 'taxa de 10 sobre 1.000,50'), [('delete', '%', '')])


class TestNormas(Base):
    def test_alterar_tacha_o_antigo_e_mantem_a_nota_antiga_fora(self):
        self.n.alterar('CPCs/CPC_16.md', '39. Algumas', '39. Algumas entidades classificam despesas por natureza.')
        s = self.n.textos['CPCs/CPC_16.md']
        self.assertIn('<del>39. Algumas entidades classificam despesas por função.</del> (Alterado pela Revisão CPC 03)\n\n'
                      '39. Algumas entidades classificam despesas por natureza. (Alterado pela Revisão de Pronunciamentos Técnicos nº 28)', s)

    def test_alterar_alinea_fica_na_lista(self):
        self.n.alterar('CPCs/CPC_16.md', '- (a)', '(a) nova;', lista=True)
        self.assertIn('- <del>(a) alínea;</del>\n- (a) nova; (Alterada', self.n.textos['CPCs/CPC_16.md'])

    def test_alterar_alinea_aninhada_mantem_a_indentacao_e_a_nota_feminina(self):
        self.md.write_text('38. Texto.\n\n- (h) lista:\n  - (ii) interna;\n', encoding='utf-8')
        self.n.alterar('CPCs/CPC_16.md', '  - (ii)', '(ii) nova;')
        self.assertIn('  - <del>(ii) interna;</del>\n  - (ii) nova; (Alterada pela', self.n.textos['CPCs/CPC_16.md'])

    def test_alterar_com_trocas_parte_do_texto_atual(self):
        self.n.alterar('CPCs/CPC_16.md', '39. Algumas', trocas=[('por função', 'por natureza')])
        self.assertIn('39. Algumas entidades classificam despesas por natureza. (Alterado pela Revisão de', self.n.textos['CPCs/CPC_16.md'])
        with self.assertRaises(AssertionError):
            self.n.alterar('CPCs/CPC_16.md', '38.', trocas=[('não existe', 'x')])

    def test_gravar_poe_linha_em_branco_antes_do_tachado_colado(self):
        # item novo logo antes de um tachado numerado: o lint exige a linha em branco; o lote não precisa lembrar
        self.md.write_text('38. Texto.\n\n- (a) alínea;\n<del>39. Velho.</del>\n', encoding='utf-8')
        self.n.trocar('CPCs/CPC_16.md', '38. Texto.', '38. Texto novo.')
        self.n.gravar(True)
        self.assertIn('- (a) alínea;\n\n<del>39. Velho.</del>', self.md.read_text(encoding='utf-8'))

    def test_depois_e_ref(self):
        self.n.depois('CPCs/CPC_16.md', '38.', '38A. Novo. ' + self.r.INC)
        self.n.ref('CPCs/CPC_16.md', 'CPC 26 - Apresentação', 'CPC 51 - Apresentação')
        s = self.n.textos['CPCs/CPC_16.md']
        self.assertIn('38. Texto.\n\n38A. Novo. (Incluído', s)
        self.assertIn('- <del>CPC 26 - Apresentação</del>\n- CPC 51 - Apresentação (Alterado', s)

    def test_trava_texto_ausente_ou_repetido(self):
        with self.assertRaises(AssertionError):
            self.n.trocar('CPCs/CPC_16.md', 'não existe', 'x')
        with self.assertRaises(AssertionError):
            self.n.linha('CPCs/CPC_16.md', '- ')

    def test_sem_gravar_nao_mexe_no_arquivo(self):
        antes = self.md.read_text(encoding='utf-8')
        self.n.depois('CPCs/CPC_16.md', '38.', '38A. Novo.')
        self.n.gravar(False)
        self.assertEqual(self.md.read_text(encoding='utf-8'), antes)
        self.n.gravar(True)
        self.assertIn('38A. Novo.', self.md.read_text(encoding='utf-8'))


class TestEstado(Base):
    """O controle editorial só muda pelo comando de linha do estado (scripts/estado.mjs do repositório)."""

    def setUp(self):
        super().setUp()
        import json
        raiz = Path(self.tmp.name)
        (raiz / 'controle' / 'revisoes-do-cpc.json').write_text(
            json.dumps({'revisoes': [{'numero': 28, 'normas': {'normas/CPCs/CPC_16.md': 'pendente'}}]}, indent=2) + '\n', encoding='utf-8')
        self.controle = lambda arq: json.loads((raiz / 'controle' / arq).read_text(encoding='utf-8'))

    def test_gravar_registra_os_tachados_das_normas_alteradas(self):
        self.n.alterar('CPCs/CPC_16.md', '39. Algumas', '39. Algumas entidades classificam despesas por natureza.')
        self.n.gravar(True)
        self.assertEqual(self.controle('revisoes.json')['tachados']['normas/CPCs/CPC_16.md'], 1)

    def test_sem_gravar_nao_mexe_no_controle(self):
        self.n.alterar('CPCs/CPC_16.md', '39. Algumas', '39. Novo.')
        self.n.gravar(False)
        self.assertEqual(self.controle('revisoes.json'), {})

    def test_incorporar_pelo_comando(self):
        self.n.incorporar(28, 'CPCs/CPC_16.md')
        self.assertEqual(self.controle('revisoes-do-cpc.json')['revisoes'][0]['normas']['normas/CPCs/CPC_16.md'], 'incorporada')

    def test_incorporar_recusado_levanta_erro(self):
        with self.assertRaises(RuntimeError):
            self.n.incorporar(99, 'CPCs/CPC_16.md')


if __name__ == '__main__':
    unittest.main()


class TestPendentes(Base):
    def test_lista_o_que_falta_por_revisao(self):
        import json
        from pendentes import pendentes
        raiz = Path(self.tmp.name)
        (raiz / 'controle' / 'revisoes-do-cpc.json').write_text(json.dumps({'revisoes': [{'numero': 28, 'normas': {
            'normas/CPCs/CPC_16.md': 'incorporada', 'normas/CPCs/CPC_23.md': 'pendente'}}]}), encoding='utf-8')
        self.assertEqual(pendentes(raiz), {28: {'incorporadas': 1, 'pendentes': ['normas/CPCs/CPC_23.md']}})
