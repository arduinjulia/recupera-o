import unittest
from d01_percentual import percentual


class TestPercentual(unittest.TestCase):
    # exemplos do enunciado
    def test_26_75(self):
        self.assertEqual(percentual(2675, 10000), "26.75")

    def test_5_35(self):
        self.assertEqual(percentual(535, 10000), "5.35")

    def test_meio_arredonda_para_cima(self):
        self.assertEqual(percentual(1, 32), "3.13")

    # bordas
    def test_previstas_zero(self):
        self.assertEqual(percentual(0, 0), "0.00")

    def test_zero_realizadas(self):
        self.assertEqual(percentual(0, 100), "0.00")

    def test_cem_por_cento(self):
        self.assertEqual(percentual(1, 1), "100.00")

    def test_zero_a_direita(self):
        self.assertEqual(percentual(1, 8), "12.50")

    # casos adjacentes ao arredondamento (terminados em meio)
    def test_0_625_vira_0_63(self):
        self.assertEqual(percentual(1, 160), "0.63")

    def test_1_875_vira_1_88(self):
        self.assertEqual(percentual(3, 160), "1.88")

    def test_valor_que_o_float_nao_guarda(self):
        self.assertEqual(percentual(2675, 1000), "267.50")

    def test_retorna_texto(self):
        self.assertIsInstance(percentual(1, 2), str)


if __name__ == "__main__":
    unittest.main()