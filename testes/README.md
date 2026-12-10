# Testes da Mesa 2.0 P0

Todos os testes de motor rodam no Chrome real (Playwright), contra o `index.html` desta branch, montado por `r7/build.py`
(o build só acrescenta ganchos de teste `window.__*`; o código de cálculo é o mesmo).

| Suíte | Cenários | Onde | O que verifica |
|---|---|---|---|
| Regressão original (`regressao70/`) | 70 | `05_TESTES_REGRESSAO.json` (30) + `11_TESTES_COMPLEMENTARES.json` (40), executados por `suite.js` via `unit2p0.py` | núcleo financeiro (valores e estados) |
| Rodada 3 | 23 | `rodada3.js` | previdência, IR, gates |
| Rodada 4 | 55 | `rodada4.js` | regras por ente, competências |
| Ficha 4 | 7 | `ficha4.js` | ficha de análise |
| Rodada 5 | 22 | `rodada5.js` | honorários, IR10/IR11, banco |
| Rodada 6 | 24 | `rodada6.js` | dois líquidos, painel, prescrição |
| **Total da regressão original** | **201** | | |
| Rodada 7 (inclui homologação: bases, BPC/LOAS, resultado único, simulação, IR10, natureza mista) | 60 | `rodada7.js` (entrada, esperado independente, produzido, estado, regras) | correções da rodada 7 + fix IR10 misto |
| Auditoria independente (ChatGPT) | 10 (11 na versão adaptada) | `r7/auditoria-independente-r7-original.js` e `-adaptada.js` | teste de unidade em Node (não é E2E) |
| Ponta a ponta com PDF | 26 | `r7/e2e_r7.py` | upload → cálculo → painel → tela → dossiê → PDF → bloqueio comercial |
| Aprovação e fila (isolada) | 6 | `r7/aprov7.py` | aprovação, invalidação, divergência |

`08_VALIDAR_FIXTURES.py` e `13_VALIDAR_COMPLEMENTARES.py` só conferem a aritmética dos arquivos JSON. **Não testam o motor.**
Erro de execução conta como falha; não há SKIP.

## Homologação financeira (`homologacao/`)

`homAB.py <pdf> <pasta>` sobe o PDF real no Chrome, registra o resultado **A** (só leitura automática) e, quando há complemento
documental simulado, o resultado **B**. Emite o parecer em PDF e o dossiê. **Os PDFs dos processos não são versionados**
(dados pessoais): ficam só no ambiente restrito de testes.
