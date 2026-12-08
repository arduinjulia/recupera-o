def paginar(itens, pagina=1, tamanho=10):
    inicio = (pagina - 1) * tamanho + 1
    fim = inicio + tamanho
    return {
        "dados": itens[inicio:fim],
        "pagina": pagina,
        "tamanho": tamanho,
        "total": len(itens),
    }