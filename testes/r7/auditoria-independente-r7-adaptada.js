/* Diagnóstico independente: execute node auditoria-independente-r7.js Mesa-2.0-P0.html
 * Extrai o motor real do HTML, sem executar a interface, sem rede e sem alterar arquivos.
 * Não substitui testes de navegador/PDF. Casos financeiros são fixtures sintéticas.
 */
const fs = require('fs'), vm = require('vm');
const h = fs.readFileSync(process.argv[2] || 'Mesa-2.0-P0.html','utf8');
const trecho=(a,b)=>{const i=h.indexOf(a),j=h.indexOf(b,i);if(i<0||j<0)throw Error('Trecho não localizado: '+a);return h.slice(i,j)};
const sandbox=vm.createContext({console});
vm.runInContext(`const ENTES={}; const fmtK=k=>String(k); const hoje=()=> '2026-12-03'; const pct=v=>v+'%';\n`+
 h.match(/^const SM = .*$/m)[0]+'\n'+h.match(/^const IR_FAIXAS = .*$/m)[0]+'\n'+
 trecho('const TETO_RGPS = ','function teto(')+
 trecho('function irRRA(','\n}',)+'\n}\n'+trecho('const MESA2 = (function(){','if(typeof module!=='),sandbox);
let passed=0,failed=0;
function check(name,expr,expected,compare=(v,e)=>typeof e==='number'?Math.abs(v-e)<0.005:v===e){let v;try{v=vm.runInContext(expr,sandbox)}catch(e){v='ERRO: '+e.message};const ok=compare(v,expected);console.log(`${ok?'PASS':'FAIL'} | ${name} | obtido: ${JSON.stringify(v)} | esperado: ${JSON.stringify(expected)}`);ok?passed++:failed++;}
check('RPPS GO aposentado: fórmula diferencial com dados completos',`regraPrev('estado','aposentado',1000,1,[202501],'2026-12-03',{valoresComp:new Map([[202501,1000]]),proventoOriginal:new Map([[202501,5000]])}).prev`,142.5);
check('RPPS Goiânia: competências desiguais com dados completos',`regraPrev('goiania','ativo',11000,2,[202104,202105],'2026-12-03',{valoresComp:new Map([[202104,1000],[202105,10000]])}).prev`,1510);
check('RPPS GO aposentado: chamada equivalente ao calc(), sem dados essenciais: valor definitivo deve permanecer desconhecido',`regraPrev('estado','aposentado',1000,1,[202501],'2026-12-03',{doencaIncap:false}).prev`,null);
/* ADAPTAÇÃO (rodada 7, registrada): o teste 4 original exigia 1510 numa chamada SEM os valores por competência — o mesmo formato do teste 3,
 * que exige null. Os dois não podem passar juntos. Sem valores, o motor devolve prev = null (valor definitivo desconhecido) e a estimativa
 * por rateio (5.500 × 11% + 5.500 × 14% = 1.375) separada. O 1510 é verificado ponta a ponta no navegador (testes-r7, E2E-PREV-01:
 * calc() com os valores 04/2021 = 1.000 e 05/2021 = 10.000 informados chega a 1.510,00). */
check('RPPS Goiânia: chamada sem valores por competência: definitivo desconhecido',`regraPrev('goiania','ativo',11000,2,[202104,202105],'2026-12-03',{doencaIncap:false}).prev`,null);
check('RPPS Goiânia: chamada sem valores: estimativa por rateio separada (5.500×11% + 5.500×14%)',`regraPrev('goiania','ativo',11000,2,[202104,202105],'2026-12-03',{doencaIncap:false}).estimativa`,1375);
check('RPPS: mapa incompleto não deve ser classificado como exato',`regraPrev('goiania','ativo',11000,2,[202104,202105],'2026-12-03',{valoresComp:new Map([[202104,1000]])}).motor`,'estado de estimativa ou pendência', (v,e)=>v!== 'POR_COMPETENCIA' && v!== 'DIFERENCIAL');
check('IR 2026: exemplo do simulador, R$ 60 mil / 12',`irRRA(60000,12,2026).ir`,5595.34);
check('IR 2027: tabela inexistente, não retornar zero',`irRRA(60000,12,2027).ir`,null);
check('IR: meses ausentes não devem virar 1 mês',`irRRA(60000,0,2026).ir`,null);
check('Identificação Goiânia maio 2021 deve exigir M02',`regraPrev('goiania','ativo',1000,1,[202105],'2026-12-03',{}).regras.includes('M02')`,true);
check('Identificação Goiânia maio 2021: doença não substitui regra de alíquota',`regraPrev('goiania','aposentado',1000,1,[202505],'2026-12-03',{doencaIncap:true}).regras.includes('M02')`,true);
console.log(`\n${passed} passaram; ${failed} divergências. Teste de unidade, não E2E.`);process.exitCode=failed?1:0;
