# Especificação 

## 1. Contexto e objetivo
Hoje o cadastro de parceiros, o acompanhamento dos projetos e o registro de atividades, da iniciativa Conecta Comunidade, são feitos por planilhas separadas, gerando informações inconsistentes e desatualizadas, duplicidade, e falta de confiança. Essa versão corrige esses problemas, cadastrando os parceiros com consulta de CEP, administrando os projetos e atividades, produzindo relatórios e publicando eventos em um webhook.

## 2. Escopo
### 2.1 Dentro do escopo
- 
### 2.2 Fora do escopo
- Frontend

## 3. Convenções e rastreabilidade
### 3.1 Prefixos
| ID | Artefato |
| --- | --- |
| RF-xx | requisito funcional |
| RNF-xx | requisito não funcional |
| RN-xx | regra de negócio |
| UC-xx | caso de uso |
| ADR-xx | decisão arquitetural |
| CT-xx | caso de teste |
| AMB-xx | ambiguidade |

- Os números são sequenciais com dois dígitos, e as RN usam letra do recurso seguindo o padrão do ENUNCIADO

### 3.2 Cadeia de rastreabilidade
1. RF aponta para as RN e vice versa (coluna da tabela);
2. cada RF/RN tem um CT em docs/tests.md, que é a matriz de rastreabilidade;
3. o nome ou a descrição do teste no código cita o CT;
4. issues e PRs citam os IDs implementados;
5. commits citam a issue com (#n).


## 4. Atores

## 5. Requisitos funcionais
### 5.1 Parceiros
| ID | Descrição | Critério de aceite | Regras relacionadas | Verificação |
| --- | --- | --- | --- | --- |
| RF-02 | Cadastrar parceiro com consulta de CEP (POST /parceiros) | 201 com o parceiro criado, endereço preenchido pela ViaCEP e ativo = true | RN-P01, RN-P02, RN-P03, RN-P07 | CT-? |
| RF-03 | Listar parceiros (GET /parceiros) | 200 com dados e paginacao; filtros nome e ativo |  | CT-? |
| RF-04 | Detalhar parceiro (GET /parceiros/{id}) | 200 com o parceiro|  | CT-? |
| RF-05 | Atualizar parceiro (PUT /parceiros/{id}) | 200 com o parceiro atualizado; se o CEP mudar, o endereço é consultado de novo | RN-P01, RN-P02, RN-P03, RN-P07 | CT-? |
| RF-06 | Ativar ou desativar parceiro (PATCH /parceiros/{id}) | 200 com o novo valor de ativo; aceita somente o campo ativo | RN-P05, RN-P06 | CT-? |
| RF-07 | Excluir parceiro (DELETE /parceiros/{id}) | 204 sem corpo | RN-P04 | CT-? |
### 5.2 Projetos
| ID | Descrição | Critério de aceite | Regras relacionadas | Verificação |
| --- | --- | --- | --- | --- |
| RF-08 | Cadastrar projeto (POST /projetos) | 201 com o projeto criado em rascunho | RN-J01, RN-J02 | CT-? |
| RF-09 | Listar projetos (GET /projetos) | 200 com dados e paginacao; filtros status e parceiro_id |  | CT-? |
| RF-10 | Detalhar projeto (GET /projetos/{id}) | 200 com o projeto |  | CT-? |
| RF-11 | Atualizar projeto (PUT /projetos/{id}) | 200 com o projeto atualizado, somente em rascunho | RN-J06, RN-J08 | CT-? |
| RF-12 | Alterar status do projeto (PATCH /projetos/{id}/status) | 200 com o novo status | RN-J03, RN-J04, RN-J05 | CT-? |
| RF-13 | Excluir projeto (DELETE /projetos/{id}) | 204 sem corpo, somente rascunho sem atividades | RN-J06, RN-J07 | CT-? |
| RF-14 | Consultar relatório do projeto (GET /projetos/{id}/relatorio) | 200 com contagens por status, horas previstas, horas realizadas e percentual_conclusao. Horas previstas somam atividades planejada e concluida; horas realizadas somam só concluida; percentual = realizadas ÷ previstas × 100, string com 2 casas, arredondado half-up, calculado só com inteiros; previstas = 0 retorna "0.00" | RN-A06 | CT-? |
| RF-15 | Publicar projeto (POST /projetos/{id}/publicacao) | 202 com evento_id, projeto_id e status pendente | RN-J08 | CT-? |
### 5.3 Atividades
| ID | Descrição | Critério de aceite | Regras relacionadas | Verificação |
| --- | --- | --- | --- | --- |
| RF-16 | Cadastrar atividade (POST /projetos/{id}/atividades) | 201 com a atividade criada em planejada | RN-A01, RN-J08 | CT-? |
| RF-17 | Listar atividades (GET /atividades) | 200 com dados e paginacao; filtros projeto_id, status, de e ate; ordenação por inicio e depois id |  | CT-? |
| RF-18 | Detalhar atividade (GET /atividades/{id}) | 200 com a atividade |  | CT-? |
| RF-19 | Atualizar atividade (PUT /atividades/{id}) | 200 com a atividade atualizada, somente em planejada | RN-A04, RN-A05 | CT-? |
| RF-20 | Concluir ou cancelar atividade (PATCH /atividades/{id}/status) | 200 com o novo status | RN-A02, RN-A03, RN-A04, RN-A05, RN-A07 | CT-? |
| RF-21 | Excluir atividade (DELETE /atividades/{id}) | 204 sem corpo, somente em planejada | RN-A04 | CT-? |
### 5.4 Saúde e integrações
| ID | Descrição | Critério de aceite | Regras relacionadas | Verificação |
| --- | --- | --- | --- | --- |
| RF-22 | Consultar evento (GET /integracoes/eventos/{evento_id}) | 200 com id, projeto, status, tentativas, timestamps e proxima_tentativa_em quando aplicável, sem expor segredo nem assinatura |  | CT-? |
| RF-23 | Processar a outbox e entregar os eventos | Comando documentado lê eventos pendentes, envia ao webhook com assinatura HMAC e timeout; marca enviado em 2xx; repete só rede, timeout, 429 e 5xx, até 3 tentativas; evento enviado nunca é reenviado |  | CT-? |
| RF-01 | Consultar a saúde da API (GET /saude) | 200 com {"status":"ok","versao":"1.0.0"}, sem consultar ViaCEP nem webhook |  | CT-? |


## 6. Regras de negócio
| ID | Regra | Resposta esperada | Requisitos relacionados |
| --- | --- | --- | --- |
| RN-P01 | Não pode haver e-mail duplicado considerando que eles são normalizados para minúsculas. Vale para POST e PUT, inclusive quando duas requisições chegam ao mesmo tempo: a unicidade é garantida pelo banco. | 409 + email_em_uso | RF-02, RF-05 |
| RN-P02 | O CEP é consultado no provedor na criação e quando muda no PUT. CEP fora do formato (diferente de 8 dígitos) é recusado antes da consulta. Se o provedor responder que o CEP não existe ou rejeitar o formato, a operação é recusada. | Formato inválido: 422 + validacao_falhou; inexistente no provedor: 422 + cep_invalido (ver AMB-04) | RF-02, RF-05 |
| RN-P03 | Se o provedor de CEP não responder a tempo, a conexão falhar, a resposta vier inválida ou com erro 5xx, a operação é recusada. | 503 + viacep_indisponivel | RF-02, RF-05 |
| RN-P04 | Um parceiro que tenha qualquer projeto vinculado, em qualquer status, não pode ser excluído. | 409 + parceiro_com_projetos | RF-07 |
| RN-P05 | Um parceiro com pelo menos um projeto `ativo` não pode ser desativado. | 409 + parceiro_com_projetos_ativos | RF-06 |
| RN-P06 | Projetos em `rascunho` ou `encerrado` não impedem a desativação do parceiro. | 200 | RF-06 |
| RN-P07 | Se a consulta de CEP falhar, nada é gravado: nem a criação do parceiro, nem qualquer parte da atualização. O endereço anterior é mantido. | conforme RN-P02/RN-P03 | RF-02, RF-05 |
| RN-J01 | Um projeto só pode ser criado para um parceiro existente. | 404 + parceiro_nao_encontrado | RF-08 |
| RN-J02 | Um parceiro inativo não aceita novos projetos. | 409 + parceiro_inativo | RF-08 |
| RN-J03 | As únicas transições de status permitidas são `rascunho → ativo` e `ativo → encerrado`. Qualquer outra, incluindo retroceder ou repetir o status atual, é recusada. | 409 + transicao_status_invalida | RF-12 |
| RN-J04 | Para ativar um projeto, o parceiro precisa estar ativo e o projeto precisa ter pelo menos uma atividade `planejada`. | Sem atividade planejada: 409 + projeto_sem_atividade_planejada; parceiro inativo: 409 + parceiro_inativo (ver AMB-02) | RF-12 |
| RN-J05 | Para encerrar um projeto, nenhuma atividade pode estar `planejada`. | 409 + projeto_com_atividades_planejadas | RF-12 |
| RN-J06 | Projetos `ativo` ou `encerrado` não podem ser editados pelo PUT nem excluídos. | 409 + projeto_nao_editavel | RF-11, RF-13 |
| RN-J07 | Um projeto em `rascunho` que tenha atividades não pode ser excluído. | 409 + projeto_com_atividades | RF-13 |
| RN-J08 | Um projeto `encerrado` é terminal: não aceita edição, novas atividades nem publicação. | Edição: 409 + projeto_nao_editavel; novas atividades e publicação: 409 + projeto_encerrado (ver AMB-01)| RF-11, RF-15, RF-16 |
| RN-A01 | Atividades só podem ser criadas em projetos `rascunho` ou `ativo`. | 409 + projeto_encerrado (ver AMB-01) | RF-16 |
| RN-A02 | Para concluir uma atividade é obrigatório informar `horas_realizadas_centesimos`. | 200; sem horas: 422 + validacao_falhou (ver AMB-03) | RF-20 |
| RN-A03 | Para cancelar uma atividade basta `{"status":"cancelada"}`; horas realizadas não são exigidas. | 200 | RF-20 |
| RN-A04 | A única mudança de status permitida é de `planejada` para `concluida` ou `cancelada`. Atividades concluídas ou canceladas são imutáveis. | 409 + atividade_finalizada | RF-19, RF-20, RF-21 |
| RN-A05 | Uma atividade concluída não pode ser cancelada nem editada. | 409 + atividade_finalizada | RF-19, RF-20 |
| RN-A06 | Atividades canceladas não entram na soma de horas previstas nem realizadas do relatório. | - | RF-14 |
| RN-A07 | As horas realizadas não podem passar de `HORAS_LIMITE_ATIVIDADE × 100` (800). | 422 + validacao_falhou | RF-20 |

## 7. Requisitos não funcionais
<!-- Qualidades: confiabilidade, segurança, observabilidade, portabilidade, desempenho...
     Cada um precisa de um critério MENSURÁVEL e de uma forma de verificar -->

## 8. Casos de uso
<!-- Para cada UC: ator · pré-condição · fluxo principal · fluxos alternativos/de erro ·
     pós-condição · requisitos cobertos -->

## 9. Critérios de aceite
<!-- Dado / Quando / Então — ou deixe junto de cada RF, mas escolha UM lugar -->

## 10. Ambiguidades e interpretações
| ID | Trecho ambíguo | Interpretação escolhida | Por quê | Verificação |
| --- | --- | --- | --- | --- |
| AMB-01 | RN-A01 e RN-J08 sem code para quando tenta criar atividade com projeto encerrado ou publicar projeto encerrado | Retornar status 409 e code projeto_encerrado | O status 409 porque é um conflito com o estado do projeto, não um campo inválido, como o 422. Não reaproveitei projeto_nao_editavel porque ele está definido para PUT e DELETE do próprio projeto | CT-? |
| AMB-02 | RN-J04 exige parceiro ativo e atividade planejada para ativar o projeto, mas só define code para quando falta atividade planejada | Parceiro inativo ao ativar retorna 409 + parceiro_inativo. Se as duas condições falharem juntas, o parceiro é verificado primeiro e sai parceiro_inativo | Responder projeto_sem_atividade_planejada quando o projeto tem atividade seria uma mensagem errada, e parceiro_inativo já existe na RN-J02. O parceiro vem primeiro porque a própria RN-J04 o cita antes, segue a mesma lógica da RN-J02 e, se ele estiver inativo, cadastrar atividade não resolveria nada | CT-? (incluir caso com as duas condições falhando) |
| AMB-03 | RN-A02 exige horas_realizadas_centesimos para concluir, mas não define a resposta quando o campo falta | Retornar status 422 e code validacao_falhou | É um campo obrigatório ausente na requisição, não um conflito com o estado da atividade | CT-? |
| AMB-04 | RN-P02 não define o code para CEP com formato inválido (diferente de 8 dígitos) | Formato inválido: 422 + validacao_falhou, sem consultar o provedor. cep_invalido só quando o provedor diz que o CEP não existe | Pela seção 15, validação de campos vem antes da consulta ao provedor, e evita chamar a ViaCEP sem necessidade | CT-? |
| AMB-05 | A seção 19 exige projeto ativo para publicar, mas não define o code para projeto em rascunho | Retornar status 409 e code projeto_nao_ativo. Projeto encerrado continua com projeto_encerrado (AMB-01) | O status 409 porque é um conflito com o estado do projeto, não um campo inválido. Criei um code novo em vez de reaproveitar transicao_status_invalida ou projeto_sem_atividade_planejada, porque publicar não é mudança de status e o problema não é falta de atividade. Mantive projeto_encerrado para o encerrado porque ele já está definido na AMB-01 e informa um motivo mais específico | CT-? |
| AMB-06 | A seção 18 não diz se o {id} faz parte da "mesma rota" | Que a rota é o caminho concreto: mesma chave em POST /projetos/7/atividades e /projetos/8/atividades é aceita nos dois | São operações diferentes, e o cliente não recebe 409 sem motivo | CT-? |
| AMB-07 | A seção 10.3 exige X-Correlation-ID em toda resposta, mas não diz se o valor enviado pelo cliente deve ser reaproveitado | Sempre gerar um novo ID no servidor, ignorando o enviado pelo cliente | O valor vindo do cliente não é confiável: pode ser enorme ou ter caracteres que bagunçam os logs. Gerando no servidor, formato e unicidade ficam garantidos sem validação extra. Limitação: não dá para rastrear uma requisição entre sistemas usando o ID de origem | CT-? |