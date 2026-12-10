# Mesa 2.0 P0 — Rodada 7 (ambiente de testes)

Data: 04/12/2026 · Base: rodada 6 (commit 74bda97) + monitoramento legislativo (7706bf3) · Opção B.
**Não publicado em produção.** A branch `main`, a produção (a5c2cc7), a fila compartilhada e a branch do monitoramento não foram alteradas. Nenhuma regra foi aprovada. Nenhuma proposta comercial é liberada automaticamente.

---

## 1. Resultado em uma tabela

| Bateria | Resultado |
|---|---|
| 201 testes originais (unit2p0 70, rodada3 23, rodada4 55, ficha4 7, rodada5 22, rodada6 24) | **201/201** (3 adaptações registradas no item 4) |
| Auditoria independente do ChatGPT — arquivo original, sem alteração | **9/10** (o teste 4 contradiz o teste 3; ver item 4) |
| Auditoria independente — versão adaptada (teste 4 desdobrado) | **11/11** |
| Suíte nova da rodada 7 (entrada, esperado independente, produzido, estado, regras) | **33/33** |
| Ponta a ponta no navegador, partindo do upload do PDF (5 PDFs reais: cálculo, painel, tela, dossiê, parecer em PDF, bloqueio comercial) | **26/26** |
| Fluxo de aprovação com confirmação da equipe (aprov7) | **6/6** |
| Integração (6 ofícios sintéticos): tela = dossiê = PDF, hash, selo "NÃO AUTORIZADO" | **6/6** |
| Cenários A × B na tela, no dossiê e no PDF (e2e_ab) | ok |
| 26 PDFs reais | 0 erro; 21 AMARELO, 5 VERMELHO, **0 VERDE** (eram 4 VERDE; ver item 5) |
| 14 PDFs cegos | 0 erro; 13 AMARELO, 1 VERMELHO, 0 VERDE |
| Diagnóstico (21 casos) | 21 AMARELO |

Nenhum teste foi marcado como SKIP: erro de execução conta como falha.

---

## 2. As 16 correções

| # | Correção | Situação |
|---|---|---|
| 1 | Previdência de aposentado/pensionista com provento original | **Feito.** Fórmula diferencial por competência: alíquota × [máx(0; provento + diferença − piso) − máx(0; provento − piso)]. Sem o provento, só estimativa. Ex.: provento 5.000 + diferença 1.000 (Estado, 2025) = 142,50; provento 2.500 + 1.000 = 71,25. |
| 2 | Valor real de cada competência; média nunca vira valor validado | **Feito.** Novo motor com 5 saídas: POR_COMPETENCIA, DIFERENCIAL, ESTIMATIVA_PARCIAL, ESTIMATIVA_MEDIA, SEM_LEI. `prev` só existe no cálculo exato; o rateio fica em `estimativa`, sempre ESTIMADO. |
| 3 | Competências extraídas da memória de cálculo | **Feito em parte.** Leitor da memória da CUC/TJGO (linha a linha: competência, regime, remuneração, previdência em folha, base, previdência a pagar) e conciliação linha a linha com a regra. A equipe também pode informar no painel (`MM/AAAA; diferença; provento; retida`). Ver pendência 1. |
| 4 | Identificação cumulativa das regras | **Feito.** Cada linha de alíquota do banco carrega a sua regra; G05 soma-se a G04 (inativo estadual desde 2022); M03 soma-se a M01/M02 (antes substituía). |
| 5 | Bases separadas | **Feito.** `bases = {ir, previdencia, saude, honorarios}`; novo campo "Parcela sem incidência previdenciária". Saúde fica sem base até a lei do IPASGO/IMAS ser conferida. |
| 6 | IR sem tabela registrada nunca é zero | **Feito.** `irRRA` devolve `ir = null` e uma projeção separada pela última tabela, marcada como projeção. |
| 7 | Sem meses do RRA não presume 1 mês | **Feito.** `ir = null`, pendência "meses". |
| 8 | Tabela pelo ano do recebimento; definitivo × projeção | **Feito.** Campo renomeado para "Ano efetivo ou previsto do recebimento". Sem ele, previsão automática pela modalidade (RPV: expedição + 2 meses; precatório: regra do 1º/02, CF art. 100 §5º). Ano sem tabela → ESTIMADO com pendência. |
| 9 | Cenários do art. 35 da Res. CJF 983 só para RPV | **Feito.** Precatório federal sai dos cenários A/B. Sem "parcelas do exercício corrente" na requisição, o cenário B fica incompleto (não usa zero meses); o leitor passou a distinguir campo ausente de zero. |
| 10 | Modalidade da requisição vigente prevalece sobre o valor | **Feito.** Lê o movimento "Requisição de Pequeno Valor Expedida" / "Precatório Expedido" (o mais recente; ignora decisões que só mandam expedir). Divergência com o valor vira risco MÉDIO. Lida em 22 dos 40 PDFs. |
| 11 | Honorários parcialmente destacados | **Feito.** Campos novos: valor total contratado, já pago, dispensado e "o destaque corresponde ao contrato inteiro?". Saldo = contratado − destacado − pago − dispensado; contrato sobre o líquido calculado sobre o líquido antes do destaque. Destaque sem contrato conhecido → saldo **PENDENTE**, não zero. |
| 12 | Banco central como fonte única | **Feito.** `BANCO_LEGIS.tabelas` alimenta PREV_LEI (todas as linhas de alíquota), IR_TAB, IR_FAIXAS (derivada), RGPS_TAB e TETO_RGPS. Arquivo `regras/tabelas.json`. Nenhuma alíquota literal sobrou no motor. |
| 13 | Quatro níveis de validação | **Feito.** Cada uma das 55 regras tem `fundamento_conferido`, `formula_validada`, `integracao_documental`, `autorizada_comercial`. `regraAprovada()` exige os quatro. Hoje: 14 com fundamento conferido, **0 autorizadas**. |
| 14 | Regra aprovada não valida estimativa | **Feito e testado** (BANCO7-03): com M01 e M02 marcadas nos quatro níveis só no teste, a previdência sem valores por competência continua ESTIMADO; com os valores vira CALCULADO_POSITIVO. |
| 15 | Res. CJF 995/2026 | **Integrado em parte.** Riscos novos: requisição federal sem data do trânsito dos embargos/impugnação nem do decurso → devolução (arts. 9º, XVII, e 14, parágrafo único); decurso informado havendo impugnação → ALTO (art. 9º, §3º); cumprimento provisório → ALTO (art. 15). Ver pendência 3. |
| 16 | Produção, fila e monitoramento preservados | **Feito.** Só a branch `mesa-2.0-p0` e o artefato de testes mudaram. |

