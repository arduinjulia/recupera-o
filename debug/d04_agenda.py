import threading
import time


class Agenda:
    def __init__(self):
        self.reservas = []
        self._lock = threading.Lock()

    def reservar(self, sala, inicio, fim, usuario):
        with self._lock:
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