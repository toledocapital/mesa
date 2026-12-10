# IR10 — Isenção do auxílio-doença e do auxílio-acidente: material para a validação

**Versão:** build `r7-hom3-2026-12-10`, branch `mesa-2.0-p0` · **Situação no banco:** fundamento conferido; fórmula, integração documental e uso comercial **não aprovados**.

**Fundamento:** Lei 8.541/1992, art. 48 (redação da Lei 9.250/1995): são isentos o auxílio-doença e o auxílio-acidente pagos pela previdência oficial.

## 1. Fórmula efetivamente executada

### 1.1 Identificação da espécie

Função `especieBeneficio(fonte)`. A fonte é a espécie ou o assunto da requisição, do cálculo do INSS e o dispositivo da sentença ("implantar o benefício …"). Ementas citadas não entram.

| Sinal no documento | Espécie |
|---|---|
| código 36 ou 94, ou "auxílio-acidente" | auxílio-acidente → **isenta** |
| código 31 ou 91, "auxílio-doença" ou "incapacidade temporária" | auxílio-doença → **isenta** |
| código 32 ou 92, ou "aposentadoria por invalidez/incapacidade" | aposentadoria por incapacidade permanente → **não isenta** |
| "aposentadoria" (outras) | aposentadoria → não isenta |
| código 21 ou "pensão por morte" | pensão por morte → não isenta |
| "salário-maternidade" | não isenta |
| "benefício assistencial", "LOAS", "BPC", códigos 87/88 | BPC/LOAS → **não isenta** (tratamento próprio, sem presunção de isenção) |

- **Isenção** só quando há **uma única espécie** e ela é auxílio-doença ou auxílio-acidente.
- **Natureza mista:** espécie isenta mais espécie tributável no mesmo crédito (exemplo: auxílio-doença convertido em aposentadoria) → `beneficioMisto` → **IR pendente** até separar o valor de cada parcela. A isenção nunca vale para o crédito inteiro.

### 1.2 Cálculo

| Situação | IR adotado | Risco de retenção bancária (mostrado à parte) |
|---|---|---|
| INSS, Justiça Federal ou competência delegada (requisição ao TRF), espécie isenta | **0,00** (isenção legal) | RPV com RRA: o maior entre o cenário A (RRA dos anos anteriores + 3% do ano corrente) e o cenário B (RRA do total). Sem os dados da requisição: RRA de (bruto − previdência) pelos meses. |
| INSS, competência originária da Justiça Estadual (ação acidentária paga pelo Projudi), espécie isenta | **0,00** | Não há retenção de 3%: o art. 27 da Lei 10.833/2003 só vale para pagamentos da Justiça Federal. Risco = RRA pela tabela. |
| Natureza mista | pendente | — |
| Espécie não isenta | IR pelo RRA (tabela × meses; art. 35 da Res. CJF 983 em RPV federal) | — |

- **Isenção legal ≠ retenção dispensada.** O banco só deixa de reter com a declaração de isenção do beneficiário (Res. CJF 983/2026, arts. 33 e 34). Sem ela, retém em nome do cedente, que recupera na declaração anual, e não o cessionário.
- Por isso o IR adotado é zero, e o risco aparece como pendência para a colaboradora obter a declaração antes do saque.
- **Estado:** o IR fica **ESTIMADO** enquanto a IR10 não tiver os quatro níveis, e o líquido não libera preço.
- **Não se estende** à aposentadoria por incapacidade permanente, ao BPC/LOAS, à pensão ou ao salário-maternidade (testes negativos abaixo).

## 2. Testes

### 2.1 Identificação documental (rodada 7: IR10-7a a 7i)

| Teste | Texto | Esperado | Resultado |
|---|---|---|---|
| 7a | "94 - AUXÍLIO-ACIDENTE PREVIDENCIÁRIO" | isento | ✔ |
| 7b | "31 - AUXÍLIO-DOENÇA PREVIDENCIÁRIO" | isento | ✔ |
| 7c | "benefício por incapacidade temporária" | isento (auxílio-doença) | ✔ |
| 7d | "32 - APOSENTADORIA POR INVALIDEZ" | não isento | ✔ |
| 7e | "aposentadoria por incapacidade permanente" | não isento | ✔ |
| 7f | "21 - PENSÃO POR MORTE" | não isento | ✔ |
| 7g | "BENEFÍCIO ASSISTENCIAL (ART. 203,V CF/88)" | não isento | ✔ |
| 7h | "salário-maternidade" | não isento | ✔ |
| 7i | "auxílio-doença \| aposentadoria por invalidez" | misto, sem isenção | ✔ |

### 2.2 Cálculo (rodadas 5 e 7)

| Teste | Situação | Resultado |
|---|---|---|
| IR10-1 (r5) | auxílio-doença, espécie única | isento; isenção separada da retenção ✔ |
| IR10-2 (r5) | auxílio-doença + aposentadoria | IR pendente ✔ |
| IR10-3 (r5) | aposentadoria, 24 meses | RRA pela tabela ✔ |
| IR10-4 (r5/r6) | isenção sem a regra aprovada | ESTIMADO; sem risco quando a tabela daria zero ✔ |
| IR10-7j (r7) | auxílio-acidente, 45 meses | IR 0, IR10, ESTIMADO ✔ |
| IR10-7k (r7) | aposentadoria por incapacidade permanente | sem IR10 ✔ |

### 2.3 PDFs reais (só upload, sem intervenção)

| Caso | Espécie lida | Via | IR adotado | Risco bancário | Observação |
|---|---|---|---|---|---|
| CASO-004 | auxílio-acidente (espécie única) | competência originária estadual (Projudi), RRA 61 meses | 0,00 (estimado) | zero (a tabela daria zero) | sem 3% (não é Justiça Federal) |
| CASO-005 | auxílio-acidente (espécie única) | competência delegada; requisição TRF: 43 meses / R$ 36.428,60 + 2 meses / R$ 1.666,22 | 0,00 (estimado) | **R$ 49,99** sem a declaração de isenção | pendência: obter a declaração antes do saque |

## 3. O que falta para a aprovação

- **Fórmula:** a decidir pelo senhor, com base nas seções 1 e 2.
- **Integração documental:** a espécie foi lida corretamente nos dois PDFs reais. Ainda não houve teste com requisição de natureza mista real.
- **Autorização comercial:** depende das duas anteriores.