Defeito antigo encontrado nos testes: nos casos lidos pelo GERFIN o campo "honorários contratuais remanescentes" não era calculado e aparecia como falha. Corrigido (o mesmo cálculo serve aos dois caminhos).

---

## 3. Decisões legislativas aplicadas

IR10 (auxílio-doença e auxílio-acidente), IR06 (Tema 808) e IR12 (STJ Temas 121 e 881, nos seus limites) estão com **fundamento conferido = SIM**. Fórmula, integração documental e uso comercial continuam **NÃO** para todas as regras, como o senhor determinou.

---

## 4. Testes alterados (com justificativa)

1. **rodada3 (9 chamadas) e rodada4 (função RP):** chamavam o motor sem os valores por competência e liam `prev`. Pela correção 2 isso agora é `null`. Os testes passaram a informar explicitamente os mesmos valores que já supunham (crédito dividido igualmente; provento 0 no caso do inativo, que é a premissa da fórmula antiga). **Os valores esperados não mudaram.** A versão anterior está guardada (`rodada3.r6.js`, `rodada4.r6.js`).
2. **HON6-5 (rodada 6):** esperava saldo zero com destaque de 4.000 sem contrato conhecido. A correção 11 manda o contrário (saldo pendente, não zero). O teste agora exige: sem confirmação → PENDENTE e líquido para negociação desconhecido; com a confirmação "destaque = contrato inteiro" → saldo 0 e negociável 16.000 (a expectativa original).
3. **Auditoria do ChatGPT, teste 4:** exigia 1.510 numa chamada sem os valores — a mesma chamada que o teste 3 exige que dê `null`. Os dois não passam juntos. Na versão adaptada: sem valores → `prev = null` e estimativa 1.375 (5.500 × 11% + 5.500 × 14%); o 1.510 é conferido ponta a ponta (PREV7-01: campo preenchido → 1.000 × 11% + 10.000 × 14% = 1.510,00). O arquivo original também foi executado sem alteração (9/10).

---

## 5. PDFs reais: o que mudou

Os 4 casos que eram VERDE ficaram AMARELO, por travas novas — nenhuma trava foi afrouxada:

- **4 casos:** honorários destacados no requisitório sem confirmação de que o destaque cobre o contrato inteiro → saldo do advogado pendente (correção 11). A equipe resolve no painel com o contrato e o responsável.
- **2 desses 4:** IR calculado pela tabela, mas a regra IR02 ainda não tem os quatro níveis → ESTIMADO (correções 13 e 14). Volta a valer quando o senhor aprovar a IR02 nos quatro níveis.

