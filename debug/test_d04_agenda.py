import threading
import unittest
from d04_agenda import Agenda


class TestAgenda(unittest.TestCase):
    def test_reservas_simultaneas_da_mesma_sala(self):
        agenda = Agenda()
        barreira = threading.Barrier(2)
        resultados = []

        def tentar(usuario):
            barreira.wait()  # as duas threads esperam aqui e saem juntas
            try:
                agenda.reservar("Lab 1", 10, 11, usuario)
                resultados.append("ok")
            except ValueError:
                resultados.append("conflito")

        threads = [threading.Thread(target=tentar, args=(u,)) for u in ("Ana", "Bia")]
        for t in threads:
            t.start()
        for t in threads:
            t.join()

        self.assertEqual(sorted(resultados), ["conflito", "ok"])
        self.assertEqual(len(agenda.reservas), 1)

    def test_conflito_sequencial(self):
        agenda = Agenda()
        agenda.reservar("Lab 1", 10, 12, "Ana")
        with self.assertRaises(ValueError):
            agenda.reservar("Lab 1", 11, 13, "Bia")

    def test_horarios_adjacentes_sao_permitidos(self):
        agenda = Agenda()
        agenda.reservar("Lab 1", 10, 11, "Ana")
        agenda.reservar("Lab 1", 11, 12, "Bia")  # fim == inicio: não conflita
        self.assertEqual(len(agenda.reservas), 2)

    def test_salas_diferentes_no_mesmo_horario(self):
        agenda = Agenda()
        agenda.reservar("Lab 1", 10, 11, "Ana")
        agenda.reservar("Lab 2", 10, 11, "Bia")
        self.assertEqual(len(agenda.reservas), 2)


if __name__ == "__main__":
    unittest.main()