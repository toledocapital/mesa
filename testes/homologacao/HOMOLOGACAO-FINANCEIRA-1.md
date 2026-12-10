# Mesa Toledo 2.0 — Homologação financeira, etapa 1 (04/12/2026)

Versão testada: rodada 7 (branch `mesa-2.0-p0`). Nenhuma alteração de cálculo foi feita para esta etapa. Não publicado em produção.

## Como os casos foram rodados

| Caso | Como entrou na Mesa |
|---|---|
| CASO-001 | **PDF real** (cálculo GERFIN, mov. 110), lido pela Mesa no navegador. |
| CASO-002, CASO-003, CASO-004, CASO-005, CASO-007, CASO-010 | **Os PDFs originais não estão neste ambiente.** Os valores do registro de casos reais (12_CASOS_REAIS_E_EVIDENCIAS, 02/12/2026) foram digitados na ficha, com a origem "documento" onde o registro indica documento. Isso testa o cálculo, mas **não testa a leitura do PDF**. |

Para concluir a homologação desses seis, preciso dos PDFs: Report01796040121283, Report01796046210791, Report01796049661660, Report01796050354317, Report01796127848831 e Report01796148094211.

## Resultado em uma tabela

"Valor de referência" = líquido registrado na conferência anterior. "Mesa" = líquido para negociação (o que sobra ao cessionário depois das retenções e do contrato do advogado).

| Caso | Valor de referência | Mesa | Confere? |
|---|---:|---:|---|
| CASO-001 | 7.739,97 (parcela líquida GERFIN) | 7.739,97 (líquido do requisitório) | **Sim**, todos os valores documentais |
| CASO-002 | 24.333,59 | 24.333,59 com saúde 0 informada · pendente sem ela | **Sim**, depois da saúde |
| CASO-003 | 8.643,10 | 8.643,10 | **Sim** |
| CASO-004 | 40.031,58 (hipótese 30%) | 40.031,58 | **Sim** |
| CASO-005 | 34.285,34 (hipótese 10%) | 34.285,34 | **Sim** |
| CASO-007 | 14.934,73 (hipótese 40%, IR 0) | **14.187,99** | **Não**: diferença de 746,74 (retenção de 3%) |
| CASO-010 | 29.267,60 | 29.267,60 com saúde 0 e destaque confirmado · pendente sem eles | **Sim**, depois das duas confirmações |

---

## 1. CASO-001 — Município de Goiânia, servidor ativo — PDF real

| Item | Valor | Estado | Fonte |
|---|---:|---|---|
| Bruto | 15.910,91 | confirmado no documento | GERFIN 12106388/2026, p. 1 |
| Previdência | 1.965,69 | confirmado no documento | GERFIN (Lei 8.095/02, LC 312/18 e 336/21) |
| IR | 0,00 | zero conciliado (não é isenção) | GERFIN: campo em branco; rubricas fecham o total de descontos |
| IMAS | 636,44 | confirmado no documento | GERFIN (Lei 8.095/2002) |
| Honorários destacados | 5.568,81 | confirmado no documento | GERFIN |
| Líquido do requisitório | **7.739,97** | confirmado no documento | GERFIN (parcela líquida) |
| Honorários contratuais remanescentes | — | pendente | destaque não confirmado como contrato inteiro |
| Líquido para negociação | — | pendente | depende do item anterior |

- **Regras:** leitura do GERFIN com conciliação centavo a centavo (bruto − descontos = depósito; depósito − honorários = líquido). Nenhuma alíquota calculada pela Mesa: os valores do documento prevalecem. H01 (honorários).
- **Pendências:**
  - confirmar se o destaque de 5.568,81 é o contrato inteiro;
  - data do trânsito;
  - **"CESSÃO DE CRÉDITO" no campo do interessado do GERFIN: cessão anterior (mov. 92). Compra do originário impedida.**
- **Resolução:** honorários e trânsito → colaboradora. Cessão anterior → Dr. Paulo.

## 2. CASO-002 — Estado de Goiás, servidor — ficha

