import threading
import time


class Agenda:
    def __init__(self):
        self.reservas = []

    def reservar(self, sala, inicio, fim, usuario):
        for reserva in self.reservas:
            if (reserva["sala"] == sala and inicio < reserva["fim"]
                    and fim > reserva["inicio"]):
                raise ValueError("conflito")
        time.sleep(0.05)  # simula trabalho entre validar e gravar
        self.reservas.append({
            "sala": sala,
            "inicio": inicio,
            "fim": fim,
            "usuario": usuario,
        })