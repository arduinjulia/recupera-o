import math


def paginar(itens, pagina=1, tamanho=10):
    if not isinstance(pagina, int) or pagina < 1:
        raise ValueError("pagina deve ser um inteiro maior ou igual a 1")
    if not isinstance(tamanho, int) or tamanho < 1 or tamanho > 50:
        raise ValueError("tamanho deve ser um inteiro entre 1 e 50")

    inicio = (pagina - 1) * tamanho
    fim = inicio + tamanho
    return {
        "dados": itens[inicio:fim],
        "pagina": pagina,
        "tamanho": tamanho,
        "total": len(itens),
        "total_paginas": math.ceil(len(itens) / tamanho),
    }