| Item | Valor | Estado | Fonte |
|---|---:|---|---|
| Bruto | 37.009,34 | documento | RPV mov. 131 |
| Previdência | 5.273,88 | documento | RPV mov. 131 (GPREV) |
| IR | 0,00 | zero no documento (não prova isenção) | RPV mov. 131; RRA 15 |
| IPASGO | pendente → 0,00 | sem ela: pendente; com o líquido do ofício: zero | ofício: 37.009,34 − 5.273,88 = 31.735,46, sem retenção de saúde |
| Honorários destacados | 0 | sem destaque | requisição sem destaque |
| Honorários contratuais | 7.401,87 | informado (20% do bruto) | registro; contrato não anexado |
| Líquido do requisitório | 31.735,46 | calculado do documento | |
| Líquido para negociação | **24.333,59** | informado → calculado depois do contrato | |

- **Regras:** valores do documento (G04 não precisou ser usada); H01; Tema 55/STF (saúde não se presume).
- **Pendências:**
  - contrato de honorários;
  - trânsito em julgado e teto da RPV;
  - natureza da verba: o PDF pode não ter a sentença inteira.
- **Resolução:** saúde é automática com o PDF (o ofício fecha sem saúde). Contrato e trânsito → colaboradora.

## 3. CASO-003 — Município de Goiânia, servidora — ficha

| Item | Valor | Estado | Fonte |
|---|---:|---|---|
| Bruto | 13.150,65 | documento | mov. 70/90, p. 196–197 |
| Previdência | 1.683,04 | documento | idem |
| IR | 194,38 | documento | idem; RRA 4 |
| IMAS | 0,00 | zero no documento | mov. 33, p. 116: IMAS descredenciada no período |
| Honorários contratuais | 2.630,13 | informado (20%) | registro |
| Líquido do requisitório | 11.273,23 | calculado do documento | |
| Líquido para negociação | **8.643,10** | calculado (depois do contrato) | |

- **Regras:** valores do documento; H01. Não desconta IMAS automaticamente.
- **Pendências:** contrato de honorários e trânsito.
- **Resolução:** colaboradora. Com o contrato registrado no painel, os campos financeiros ficam sem falha (testado).

## 4. CASO-004 — INSS (competência delegada), auxílio-acidente — ficha

| Item | Valor | Estado | Fonte |
|---|---:|---|---|
| Bruto | 57.187,97 | documento | mov. 74 |
| Previdência | 0,00 | estimado | benefício do RGPS: não há contribuição |
| IR | 0,00 | estimado | IR10: auxílio-acidente isento (Lei 8.541/1992, art. 48) |
| Saúde | 0,00 | estimado | não é servidor |
| Honorários contratuais | 17.156,39 | informado (30%, hipótese) | mov. 59 autoriza reserva condicionada a contrato |
| Líquido para negociação | **40.031,58** | informado | |

- **Regras:** IR10 (fundamento conferido; fórmula, integração e uso comercial ainda não aprovados).
- **Pendências:**
  - contrato de honorários (não presumir);
  - declaração de isenção do cedente ao banco;
  - sem os meses do RRA não dá para medir o risco de retenção.
  - A sucumbência (5.718,80) e o alvará do perito (2.064,97) são separados e não descontam do autor.
- **Resolução:** contrato e declaração → colaboradora. Aprovar a IR10 nos quatro níveis → Dr. Paulo (vale para todos os auxílios).

## 5. CASO-005 — INSS, auxílio-acidente — ficha

| Item | Valor | Estado | Fonte |
|---|---:|---|---|
| Bruto | 38.094,82 | documento | RPV mov. 64, p. 127 (43 + 2 parcelas) |
| Previdência | 0,00 | estimado | RGPS |
| IR | 0,00 | estimado | IR10 |
| Saúde | 0,00 | estimado | não é servidora |
| Honorários contratuais | 3.809,48 | informado (10%, a confirmar) | registro |
| Líquido para negociação | **34.285,34** | informado | |

- **Regras:** IR10. A reserva de 3% (1.142,84) é só simulação de risco bancário, não imposto devido.
- **Pendências:** contrato de 10%; declaração de isenção. A sucumbência (3.809,48) é separada.
- **Resolução:** igual ao caso 4.

