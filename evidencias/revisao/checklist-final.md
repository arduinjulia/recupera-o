# Checklist final de entrega

Revisão feita em 07/12/2026, antes do fechamento.

## Entrega

- [x] Todo o trabalho foi integrado à branch padrão por pull request.
- [x] O HEAD final tem testes verdes (`npm test` e `python -m unittest -v` em `debug/`).
- [x] O container sobe em ambiente limpo usando apenas o README (testado com a porta 8102 e o healthcheck).
- [x] Os testes não dependem de internet (ViaCEP simulada por servidor local).
- [ ] `docs/openapi.yaml` corresponde ao comportamento implementado — não concluído.
- [ ] As quatro correções de debugging têm diagnóstico e regressão — parcial: D01, D02 e D04 (falta o D03).
- [ ] As missões de pesquisa têm aplicação localizável — parcial: P01, P05 e P07.
- [x] `FONTES.md` está completo e sem placeholder.
- [x] O README foi reescrito para a solução.
- [x] `/auto-correcao` foi executado depois do último push.

## Integridade

- [x] Nenhum arquivo protegido foi alterado.
- [x] Nenhum segredo ou dado pessoal real no repositório (`.env.example` só com valores fictícios).

## O que ficou pendente

A entrega priorizou a base da API, parceiros e a integração com a ViaCEP. Ficaram de
fora o PUT de parceiros, projetos, atividades, relatório, idempotência, webhook, o
D03, o OpenAPI, os RNF e os casos de uso. Detalhes em "Limitações conhecidas", no README.