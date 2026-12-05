# Especificação 

## 1. Contexto e objetivo
Hoje o cadastro de parceiros, o acompanhamento dos projetos e o registro de atividades, da iniciativa Conecta Comunidade, são feitos por planilhas separadas, gerando informações inconsistentes e desatualizadas, duplicidade, e falta de confiança. Essa versão corrige esses problemas, cadastrando os parceiros com consulta de CEP, administrando os projetos e atividades, produzindo relatórios e publicando eventos em um webhook.

## 2. Escopo
### 2.1 Dentro do escopo
- 
### 2.2 Fora do escopo
- Frontend

## 3. Convenções e rastreabilidade
<!-- Quais prefixos de ID existem? Como numera? Como um requisito chega ao teste e ao PR?
     Onde fica a matriz de rastreabilidade (qual arquivo)? -->

## 4. Atores

## 5. Requisitos funcionais
<!-- Por recurso. Cada item: ID · descrição · critério de aceite · verificação (CT-xx) -->
### 5.1 <Recurso A>
### 5.2 <Recurso B>
### 5.3 ...


## 6. Regras de negócio
<!-- ID · regra · resposta esperada (status + code) · requisito(s) relacionado(s) -->
| ID | Regra | Resposta esperada | Requisitos relacionados |
| --- | --- | --- | --- |
| RN-P01 | Não pode haver e-mail duplicado considerando que eles são normalizados para minúsculas. Vale para POST e PUT, inclusive quando duas requisições chegam ao mesmo tempo: a unicidade é garantida pelo banco. | 409 + email_em_uso |  |
| RN-P02 | O CEP é consultado no provedor na criação e quando muda no PUT. CEP fora do formato (diferente de 8 dígitos) é recusado antes da consulta. Se o provedor responder que o CEP não existe ou rejeitar o formato, a operação é recusada. | Formato inválido: 422 + validacao_falhou; inexistente no provedor: 422 + cep_invalido (ver AMB-04) |  |
| RN-P03 | Se o provedor de CEP não responder a tempo, a conexão falhar, a resposta vier inválida ou com erro 5xx, a operação é recusada. | 503 + viacep_indisponivel |  |
| RN-P04 | Um parceiro que tenha qualquer projeto vinculado, em qualquer status, não pode ser excluído. | 409 + parceiro_com_projetos |  |
| RN-P05 | Um parceiro com pelo menos um projeto `ativo` não pode ser desativado. | 409 + parceiro_com_projetos_ativos | |
| RN-P06 | Projetos em `rascunho` ou `encerrado` não impedem a desativação do parceiro. | 200 |  |
| RN-P07 | Se a consulta de CEP falhar, nada é gravado: nem a criação do parceiro, nem qualquer parte da atualização. O endereço anterior é mantido. | conforme RN-P02/RN-P03 |  |
| RN-J01 | Um projeto só pode ser criado para um parceiro existente. | 404 + parceiro_nao_encontrado |  |
| RN-J02 | Um parceiro inativo não aceita novos projetos. | 409 + parceiro_inativo |  |
| RN-J03 | As únicas transições de status permitidas são `rascunho → ativo` e `ativo → encerrado`. Qualquer outra, incluindo retroceder ou repetir o status atual, é recusada. | 409 + transicao_status_invalida |  |
| RN-J04 | Para ativar um projeto, o parceiro precisa estar ativo e o projeto precisa ter pelo menos uma atividade `planejada`. | Sem atividade planejada: 409 + projeto_sem_atividade_planejada; parceiro inativo: 409 + parceiro_inativo (ver AMB-02) |  |
| RN-J05 | Para encerrar um projeto, nenhuma atividade pode estar `planejada`. | 409 + projeto_com_atividades_planejadas |  |
| RN-J06 | Projetos `ativo` ou `encerrado` não podem ser editados pelo PUT nem excluídos. | 409 + projeto_nao_editavel |  |
| RN-J07 | Um projeto em `rascunho` que tenha atividades não pode ser excluído. | 409 + projeto_com_atividades | |
| RN-J08 | Um projeto `encerrado` é terminal: não aceita edição, novas atividades nem publicação. | Edição: 409 + projeto_nao_editavel; novas atividades e publicação: 409 + projeto_encerrado (ver AMB-01)|  |
| RN-A01 | Atividades só podem ser criadas em projetos `rascunho` ou `ativo`. | 409 + projeto_encerrado (ver AMB-01) |  |
| RN-A02 | Para concluir uma atividade é obrigatório informar `horas_realizadas_centesimos`. | 200; sem horas: 422 + validacao_falhou (ver AMB-03) |  |
| RN-A03 | Para cancelar uma atividade basta `{"status":"cancelada"}`; horas realizadas não são exigidas. | 200 |  |
| RN-A04 | A única mudança de status permitida é de `planejada` para `concluida` ou `cancelada`. Atividades concluídas ou canceladas são imutáveis. | 409 + atividade_finalizada |  |
| RN-A05 | Uma atividade concluída não pode ser cancelada nem editada. | 409 + atividade_finalizada | |
| RN-A06 | Atividades canceladas não entram na soma de horas previstas nem realizadas do relatório. | - |  |
| RN-A07 | As horas realizadas não podem passar de `HORAS_LIMITE_ATIVIDADE × 100` (800). | 422 + validacao_falhou |  |

