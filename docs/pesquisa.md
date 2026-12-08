# Pesquisa

## P01: Spec-Driven Development e rastreabilidade

**1. Pergunta**
Como ligar cada requisito ao teste e ao código, para nenhuma regra ser esquecida?

**2. Contexto**
A prova tem várias regras espalhadas em várias seções. Sem um jeito de rastrear, é fácil esquecer alguma na implementação.

**3. Fontes (05/12/2026)**
- GitHub Spec Kit: https://github.github.com/spec-kit/
- NASA Software Engineering Handbook: https://swehb.nasa.gov/x/x4AIAw

**4. O que aprendi**
- Spec Kit: a especificação guia o plano e as tarefas, em vez de ser escrita e esquecida.
- NASA: a rastreabilidade tem que funcionar nos dois sentidos: do requisito até o teste (para nada ser esquecido) e do código de volta ao requisito (para nada existir sem motivo).

O Spec Kit é leve e vai mudando junto com o código. A NASA é formal e completa.

**5. Decisão**
Usei IDs com prefixo (RF, RN, AMB, ADR, CT) e liguei RF e RN nos dois sentidos, como a NASA sugere, mas em markdown simples, como no Spec Kit. Não usei a matriz formal completa da NASA, porque é pesada demais para uma prova de uma semana.

**6. Onde aparece**
`docs/spec.md`: seção 3 (convenções) e as colunas que ligam RF e RN.

**7. Limitação**
O Spec Kit foi feito para usar com agentes de IA, e eu usei só o método. E como a ligação é manual, ela pode ficar desatualizada se eu esquecer de atualizar.

## P05: Horas e arredondamento

**1. Pergunta**
Por que fazer contas com float dá resultado errado, e como evitar?

**2. Contexto**
O relatório precisa do percentual com 2 casas, arredondado para cima no meio. O D01 dava `3.12` em vez de `3.13`.

**3. Fontes (07/12/2026)**
- https://docs.python.org/3/library/functions.html#round
- https://docs.python.org/3/library/decimal.html

**4. O que aprendi**
- O float não guarda alguns números exatos: `2.675` vira `2.67499...`.
- O `round` do Python manda o meio para o número par, não para cima.
- O `Decimal` com `ROUND_HALF_UP` resolve os dois problemas.

A primeira fonte explica o problema, e a segunda mostra a solução.

**5. Decisão**
Horas como inteiros e percentual com `Decimal` e half-up. Não usei float com `round`, que era o que dava errado.

**6. Onde aparece**
`debug/d01_percentual.py`, `debug/test_d01_percentual.py`, `debug/diagnostico.md` e as colunas `INTEGER` de horas no `docs/plan.md`.

**7. Limitação**
Só funciona se as entradas forem inteiras, e o relatório da API não foi implementado.

## P07: Testes e duplas de teste

**1. Pergunta**
Como testar a integração com a ViaCEP sem depender dela?

**2. Contexto**
A prova não deixa os testes acessarem a internet, e eu precisava testar quando a ViaCEP falha, demora ou responde errado.

**3. Fontes (07/12/2026)**
- Martin Fowler, "Mocks Aren't Stubs": https://martinfowler.com/articles/mocksArentStubs.html
- Martin Fowler, "The Practical Test Pyramid": https://martinfowler.com/articles/practical-test-pyramid.html
- Documentação do `node:test`: https://nodejs.org/api/test.html

**4. O que aprendi**
- Existem vários tipos de "dublê" de teste. Um mock de função troca o código por uma função falsa. Um servidor falso responde de verdade pela rede, só que no meu computador.
- Testes de unidade conferem uma função sozinha (como a paginação). Testes de integração passam por várias partes juntas (HTTP e banco).

O primeiro artigo explica os tipos de dublê, e o segundo explica como dividir os testes.

**5. Decisão**
Usei um servidor falso com `node:http`, que responde o que cada teste precisa. Não usei mock de função, porque ele não testaria o timeout nem a nova tentativa. E não usei a ViaCEP real, porque a prova proíbe.

**6. Onde aparece**
`tests/app/mockViacep.js`, `tests/app/viacep.test.js`, `tests/app/parceiros.test.js` e o ADR-02.

**7. Limitação**
O servidor falso só imita o que eu programei. Se a ViaCEP mudar o formato da resposta, os testes não vão perceber.