Previdência: os 7 casos do Estado e de Goiânia sem competências separadas mantêm o mesmo número, agora marcado como "estimativa", com a tarefa de informar as competências no painel.

Memória da CUC lida em 9 dos 40 PDFs (320 linhas no total, regimes "INSS" e "Sem Inc"). Conciliação linha a linha: todas as linhas "Sem Inc" conferem (zero); em um caso, 24 linhas do INSS conferem e 10 não têm tabela; nos demais, as competências são anteriores a 2019, sem tabela do RGPS cadastrada. **Nenhuma divergência encontrada.**

Res. CJF 995: o campo "Data do Decurso de Prazo" foi lido em 7 PDFs; nenhum caso federal disparou risco.

---

## 6. Pendências

1. **Base da previdência a partir da memória da CUC.** Para o RPPS, a Mesa usa o "principal corrigido" de cada linha (sem juros). Nenhum PDF de teste tem linhas "At."/"In." (RPPS), então esse caminho só foi testado com dados sintéticos. Precisa da sua validação da fórmula (se juros/SELIC entram na base do RPPS) antes de marcar "fórmula validada".
2. Tabela do RGPS antes de 2019: sem ela, as linhas antigas do INSS não são conciliadas.
3. Res. CJF 995/2026: o texto lido (Atlas Público) é parcial; não achei alteração nos arts. 32 a 37. Falta conferir no DOU/CJF.
4. IR de anos sem tabela (2027 em diante): só projeção até a tabela nova ser cadastrada no banco.
5. Saúde (IPASGO/IMAS): sem lei conferida, sem base.
6. Aprovação individual das regras, agora em quatro colunas por regra (planilha "Tabela de aprovação").

---

## 7. Entregas

1. HTML de testes (faixa "rodada 7") — artefato de testes republicado.
2. `banco-legislativo.json` (55 regras com os quatro níveis + tabelas) e `tabelas.json`.
3. `Matriz-55-regras-r7.xlsx` (abas: Para aprovação, Regras, Tabelas — fonte única).
4. `Tabela-aprovacao-14-regras-r7.xlsx` (uma linha por regra; colunas de decisão por nível).
5. Scripts de teste em `testes/` e `testes/r7/` (incluindo a auditoria original e a adaptada).
6. Resultados em `testes/r7/resultados/`.
7. Este relatório.
8. Commit na branch `mesa-2.0-p0`.

---

## 8. Complemento (04/12/2026): os 70 cenários e a matriz

**Os 70 cenários já estavam na contagem de 201.** A suíte `unit2p0` (70 testes) é exatamente `05_TESTES_REGRESSAO.json` (30) + `11_TESTES_COMPLEMENTARES.json` (40): os arquivos do pacote recebido hoje são idênticos byte a byte aos que eu usava desde 02/12. Eles rodam no Chrome real, contra o motor da Mesa (não só a aritmética do JSON): **70/70**. A soma correta é 70 + 131 (rodadas 3–6 e ficha) = 201.

O que faltava era guardar esses arquivos no GitHub. Agora estão em `testes/regressao70/` com o runner, e `testes/README.md` lista todas as suítes.

Duplicidade: os 70 têm IDs únicos e nenhuma entrada repetida. Alguns usam o mesmo valor bruto redondo de testes das rodadas 3–6 (R$ 10.000, R$ 20.000), mas são cenários diferentes.

Os scripts `08_VALIDAR_FIXTURES.py` e `13_VALIDAR_COMPLEMENTARES.py` foram executados à parte (4 e 12 fixtures com a aritmética conferida). Eles não testam o motor e não entram na contagem.

Os 10 testes independentes do pacote são o mesmo arquivo já executado nesta rodada: 9/10 no original e 11/11 na versão adaptada.

**Matriz legislativa.** A `TABELA-APROVACAO.md` e a `MATRIZ-58-REGRAS.md` criticadas vieram do outro projeto e não foram usadas aqui. O banco deste projeto tem 55 regras: 14 conferidas, 6 conferidas em parte, 35 bloqueadas, 0 autorizadas. Todas as 14 conferidas têm a fonte oficial registrada. A nova `Tabela-aprovacao-55-regras-r7.xlsx` é gerada direto do banco, sem marcar nada automaticamente, com uma coluna para cada um dos quatro níveis e colunas de decisão para o senhor.

Commit: `26a0e1f` (branch `mesa-2.0-p0`; a `main` continua em `1debe49`).
