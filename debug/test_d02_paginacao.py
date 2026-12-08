import unittest
from d02_paginacao import paginar

ITENS = list(range(1, 26))  # 25 itens: 1, 2, ..., 25


class TestPaginar(unittest.TestCase):
    # reprodução do sintoma
    def test_primeira_pagina_inclui_o_primeiro_item(self):
        self.assertEqual(paginar(ITENS, 1, 10)["dados"], list(range(1, 11)))

    def test_segunda_pagina(self):
        self.assertEqual(paginar(ITENS, 2, 10)["dados"], list(range(11, 21)))

    def test_ultima_pagina_incompleta(self):
        self.assertEqual(paginar(ITENS, 3, 10)["dados"], list(range(21, 26)))

    # página além do fim: resposta válida e vazia
    def test_pagina_alem_do_fim(self):
        resultado = paginar(ITENS, 4, 10)
        self.assertEqual(resultado["dados"], [])
        self.assertEqual(resultado["total"], 25)
        self.assertEqual(resultado["total_paginas"], 3)

    # metadados
    def test_total_paginas_lista_vazia(self):
        self.assertEqual(paginar([], 1, 10)["total_paginas"], 0)

    # parâmetros inválidos: erro
    def test_pagina_zero_invalida(self):
        with self.assertRaises(ValueError):
            paginar(ITENS, 0, 10)

    def test_tamanho_zero_invalido(self):
        with self.assertRaises(ValueError):
            paginar(ITENS, 1, 0)

    def test_tamanho_acima_de_50_invalido(self):
        with self.assertRaises(ValueError):
            paginar(ITENS, 1, 51)


if __name__ == "__main__":
    unittest.main()