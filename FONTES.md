# FONTES.md — Declaração de Consultas

> [!IMPORTANT]
> **Consulta é permitida — conteúdo sem rastreabilidade, não.**
> Preencha este arquivo **antes do push final** se você usou qualquer fonte
> além do seu próprio conhecimento e do material deste repositório. Se não
> usou nada, declare isso nas seções abaixo (transparência também conta ponto
> de confiança na correção).[^transparencia]

## 1. Sites / documentação consultados

> [!NOTE]
> **Só contam linhas numeradas da tabela** (`| 1 | <URL> | ...`). Links em
> texto corrido — inclusive o exemplo logo abaixo — **não são contados**
> como fonte declarada.

| # | URL | O que foi consultado | Onde aparece no entregável |
| --- | --- | --- | --- |
| 1 | https://github.github.com/spec-kit/ | Como fazer SDD e rastreabilidade | Rastreabilidade no docs/spec.md |
| 2 | https://swehb.nasa.gov/x/x4AIAw | Como fazer SDD e rastreabilidade  bidirecional| Rastreabilidade no docs/spec.md |
| 3 | https://martinfowler.com/articles/mocksArentStubs.html | Tipos de dublês de teste (mock, stub, fake) | docs/pesquisa.md (P07), tests/app/mockViacep.js |
| 4 | https://martinfowler.com/articles/practical-test-pyramid.html | Testes de unidade e de integração | docs/pesquisa.md (P07), docs/adr/ADR-02-testes.md |
| 5 | https://nodejs.org/api/test.html | Runner de testes nativo do Node | docs/pesquisa.md (P07), tests/app/ |
| 6 | https://nodejs.org/api/sqlite.html | Módulo node:sqlite (banco, transações) | docs/plan.md (stack), docs/adr/ADR-01-persistencia.md, src/db/conexao.js |
| 7 | https://docs.python.org/3/library/functions.html#round | Comportamento do round() com o meio e com float | docs/pesquisa.md (P05), debug/diagnostico.md |
| 8 | https://docs.python.org/3/library/decimal.html | Decimal, quantize e ROUND_HALF_UP | docs/pesquisa.md (P05), debug/d01_percentual.py |

*(Ex.: `https://docs.oracle.com/...` → sintaxe de `Optional` → `plan.md` na
seção de decisões. Esse link é ILUSTRATIVO — fora de linha numerada não
conta. Se nenhum site foi consultado, escreva: **"Nenhum site consultado."**)*

## 2. Uso de IA — **somente como consulta**

> [!WARNING]
> Usar IA **como agente** (ela edita arquivos, executa comandos, roda testes no
> seu lugar) é **proibido** e zera a prova. Usar IA como consulta (perguntas,
> explicações de conceito, revisão pontual, trechos que você copiou e entende) é
> permitido **desde que**:

1. a conversa seja **compartilhada** (botão Share) e o link fique **público**
   (ou acessível ao professor);
2. o link seja registrado abaixo, indicando **onde** o conteúdo foi usado;
3. você seja capaz de **explicar qualquer trecho** que a IA produziu — na
   dúvida, o professor pede o link e pergunta sobre o código.[^plagio]

| # | Link público da conversa | Onde o conteúdo foi usado |
| --- | --- | --- |
| 1 | https://claude.ai/share/b38ea8c0-6d92-46b5-a0ca-a17abed68cf2 | Entender o projeto, montar um roteiro e parte da especificação, revisões, debug, e desenvolvimento do código |
| 2 | https://claude.ai/share/43f039d8-bb80-43b8-adb7-fd8d70815b34 | Escrever especificação |

*(Se nenhuma IA foi utilizada, escreva: **"Nenhuma IA utilizada."**)*

## 3. Compromisso

Declaro que todo o conteúdo deste repositório que não é de minha autoria direta
está declarado acima, e que consigo explicar qualquer trecho entregue — tenha
ele vindo da minha cabeça, de um site ou de uma IA consultada.

**Nome / RA:** Júlia Batistella Arduin 23059881-2

[^transparencia]: Este arquivo é, ele mesmo, um exemplo de markdown bem
    usado: *alert* para a regra crítica, tabelas para os registros e *footnote*
    para justificativas. O mesmo padrão vale para os `.md` que você entregar.
[^plagio]: Rubrica comum da disciplina: conteúdo de LLM não declarado
    configura plágio e zera a prova — o link público da conversa é o que
    transforma "copiou" em "consultou".