## 6. CASO-007 — INSS, BPC/LOAS — ficha — **DIVERGÊNCIA**

| Item | Valor | Estado | Fonte |
|---|---:|---|---|
| Bruto | 24.891,21 | documento | mov. 109, p. 242 |
| Previdência | 0,00 | estimado | benefício assistencial |
| IR | **746,74** | estimado | Mesa: retenção de 3% (Lei 10.833/2003, art. 27) |
| Saúde | 0,00 | estimado | |
| Honorários contratuais | 9.956,48 | informado (40%) | registro |
| Líquido para negociação | **14.187,99** | informado | referência: 14.934,73 |

- **Por que difere:** a Mesa não tem regra de isenção para o BPC/LOAS. Por isso trata o pagamento federal com a retenção de 3% e a desconta. O registro de 02/12 esperava IR zero, mas também alerta para "evitar afirmar isenção universal".
- **Decisão necessária (regra geral, não deste caso):** se o BPC/LOAS deve ser tratado como os auxílios (sem desconto, com risco de retenção bancária à parte) ou com a retenção de 3% como hoje. Não alterei o código: depende do fundamento que o senhor aprovar.
- **Outras pendências:** contrato de 40%; RRA 20 × 16 competências; citação divergente; juros em período incompatível (registro anterior). A sucumbência (2.489,13) é separada.
- **Resolução:** IR → Dr. Paulo (regra geral). Contrato → colaboradora.

## 7. CASO-010 — Estado de Goiás, professora temporária (RGPS) — ficha

| Item | Valor | Estado | Fonte |
|---|---:|---|---|
| Bruto | 46.822,41 | documento | homologação mov. 94; RPV mov. 119 |
| Previdência (INSS) | 3.508,09 | documento | idem |
| IR | 0,00 | zero no documento | RRA 55 |
| IPASGO | pendente → 0,00 | sem ela: pendente | temporária: adesão a confirmar |
| Honorários destacados | 14.046,72 | documento (30%) | RPV; honorários cedidos ao FIDC (mov. 109) |
| Honorários remanescentes | pendente → 0,00 | depois de confirmar que o destaque é o contrato inteiro | |
| Líquido do requisitório | 29.267,60 | calculado do documento | |
| Líquido para negociação | **29.267,60** | depois das duas confirmações | |

- **Regras:** valores do documento; H01 (destaque parcial); Tema 55/STF (saúde).
- **Pendências:**
  - saúde (contracheque);
  - destaque = contrato inteiro;
  - honorários já cedidos ao FIDC: não comprar a parcela do escritório;
  - jornada de março/2022 e reflexos (registro anterior).
- **Resolução:** saúde e contrato → colaboradora. Cessão dos honorários → Dr. Paulo (não bloqueia o principal).

---

## Conclusões

1. **Nos 6 casos com dados documentais ou contrato informado, a Mesa chegou ao mesmo líquido da conferência manual.** Isso não depende de regra aprovada: os valores vêm do documento e as fórmulas são aritmética simples (bruto − retenções − honorários).
2. **Um caso diverge (CASO-007):** o tratamento de IR do BPC/LOAS precisa de decisão jurídica. É regra geral, não ajuste de caso.
3. **O que impede o VERDE hoje:**
   - documentos que a colaboradora resolve no painel (contrato, saúde, trânsito);
   - nos benefícios do INSS, a aprovação da IR10 nos quatro níveis.

   Nos casos com valores do documento, ao registrar o contrato no painel não sobra nenhuma falha financeira (testado em CASO-003, CASO-002 e CASO-010).
4. **Leitura dos PDFs:** comprovada só em CASO-001. Os outros seis precisam dos PDFs originais.

## LGPD

Os nomes dos credores foram trocados por CASO-nnn nos arquivos de teste e no banco legislativo (que citava casos de teste). Os números de processo também ficaram fora dos scripts. O histórico do Git não foi alterado. A correspondência CASO ↔ processo fica fora do repositório.
