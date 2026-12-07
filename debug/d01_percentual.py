from decimal import Decimal, ROUND_HALF_UP


def percentual(realizadas, previstas):
    if previstas == 0:
        return "0.00"
    valor = Decimal(realizadas) * 100 / Decimal(previstas)
    return str(valor.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))