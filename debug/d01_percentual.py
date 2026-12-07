def percentual(realizadas, previstas):
    if previstas == 0:
        return 0.0
    return round((realizadas / previstas) * 100, 2)