## 7. Requisitos não funcionais
<!-- Qualidades: confiabilidade, segurança, observabilidade, portabilidade, desempenho...
     Cada um precisa de um critério MENSURÁVEL e de uma forma de verificar -->

## 8. Casos de uso
<!-- Para cada UC: ator · pré-condição · fluxo principal · fluxos alternativos/de erro ·
     pós-condição · requisitos cobertos -->

## 9. Critérios de aceite
<!-- Dado / Quando / Então — ou deixe junto de cada RF, mas escolha UM lugar -->

## 10. Ambiguidades e interpretações
<!-- ID · trecho ambíguo · interpretação escolhida · por quê · teste que a verifica -->

| ID | Trecho ambíguo | Interpretação escolhida | Por quê | Verificação |
| --- | --- | --- | --- | --- |
| AMB-01 | RN-A01 e RN-J08 sem code para quando tenta criar atividade com projeto encerrado ou publicar projeto encerrado | Retornar status 409 e code projeto_encerrado | O status 409 porque é um conflito com o estado do projeto, não um campo inválido, como o 422. Não reaproveitei projeto_nao_editavel porque ele está definido para PUT e DELETE do próprio projeto | CT-? |
| AMB-02 | RN-J04 exige parceiro ativo e atividade planejada para ativar o projeto, mas só define code para quando falta atividade planejada | Parceiro inativo ao ativar retorna 409 + parceiro_inativo. Se as duas condições falharem juntas, o parceiro é verificado primeiro e sai parceiro_inativo | Responder projeto_sem_atividade_planejada quando o projeto tem atividade seria uma mensagem errada, e parceiro_inativo já existe na RN-J02. O parceiro vem primeiro porque a própria RN-J04 o cita antes, segue a mesma lógica da RN-J02 e, se ele estiver inativo, cadastrar atividade não resolveria nada | CT-? (incluir caso com as duas condições falhando) |
| AMB-03 | RN-A02 exige horas_realizadas_centesimos para concluir, mas não define a resposta quando o campo falta | Retornar status 422 e code validacao_falhou | É um campo obrigatório ausente na requisição, não um conflito com o estado da atividade | CT-? |
| AMB-04 | RN-P02 não define o code para CEP com formato inválido (diferente de 8 dígitos) | Formato inválido: 422 + validacao_falhou, sem consultar o provedor. cep_invalido só quando o provedor diz que o CEP não existe | Pela seção 15, validação de campos vem antes da consulta ao provedor, e evita chamar a ViaCEP sem necessidade | CT-? |
| AMB-05 | A seção 19 exige projeto ativo para publicar, mas não define o code para projeto em rascunho | Retornar status 409 e code projeto_nao_ativo. Projeto encerrado continua com projeto_encerrado (AMB-01) | O status 409 porque é um conflito com o estado do projeto, não um campo inválido. Criei um code novo em vez de reaproveitar transicao_status_invalida ou projeto_sem_atividade_planejada, porque publicar não é mudança de status e o problema não é falta de atividade. Mantive projeto_encerrado para o encerrado porque ele já está definido na AMB-01 e informa um motivo mais específico | CT-? |

## 11. Glossário
<!-- Termos do domínio com significado preciso -->


