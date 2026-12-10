async () => {
  // Rodada 7 — cada teste registra: entrada, valor esperado calculado aqui de forma independente, valor produzido pela Mesa,
  // estado esperado × produzido, regras aplicadas e resultado. Erro de execução = FALHA (nunca SKIP).
  // Casos sintéticos: sem nome de credor nem número de processo real.
  const out = [], $ = id => document.getElementById(id);
  const set = (o) => { for(const [k,v] of Object.entries(o)){ const e=$(k); if(!e) throw new Error("campo inexistente: "+k); if(e.type==="checkbox") e.checked=!!v; else e.value=v; } };
  const limpa = () => { set({processo:"5000000-00.2025.8.09.0051", credor:"TESTE", ente:"estado", credorTipo:"ativo", verbaIsenta:"", transito:"2024-03-01", expedicao:"2026-03-01", fase:"expedida", natureza:"alimentar", bruto:"", principal:"", honModo:"nao", honVal:"", rra:"", irOficio:"", prevOficio:"", outras:"", desagio:"30", remOriginal:"", prevRetida:"", doencaIncap:false,
      honCliente:"", honClienteZero:false, honStatus:"", honBase:"", honValContr:"", parcNaoTrib:"", anoSaque:"", obito:"", declIsencao:false, parcNaoPrev:"", compValores:"", honPago:"", honDispensado:"", honDestaqueIntegral:""});
    const D = window.__dbg(); for(const k of ["verba","assunto","semIncidencia","beneficio","beneficioIsento","beneficioMisto","reqTRF","honPedidoDestaque","honContrato","honDestaqueDeferido","justicaEstadual","delegada","ajuizamento","ev2","titulo","cucComp","req995","cumprimentoProvisorio","modalidadeReq","precExpedido"]) D.leitura[k] = undefined;
    for(const k of Object.keys(D.src)) delete D.src[k]; };
  const run = () => { window.__set('isExample', false); window.__calc(); return window.__dbg(); };
  const near = (a,b,tol=0.02) => a!=null && b!=null && Math.abs(a-b)<=tol;
  const cv = c => c && c.valor!=null ? c.valor/100 : null;
  const t = async (id, cat, desc, fn) => { let r; try { r = await fn(); } catch(e){ r = {ok:false, produzido:"ERRO: "+String(e)}; }
    out.push({id, cat, desc, entrada:r.entrada||null, esperado:r.esperado===undefined?null:r.esperado, produzido:r.produzido===undefined?null:r.produzido, estadoEsperado:r.estadoEsperado||null, estadoProduzido:r.estadoProduzido||null, regras:r.regras||null, ok:!!r.ok}); };
  const docBruto = (v) => { set({bruto:v}); window.__dbg().src.bruto = "oficio"; };
  const comps = (...k) => { window.__dbg().leitura.titulo = {competencias:k}; };

  // ============ PREVIDÊNCIA: valor de cada competência ============
  await t("PREV7-01","previdência","Goiânia ativo, 04/2021 = 1.000 e 05/2021 = 10.000 informados no campo: cálculo exato por competência (ponta a ponta)", ()=>{
    limpa(); set({ente:"goiania", compValores:"04/2021; 1.000,00\n05/2021; 10.000,00"}); docBruto("11.000,00"); comps(202104,202105);
    const u = run().ultimo, C = u.snap.campos, esp = 1000*0.11 + 10000*0.14;
    return {entrada:"Goiânia, ativo, bruto 11.000; 202104=1.000; 202105=10.000", esperado:esp, produzido:u.prev, estadoEsperado:"motor POR_COMPETENCIA; ESTIMADO (regras sem autorização comercial)", estadoProduzido:u.prevMotor+"; "+C.prev.estado, regras:u.prevRegrasIds,
      ok: near(u.prev, esp) && u.prevExato===true && u.prevMotor==="POR_COMPETENCIA" && C.prev.estado==="ESTIMADO" && u.prevRegrasIds.includes("M01") && u.prevRegrasIds.includes("M02")}; });
  await t("PREV7-02","previdência","Mesmo caso sem os valores: só estimativa (rateio), pendência e tarefa no painel", ()=>{
    limpa(); set({ente:"goiania"}); docBruto("11.000,00"); comps(202104,202105);
    const D = run(), u = D.ultimo, C = u.snap.campos, esp = 5500*0.11 + 5500*0.14, tar = window.__tarefasCaso(u);
    return {entrada:"Goiânia, ativo, bruto 11.000; 2 competências sem valor", esperado:esp, produzido:u.prev, estadoEsperado:"ESTIMATIVA_MEDIA; ESTIMADO; tarefa 'competencias'", estadoProduzido:u.prevMotor+"; "+C.prev.estado+"; tarefas="+tar.map(x=>x.id).join(","), regras:u.prevRegrasIds,
      ok: near(u.prev, esp) && u.prevExato===false && u.prevMotor==="ESTIMATIVA_MEDIA" && C.prev.estado==="ESTIMADO" && tar.some(x=>x.id==="competencias") && (u.snap.pendencias||[]).some(p=>/Previdência: sem os valores/.test(p))}; });
  await t("PREV7-03","previdência","Estado aposentado, provento 5.000 + diferença 1.000 (01/2025): fórmula diferencial", ()=>{
    limpa(); set({credorTipo:"aposentado", compValores:"01/2025; 1.000,00; 5.000,00"}); docBruto("1.000,00"); comps(202501);
    const u = run().ultimo, C = u.snap.campos, piso = Math.max(3000, 1518), esp = (Math.max(0,6000-piso) - Math.max(0,5000-piso))*0.1425;
    return {entrada:"Estado, aposentado, 202501: provento 5.000, diferença 1.000", esperado:esp, produzido:u.prev, estadoEsperado:"DIFERENCIAL; ESTIMADO", estadoProduzido:u.prevMotor+"; "+C.prev.estado, regras:u.prevRegrasIds,
      ok: near(u.prev, esp) && u.prevMotor==="DIFERENCIAL" && u.prevRegrasIds.includes("G04") && u.prevRegrasIds.includes("G05")}; });
  await t("PREV7-04","previdência","Estado aposentado, provento 2.500 + diferença 1.000: só o que passa do piso de R$ 3.000 (500 × 14,25%)", ()=>{
    limpa(); set({credorTipo:"aposentado", compValores:"01/2025; 1.000,00; 2.500,00"}); docBruto("1.000,00"); comps(202501);
    const u = run().ultimo, esp = (Math.max(0,3500-3000) - Math.max(0,2500-3000))*0.1425;
    return {entrada:"Estado, aposentado, 202501: provento 2.500, diferença 1.000", esperado:esp, produzido:u.prev, estadoEsperado:"DIFERENCIAL", estadoProduzido:u.prevMotor, regras:u.prevRegrasIds, ok: near(u.prev, esp) && u.prevMotor==="DIFERENCIAL"}; });
  await t("PREV7-05","previdência","Aposentado sem provento original: não é exato (ESTIMATIVA_PARCIAL)", ()=>{
    limpa(); set({credorTipo:"aposentado", compValores:"01/2025; 1.000,00"}); docBruto("1.000,00"); comps(202501);
    const u = run().ultimo, C = u.snap.campos;
    return {entrada:"Estado, aposentado, 202501: diferença 1.000, sem provento", esperado:"prev não exato", produzido:u.prevMotor, estadoEsperado:"ESTIMATIVA_PARCIAL; ESTIMADO", estadoProduzido:u.prevMotor+"; "+C.prev.estado, regras:u.prevRegrasIds, ok: u.prevMotor==="ESTIMATIVA_PARCIAL" && u.prevExato===false && C.prev.estado==="ESTIMADO"}; });
  await t("PREV7-06","previdência","Goiânia aposentado com doença incapacitante (05/2025): M02 e M03 cumulativas", ()=>{
    const r = window.__rp("goiania","aposentado",1000,1,[202505],"2026-12-03",{doencaIncap:true});
    return {entrada:"regraPrev goiania aposentado 202505 doença", esperado:["M02","M03"], produzido:r.regras, regras:r.regras, ok: r.regras.includes("M02") && r.regras.includes("M03")}; });
  await t("PREV7-07","previdência","Parcela sem incidência previdenciária sai da base (Estado ativo 03/2025: 10.000 − 2.000 = 8.000 × 14,25%)", ()=>{
    limpa(); set({parcNaoPrev:"2.000,00"}); docBruto("10.000,00"); comps(202503);
    const u = run().ultimo, esp = 8000*0.1425;
    return {entrada:"Estado ativo, bruto 10.000, parcela sem incidência 2.000, 1 competência", esperado:esp, produzido:u.prev, estadoEsperado:"base previdência 8.000", estadoProduzido:"base "+u.bases.previdencia, regras:u.prevRegrasIds, ok: near(u.prev, esp) && near(u.bases.previdencia, 8000)}; });
  await t("PREV7-08","previdência","Competência informada fora do título: não é exato", ()=>{
    const r = window.__rp("goiania","ativo",11000,2,[202104,202105],"2026-12-03",{linhas:[{k:202104,valor:1000},{k:202105,valor:9000},{k:202106,valor:1000}]});
    return {entrada:"3 valores, 1 fora das competências do título", esperado:"ESTIMATIVA_PARCIAL; prev null", produzido:r.motor+"; prev "+r.prev, regras:r.regras, ok: r.motor==="ESTIMATIVA_PARCIAL" && r.prev===null && r.cobertura.fora.length===1}; });
  await t("PREV7-09","previdência","Leitura do campo de competências (MM/AAAA; valor; provento; retida)", ()=>{
    const L = window.__lerComp("01/2025; 1.234,56; 5.000,00; 712,50\n13/2025; 10,00\n02/2025;100");
    return {entrada:"3 linhas, uma com mês inválido", esperado:2, produzido:L.length, ok: L.length===2 && L[0].k===202501 && near(L[0].valor,1234.56) && near(L[0].provento,5000) && near(L[0].retida,712.5) && L[1].provento===null}; });

  // ============ Memória da CUC (TJGO) ============
  const CUC = ["julho/2016 10/08/2025 2.845,28 21,85 2.845,28 0,00 21,85 2.867,13 328,57 3.195,70 INSS 1.657,86 149,21 4.853,56 384,68 NÃO - 1",
    "junho/2019 10/08/2025 3.000,00 10,00 3.100,00 0,00 10,00 3.110,00 100,00 3.210,00 INSS 2.321,31 52,34 5.531,31 556,10 NÃO - 1",
    "13º (Grat. Natalina) 10/08/2025 500,00 1,00 510,00 0,00 1,00 511,00 10,00 521,00 Sem Inc* - - - - NÃO - 1",
    "TOTAL GERAL 6.345,28 32,85 6.455,28 0,00 32,85 6.488,13 438,57 6.926,70"].join("\n");
  await t("CUC7-01","memória CUC","Leitura linha a linha da memória de cálculo da CUC (competência, regime, remuneração, base, previdência a pagar)", ()=>{
    const c = window.__cuc(CUC), l0 = c && c.linhas[0];
    return {entrada:"3 linhas + total geral (sintético no layout da CUC)", esperado:"3 linhas; 201607 INSS remun 1.657,86 base 4.853,56 a pagar 384,68; 13º Sem Inc em 201906", produzido:c ? c.linhas.map(x=>x.k+" "+x.regime+" "+x.dedPagar).join(" | ") : null,
      ok: !!c && c.linhas.length===3 && l0.k===201607 && l0.regime==="INSS" && near(l0.remun,1657.86) && near(l0.prevFolha,149.21) && near(l0.baseCalc,4853.56) && near(l0.dedPagar,384.68) && near(l0.principalCorr,2845.28) && c.linhas[2].k===201906 && /Sem Inc/.test(c.linhas[2].regime)}; });
  await t("CUC7-02","memória CUC","Conciliação INSS 06/2019: 11% × 5.531,31 − 52,34 = 556,10 confere; 2016 sem tabela do RGPS no banco (não confere nem diverge)", ()=>{
    const c = window.__cuc(CUC), r = window.__concCUC(c, "estado", "temporario"), esp = Math.round((5531.31*0.11 - 52.34)*100)/100;
    return {entrada:"memória sintética", esperado:"conferem 2 (06/2019 e 13º sem incidência); semTabela 1 (2016); 06/2019 = "+esp, produzido:r ? `conferem ${r.conferem}; divergem ${r.divergem.length}; semTabela ${r.semTabela}` : null,
      ok: !!r && r.conferem===2 && r.divergem.length===0 && r.semTabela===1 && near(esp,556.10)}; });

  // ============ IR ============
  await t("IR7-01","IR","Tabela 2026: R$ 60 mil em 12 meses (simulador oficial)", ()=>{ const r = window.__irRRA(60000,12,2026);
    return {entrada:"irRRA(60000,12,2026)", esperado:5595.34, produzido:r.ir, estadoEsperado:"definitivo", estadoProduzido:r.definitivo?"definitivo":"não definitivo", ok: near(r.ir,5595.34,0.005) && r.definitivo===true}; });
  await t("IR7-02","IR","Ano 2027 sem tabela: imposto definitivo desconhecido (null), projeção separada pela tabela de 2026", ()=>{ const r = window.__irRRA(60000,12,2027);
    return {entrada:"irRRA(60000,12,2027)", esperado:"ir null; projeção 5.595,34 (tabela 2026)", produzido:`ir ${r.ir}; projeção ${r.projecao&&r.projecao.ir} (${r.projecao&&r.projecao.anoTabela})`, estadoEsperado:"pendente: tabela", estadoProduzido:r.pendente, ok: r.ir===null && r.pendente==="tabela" && near(r.projecao.ir,5595.34,0.005) && r.projecao.anoTabela===2026}; });
  await t("IR7-03","IR","Meses do RRA ausentes: não vira 1 mês nem zero", ()=>{ const r = window.__irRRA(60000,0,2026);
    return {entrada:"irRRA(60000,0,2026)", esperado:null, produzido:r.ir, estadoEsperado:"pendente: meses", estadoProduzido:r.pendente, ok: r.ir===null && r.pendente==="meses" && r.projecao===null}; });
  await t("IR7-04","IR","Ano do recebimento: informado prevalece; RPV = expedição + 2 meses; precatório pela regra de 1º/02", ()=>{ const A = window.__anoRec;
    const v = [A({anoSaque:"2028"},{}).ano, A({expedicao:"2026-03-01"},{modalidadeReq:{tipo:"RPV"}}).ano, A({expedicao:"2026-11-15"},{modalidadeReq:{tipo:"RPV"}}).ano, A({expedicao:"2026-01-20"},{modalidadeReq:{tipo:"Precatório"}}).ano, A({expedicao:"2026-03-10"},{modalidadeReq:{tipo:"Precatório"}}).ano, A({expedicao:"2026-03-10"},{}).ano, A({},{}).ano];
    const esp = [2028, 2026, 2027, 2027, 2028, null, null];
    return {entrada:"7 combinações", esperado:esp, produzido:v, ok: JSON.stringify(v)===JSON.stringify(esp)}; });
  await t("IR7-05","IR","Ponta a ponta: recebimento informado em 2027 → IR é projeção (ESTIMADO) com pendência; nunca zero", ()=>{
    limpa(); set({rra:"12", prevOficio:"0,00", anoSaque:"2027"}); docBruto("60.000,00"); const D = window.__dbg(); D.src.prevOficio = "oficio";
    const u = run().ultimo, C = u.snap.campos, base = 60000 - 60000*0.1425, m = base/12, esp = Math.floor((base*0.225 - 675.4875*12)*100)/100;   // m = 4.287,50 → faixa 22,5%
    return {entrada:"Estado, servidor ativo, bruto 60.000, 12 meses, previdência zerada no ofício (recalculada pela lei: 14,25%), ano 2027", esperado:esp, produzido:cv(C.ir), estadoEsperado:"ESTIMADO (projeção)", estadoProduzido:C.ir.estado+" — "+C.ir.fonte,
      ok: near(cv(C.ir),esp) && C.ir.estado==="ESTIMADO" && /projeção/i.test(C.ir.fonte+C.ir.nota) && (u.snap.pendencias||[]).some(p=>/ano efetivo ou previsto do recebimento/.test(p))}; });
  await t("IR7-06","IR","Ponta a ponta: recebimento em 2026 → tabela de 2026 (cálculo definitivo da tabela, não projeção); nunca validado sem autorização comercial", ()=>{
    limpa(); set({rra:"12", prevOficio:"0,00", anoSaque:"2026"}); docBruto("60.000,00"); window.__dbg().src.prevOficio = "oficio";
    const u = run().ultimo, C = u.snap.campos, base = 60000 - 60000*0.1425, esp = Math.floor((base*0.225 - 675.4875*12)*100)/100;
    return {entrada:"idem, ano 2026", esperado:esp, produzido:cv(C.ir), estadoEsperado:"não validado (ESTIMADO ou DIVERGENTE A×B); fonte cita tabela 2026; sem projeção", estadoProduzido:C.ir.estado+" — "+C.ir.fonte, regras:["IR02"],
      ok: near(cv(C.ir),esp) && ["ESTIMADO","DIVERGENTE"].includes(C.ir.estado) && /tabela 2026/.test(C.ir.fonte) && !/projeção/i.test(C.ir.fonte)}; });
  await t("IR7-07","IR","Ponta a ponta: sem meses do RRA → IR PENDENTE, valor desconhecido (não zero)", ()=>{
    limpa(); set({prevOficio:"0,00"}); docBruto("60.000,00"); window.__dbg().src.prevOficio = "oficio";
    const u = run().ultimo, C = u.snap.campos;
    return {entrada:"Estado, bruto 60.000, sem meses", esperado:null, produzido:cv(C.ir), estadoEsperado:"PENDENTE", estadoProduzido:C.ir.estado, ok: C.ir.valor===null && C.ir.estado==="PENDENTE"}; });

  // ============ Banco central e quatro níveis ============
  await t("BANCO7-01","banco","Toda regra tem os quatro níveis; nenhuma tem uso comercial autorizado; 14 com fundamento conferido", ()=>{
    const B = window.__banco(), R = Object.values(B.regras), N = ["fundamento_conferido","formula_validada","integracao_documental","autorizada_comercial"];
    const todas = R.every(r=>r.validacao && N.every(k=>typeof r.validacao[k]==="boolean")), nAut = R.filter(r=>window.__regraAprovada(r.id)).length, nFund = R.filter(r=>r.validacao.fundamento_conferido).length;
    return {entrada:R.length+" regras", esperado:"4 níveis em todas; 0 autorizadas; 14 com fundamento", produzido:`4 níveis em todas: ${todas}; autorizadas ${nAut}; fundamento ${nFund}`, ok: todas && nAut===0 && nFund===14}; });
  await t("BANCO7-02","banco","Tabelas ligadas ao banco: alíquotas do motor = linhas do banco, com a regra de cada linha; faixas do IR derivadas", ()=>{
    const B = window.__banco(), P = window.__PREV(), F = window.__IRF();
    const lig = P.estado.ativo===B.tabelas.prev.estado.ativo && P.goiania.apos===B.tabelas.prev.goiania.apos;
    const g04 = P.estado.ativo.find(x=>x[0]===202101), lit = [[2428.80,0,0],[2826.65,.075,182.16],[3751.05,.15,394.15875],[4664.68,.225,675.4875],[Infinity,.275,908.7215]];   // parcelas a deduzir oficiais com 5 casas (Anexo IV), as mesmas usadas na rodada 6
    const fx = F.length===5 && F.every((x,i)=>x[0]===lit[i][0] && x[1]===lit[i][1] && Math.abs(x[2]-lit[i][2])<1e-6);
    return {entrada:"PREV_LEI × banco; IR_FAIXAS × tabela 2026 anterior", esperado:"mesmo objeto; linha 202101 com G04; faixas iguais às oficiais (5 casas)", produzido:`ligado ${lig}; ${g04&&g04[4]}; faixas ${fx}`, ok: lig && g04 && g04[4]==="G04" && fx}; });
  await t("BANCO7-03","banco","Regra aprovada nos quatro níveis não transforma estimativa em valor validado", ()=>{
    const B = window.__banco(), guard = {}; for(const id of ["M01","M02"]) { guard[id] = JSON.stringify(B.regras[id].validacao); B.regras[id].validacao = {fundamento_conferido:true, formula_validada:true, integracao_documental:true, autorizada_comercial:true}; }
    try {
      limpa(); set({ente:"goiania"}); docBruto("11.000,00"); comps(202104,202105); const e1 = run().ultimo.snap.campos.prev.estado;
      set({compValores:"04/2021; 1.000,00\n05/2021; 10.000,00"}); const e2 = run().ultimo.snap.campos.prev.estado;
      return {entrada:"M01 e M02 marcadas como validadas (só neste teste, em memória)", esperado:"sem valores: ESTIMADO; com valores: CALCULADO_POSITIVO", produzido:`${e1}; ${e2}`, ok: e1==="ESTIMADO" && e2==="CALCULADO_POSITIVO"}; }
    finally { for(const id of Object.keys(guard)) B.regras[id].validacao = JSON.parse(guard[id]); } });

  // ============ Modalidade ============
  await t("MOD7-01","modalidade","Requisição expedida como RPV acima do teto: prevalece a requisição, com alerta", ()=>{
    limpa(); docBruto("90.000,00"); window.__dbg().leitura.modalidadeReq = {tipo:"RPV", mov:62, texto:"Requisição de Pequeno Valor Expedida"};
    const u = run().ultimo, alerta = (u.R||[]).some(r=>/Prevalece a requisição/.test(r[1]));
    return {entrada:"Estado, bruto 90.000, mov. 62 'RPV Expedida'", esperado:"RPV + alerta", produzido:u.mod+(alerta?" + alerta":""), ok: u.mod==="RPV" && alerta}; });
  await t("MOD7-02","modalidade","Sem requisição expedida: classificação pelo valor continua", ()=>{
    limpa(); docBruto("90.000,00"); const u = run().ultimo;
    return {entrada:"Estado, bruto 90.000, sem modalidade expressa", esperado:"Precatório", produzido:u.mod, ok: u.mod==="Precatório"}; });

  // ============ Honorários parciais ============
  const docZero = () => { set({bruto:"20.000,00", prevOficio:"0,00", irOficio:"0,00", outras:"0,00"}); const D = window.__dbg(); D.src.bruto = "oficio"; D.src.prevOficio = "oficio"; D.src.irOficio = "oficio"; D.src.outras = "oficio"; D.src.honModo = "oficio"; };
  await t("HON7-01","honorários","Destaque 4.000; contrato total 10.000; já pago 1.000 → saldo 5.000", ()=>{
    limpa(); docZero(); set({honModo:"valor", honVal:"4.000,00", honValContr:"10.000,00", honPago:"1.000,00"}); window.__dbg().src.honVal = "oficio";
    const C = run().ultimo.snap.campos;
    return {entrada:"bruto 20.000, destaque 4.000, contrato 10.000, pago 1.000", esperado:5000, produzido:cv(C.hon_contratual), estadoEsperado:"INFORMADO", estadoProduzido:C.hon_contratual.estado, ok: near(cv(C.hon_contratual),5000) && near(cv(C.liquido_negociavel),11000)}; });
  await t("HON7-02","honorários","Destaque 4.000; contrato 30% sobre o líquido → 30% × 20.000 = 6.000 − 4.000 = 2.000", ()=>{
    limpa(); docZero(); set({honModo:"valor", honVal:"4.000,00", honCliente:"30", honBase:"liquido", honStatus:"contrato"}); window.__dbg().src.honVal = "oficio";
    const C = run().ultimo.snap.campos;
    return {entrada:"bruto 20.000, líquido 16.000, destaque 4.000, 30% sobre o líquido antes do destaque", esperado:2000, produzido:cv(C.hon_contratual), estadoEsperado:"INFORMADO", estadoProduzido:C.hon_contratual.estado, ok: near(cv(C.hon_contratual),2000) && near(cv(C.liquido_negociavel),14000)}; });
  await t("HON7-03","honorários","Sem destaque: contrato 10.000 − pago 2.000 − dispensado 1.000 = 7.000", ()=>{
    limpa(); docZero(); set({honStatus:"contrato", honValContr:"10.000,00", honPago:"2.000,00", honDispensado:"1.000,00"});
    const C = run().ultimo.snap.campos;
    return {entrada:"bruto 20.000 sem destaque", esperado:7000, produzido:cv(C.hon_contratual), ok: near(cv(C.hon_contratual),7000) && near(cv(C.liquido_negociavel),13000)}; });
  await t("HON7-04","honorários","Destaque sem contrato conhecido: saldo desconhecido (não zero), negociável pendente", ()=>{
    limpa(); docZero(); set({honModo:"valor", honVal:"4.000,00"}); window.__dbg().src.honVal = "oficio";
    const C = run().ultimo.snap.campos;
    return {entrada:"destaque 4.000, sem contrato", esperado:null, produzido:cv(C.hon_contratual), estadoEsperado:"PENDENTE", estadoProduzido:C.hon_contratual.estado, ok: C.hon_contratual.valor===null && C.hon_contratual.estado==="PENDENTE" && C.liquido_negociavel.valor===null}; });

  // ============ Res. CJF 995/2026 ============
  await t("R995-01","Res. CJF 995","Requisição federal sem data do trânsito dos embargos nem do decurso: risco de devolução", ()=>{
    limpa(); set({ente:"inss", credorTipo:"beneficio"}); docBruto("20.000,00"); window.__dbg().leitura.req995 = {transitoEmbargos:null, decurso:null, campo:true};
    const u = run().ultimo, r = (u.R||[]).find(x=>/devolve o ofício/.test(x[1]));
    return {entrada:"INSS, campos da Res. 995 vazios", esperado:"PROCEDIMENTAL", produzido:r ? r[0] : null, ok: !!r && r[0]==="PROCEDIMENTAL"}; });
  await t("R995-02","Res. CJF 995","Cumprimento provisório: risco ALTO", ()=>{
    limpa(); docBruto("20.000,00"); window.__dbg().leitura.cumprimentoProvisorio = true;
    const u = run().ultimo, r = (u.R||[]).find(x=>/PROVISÓRIO/.test(x[1]));
    return {entrada:"leitura: cumprimento provisório", esperado:"ALTO", produzido:r ? r[0] : null, ok: !!r && r[0]==="ALTO"}; });
  await t("R995-03","Res. CJF 995","Datas preenchidas e sem impugnação: nenhum risco da Res. 995", ()=>{
    limpa(); set({ente:"inss", credorTipo:"beneficio"}); docBruto("20.000,00"); window.__dbg().leitura.req995 = {transitoEmbargos:"10/05/2026", decurso:null, campo:true};
    const u = run().ultimo; return {entrada:"INSS com trânsito dos embargos", esperado:"sem risco", produzido:(u.R||[]).filter(x=>/995/.test(x[1])).length, ok: !(u.R||[]).some(x=>/995/.test(x[1]))}; });
  // ============ IR11 (Res. CJF 983, art. 35) ============
  const inss7 = () => { limpa(); set({ente:"inss", credorTipo:"beneficio", processo:"5000000-00.2025.4.01.3500", bruto:"70.000,00"}); const D = window.__dbg(); D.leitura.beneficio = "aposentadoria"; D.src.bruto = "oficio"; };
  await t("IR11-7a","IR11","RPV federal sem 'parcelas do exercício corrente': cenário B incompleto (não usa zero meses); sem ano do saque → pendente", ()=>{
    inss7(); const D = window.__dbg(); D.leitura.reqTRF = {valAnt:60000, meses:12, valCor:10000, mesesCor:null, deducoes:0};
    const u = run().ultimo, cen = u.irObj && u.irObj.cenarios;
    return {entrada:"anos anteriores 60.000 (12 meses) + corrente 10.000, meses do corrente ausentes", esperado:"B null; escolhido null; IR PENDENTE", produzido:cen ? `B ${cen.B}; escolhido ${cen.escolhido}; ${u.snap.campos.ir.estado}` : "sem cenários",
      ok: !!cen && cen.B===null && cen.escolhido===null && u.snap.campos.ir.estado==="PENDENTE"}; });
  await t("IR11-7b","IR11","Mesmo caso com saque no ano da expedição: cenário A não depende dos meses do corrente", ()=>{
    inss7(); set({expedicao:"2026-03-01", anoSaque:"2026"}); const D = window.__dbg(); D.leitura.reqTRF = {valAnt:60000, meses:12, valCor:10000, mesesCor:null, deducoes:0};
    const u = run().ultimo, cen = u.irObj.cenarios, esp = Math.floor((5595.34 + 10000*0.03)*100 + 1e-6)/100;
    return {entrada:"idem, ano do saque 2026 = ano da expedição", esperado:esp, produzido:cen.A, estadoEsperado:"escolhido A", estadoProduzido:"escolhido "+cen.escolhido, ok: cen.escolhido==="A" && near(cen.A, esp)}; });
  await t("IR11-7c","IR11","Precatório federal: art. 35 (cenários de RPV) não se aplica", ()=>{
    inss7(); const D = window.__dbg(); D.leitura.reqTRF = {valAnt:60000, meses:12, valCor:10000, mesesCor:2, deducoes:0, precatorio:true};
    const u = run().ultimo; return {entrada:"requisição de precatório com anos anteriores e corrente", esperado:"sem cenários A/B", produzido:u.irObj && u.irObj.cenarios ? "com cenários" : "sem cenários", ok: !(u.irObj && u.irObj.cenarios)}; });
  // ============ Homologação 04/12/2026: bases independentes e BPC/LOAS ============
  await t("BASE7-01","bases","Parcela não tributável do IR não sai da base da previdência (Estado ativo 03/2025: 150.000 × 14,25%)", ()=>{
    limpa(); set({parcNaoTrib:"30.000,00"}); docBruto("150.000,00"); comps(202503);
    const u = run().ultimo, esp = 150000*0.1425;
    return {entrada:"bruto 150.000; parcela não tributável (IR) 30.000; sem parcela sem previdência", esperado:esp, produzido:u.prev, estadoEsperado:"base previdência 150.000", estadoProduzido:"base "+u.bases.previdencia, ok: near(u.prev, esp) && near(u.bases.previdencia, 150000)}; });
  const loas7 = () => { limpa(); set({ente:"inss", credorTipo:"loas", processo:"5000000-00.2025.8.09.0103", bruto:"24.891,21", expedicao:"2026-11-18"}); const D = window.__dbg(); D.src.bruto = "oficio"; D.leitura.reqTRF = {valAnt:17961.40, meses:13, valCor:6929.81, mesesCor:7, deducoes:0, valor:24891.21}; };
  await t("LOAS7-01","BPC/LOAS","RPV federal de BPC: cenário A = 3% só do exercício corrente (6.929,81 × 3% = 207,89); B = RRA de 20 meses (zero); sem ano do saque → pendente, sem 3% do crédito inteiro", ()=>{
    loas7(); const u = run().ultimo, c = u.irObj && u.irObj.cenarios, A = Math.floor(6929.81*3)/100;
    return {entrada:"anteriores 17.961,40 (13) + corrente 6.929,81 (7)", esperado:`A ${A}; B 0; pendente`, produzido:c ? `A ${c.A}; B ${c.B}; escolhido ${c.escolhido}; ${u.snap.campos.ir.estado}` : "sem cenários",
      ok: !!c && near(c.A, A) && near(c.B, 0) && c.escolhido===null && u.snap.campos.ir.estado==="PENDENTE"}; });
  await t("LOAS7-02","BPC/LOAS","Mesmo caso com saque informado em 2027: cenário B (RRA 20 meses) → IR 0", ()=>{
    loas7(); set({anoSaque:"2027"}); const u = run().ultimo, c = u.irObj.cenarios;
    return {entrada:"idem, ano do saque 2027", esperado:0, produzido:u.ir, estadoEsperado:"escolhido B", estadoProduzido:"escolhido "+c.escolhido, ok: c.escolhido==="B" && near(u.ir, 0)}; });
  await t("LOAS7-03","BPC/LOAS","Saque em 2026 (ano da expedição): cenário A = 207,89", ()=>{
    loas7(); set({anoSaque:"2026"}); const u = run().ultimo, A = Math.floor(6929.81*3)/100;
    return {entrada:"idem, ano do saque 2026", esperado:A, produzido:u.ir, ok: u.irObj.cenarios.escolhido==="A" && near(u.ir, A)}; });
  // ============ Homologação 3: resultado financeiro único, simulação, documento × recálculo ============
  const docH = () => { set({bruto:"20.000,00", prevOficio:"0,00", irOficio:"0,00", outras:"0,00"}); const D = window.__dbg(); for(const k of ["bruto","prevOficio","irOficio","outras","honModo"]) D.src[k] = "oficio"; };
  await t("FIN7-01","resultado único","Sem contrato conhecido: base = líquido para negociação (pendente), nunca o líquido do requisitório; sem base autorizada", ()=>{
    limpa(); docH(); const u = run().ultimo, F = window.__fin();
    return {entrada:"bruto 20.000 documental, sem destaque, contrato não informado", esperado:"base null; liqReq 20.000; base autorizada null", produzido:`base ${F.base}; liqReq ${F.F.liqReq}; aut ${F.baseAut}`,
      ok: F.base===null && near(F.F.liqReq, 20000) && F.baseAut===null && F.L.some(([a,b])=>a==="Base comercial autorizada" && /não autorizada/.test(b))}; });
  await t("FIN7-02","resultado único","Contrato informado (20%): base = 16.000 estimada; preço só como simulação; base autorizada continua nula", ()=>{
    limpa(); docH(); set({honStatus:"contrato", honCliente:"20", honBase:"bruto", desagio:"30"}); const u = run().ultimo, F = window.__fin();
    return {entrada:"idem + contrato 20% informado sem documento", esperado:"base 16.000; aut null", produzido:`base ${F.base} (${u.baseEstado}); aut ${F.baseAut}; preço sim ${F.F.precoSimulado}`,
      ok: near(F.base, 16000) && F.baseAut===null && F.F.precoAutorizado===null}; });
  await t("SIM7-01","simulação","Complemento registrado como simulação permanece estimado e não libera preço", ()=>{
    limpa(); docH(); set({honModo:"valor", honVal:"4.000,00", desagio:"30"}); window.__dbg().src.honVal = "oficio";
    window.__registrar("honorarios", {honDestaqueIntegral:"sim"}, "contrato a conferir", "Equipe", {simulacao:true});
    const S = window.__dbg().ultimo.snap, C = S.campos;
    return {entrada:"destaque 4.000; 'destaque = contrato' registrado como simulação", esperado:"hon_contratual ESTIMADO; negociável ESTIMADO; financeiro C; sem preço", produzido:`${C.hon_contratual.estado}; ${C.liquido_negociavel.estado}; ${S.financeiro}; preço ${S.gates.preco_simulado}`,
      ok: C.hon_contratual.estado==="ESTIMADO" && C.liquido_negociavel.estado==="ESTIMADO" && S.financeiro==="C" && S.gates.preco_simulado===null}; });
  await t("SIM7-02","simulação","O mesmo registro com documento confirma (controle positivo)", ()=>{
    limpa(); docH(); set({honModo:"valor", honVal:"4.000,00", desagio:"30"}); window.__dbg().src.honVal = "oficio";
    window.__registrar("honorarios", {honDestaqueIntegral:"sim"}, "contrato de honorários, fls. 12", "Equipe");
    const C = window.__dbg().ultimo.snap.campos;
    return {entrada:"idem, com documento", esperado:"CONFIRMADO_EQUIPE", produzido:C.hon_contratual.estado, ok: C.hon_contratual.estado==="CONFIRMADO_EQUIPE" && near(cv(C.liquido_negociavel), 16000)}; });
  await t("SIM7-03","simulação","Texto 'simulação' na origem também é tratado como simulação", ()=>{
    limpa(); docH(); set({honModo:"valor", honVal:"4.000,00"}); window.__dbg().src.honVal = "oficio";
    window.__registrar("honorarios", {honDestaqueIntegral:"sim"}, "SIMULAÇÃO DA COLABORADORA", "Equipe");
    const C = window.__dbg().ultimo.snap.campos; return {entrada:"origem com a palavra simulação", esperado:"ESTIMADO", produzido:C.hon_contratual.estado, ok: C.hon_contratual.estado==="ESTIMADO"}; });
  await t("DOC7-01","documento × recálculo","IR do ofício (194,38) é o adotado; o recálculo da Mesa aparece separado e não substitui", ()=>{
    limpa(); set({ente:"goiania", bruto:"13.150,65", prevOficio:"1.683,04", irOficio:"194,38", outras:"0,00", rra:"4", honModo:"valor", honVal:"2.630,13"}); const D = window.__dbg(); for(const k of ["bruto","prevOficio","irOficio","outras","honModo","honVal"]) D.src[k] = "oficio";
    const u = run().ultimo, F = window.__fin(), ir = F.L.find(x=>x[0]==="(−) Imposto de renda")[1];
    return {entrada:"ofício com IR 194,38; Mesa recalcula pelo RRA", esperado:"linha IR = 194,38; recálculo separado", produzido:`${ir}; recálculo: ${JSON.stringify(F.F.recalculo)}`,
      ok: /194,38/.test(ir) && near(F.F.ir, 194.38) && (F.F.recalculo.length===0 || F.F.recalculo.every(r=>!near(r[1], r[2])))}; });

  // ============ IR10: identificação da espécie (positivos e negativos) ============
  const E = t2 => window.__especie(t2);
  const casosE = [["IR10-7a","94 - AUXÍLIO-ACIDENTE PREVIDENCIÁRIO","auxílio-acidente"],["IR10-7b","31 - AUXÍLIO-DOENÇA PREVIDENCIÁRIO","auxílio-doença"],["IR10-7c","benefício por incapacidade temporária","auxílio-doença"],
    ["IR10-7d","32 - APOSENTADORIA POR INVALIDEZ PREVIDENCIÁRIA",null],["IR10-7e","aposentadoria por incapacidade permanente",null],["IR10-7f","21 - PENSÃO POR MORTE",null],["IR10-7g","DEFICIENTE - BENEFÍCIO ASSISTENCIAL (ART. 203,V CF/88)",null],
    ["IR10-7h","salário-maternidade",null],["IR10-7i","auxílio-doença | aposentadoria por invalidez",null]];
  for(const [id, txt, isento] of casosE) await t(id, "IR10 espécie", `Espécie "${txt}" → ${isento ? "isenta ("+isento+")" : "não isenta"}`, ()=>{ const r = E(txt);
    return {entrada:txt, esperado:isento, produzido:r.isento, estadoEsperado: id==="IR10-7i" ? "misto" : null, estadoProduzido: r.misto ? "misto" : r.beneficio, ok: r.isento===isento && (id!=="IR10-7i" || !!r.misto)}; });
  await t("IR10-7j","IR10 cálculo","Auxílio-acidente (INSS): IR 0 por isenção legal, ESTIMADO enquanto a IR10 não tiver os quatro níveis; risco bancário separado", ()=>{
    limpa(); set({ente:"inss", credorTipo:"beneficio", bruto:"38.094,82", rra:"45"}); const D = window.__dbg(); D.src.bruto = "oficio"; D.leitura.beneficio = "auxílio-acidente"; D.leitura.beneficioIsento = "auxílio-acidente";
    const u = run().ultimo, C = u.snap.campos;
    return {entrada:"INSS, auxílio-acidente, 45 meses", esperado:"IR 0; IR10; ESTIMADO", produzido:`IR ${cv(C.ir)}; ${u.irIsencaoLegal}; ${C.ir.estado}; risco ${u.irRisco}`, ok: cv(C.ir)===0 && u.irIsencaoLegal==="IR10" && C.ir.estado==="ESTIMADO"}; });
  await t("IR10-7k","IR10 cálculo","Aposentadoria por incapacidade permanente: a IR10 não se estende", ()=>{
    limpa(); set({ente:"inss", credorTipo:"beneficio", bruto:"38.094,82", rra:"45"}); const D = window.__dbg(); D.src.bruto = "oficio"; D.leitura.beneficio = "aposentadoria por incapacidade permanente"; D.leitura.beneficioIsento = null;
    const u = run().ultimo; return {entrada:"INSS, aposentadoria por incapacidade permanente", esperado:"sem IR10", produzido:String(u.irIsencaoLegal), ok: u.irIsencaoLegal!=="IR10"}; });

  // ============ IR10 hom3-fix: natureza mista com espécies tributáveis (BPC, salário-maternidade) ============
  // Auditoria ChatGPT: especieBeneficio não registrava BPC/LOAS nem salário-maternidade no array de espécies,
  // impedindo a detecção de natureza mista. A isenção só alcança parcelas documentalmente identificadas.
  await t("IR10-8a","IR10 espécie","Auxílio-doença + BPC: natureza mista, impede isenção integral", ()=>{ const r = E("auxílio-doença | BPC");
    return {entrada:"auxílio-doença | BPC", misto:r.misto, isento:r.isento, ok: !!r.misto && r.isento===null}; });
  await t("IR10-8b","IR10 espécie","Auxílio-acidente + salário-maternidade: natureza mista, impede isenção integral", ()=>{ const r = E("auxílio-acidente | salário-maternidade");
    return {entrada:"auxílio-acidente | salário-maternidade", misto:r.misto, isento:r.isento, ok: !!r.misto && r.isento===null}; });
  await t("IR10-8c","IR10 espécie","Auxílio-doença + aposentadoria: natureza mista (já funcionava, controle)", ()=>{ const r = E("auxílio-doença | aposentadoria");
    return {entrada:"auxílio-doença | aposentadoria", misto:r.misto, isento:r.isento, ok: !!r.misto && r.isento===null}; });
  await t("IR10-8d","IR10 espécie","Auxílio-acidente + pensão por morte: natureza mista", ()=>{ const r = E("auxílio-acidente | pensão por morte");
    return {entrada:"auxílio-acidente | pensão por morte", misto:r.misto, isento:r.isento, ok: !!r.misto && r.isento===null}; });
  await t("IR10-8e","IR10 espécie","Auxílio-doença + auxílio-acidente: ambas isentas, NÃO é misto", ()=>{ const r = E("auxílio-doença | auxílio-acidente");
    return {entrada:"auxílio-doença | auxílio-acidente", misto:r.misto, isento:r.isento, ok: r.misto===null && r.isento==="auxílio-acidente e auxílio-doença"}; });
  await t("IR10-8f","IR10 espécie","Espécie desconhecida (texto genérico): sem isenção, sem misto", ()=>{ const r = E("benefício previdenciário genérico");
    return {entrada:"benefício previdenciário genérico", beneficio:r.beneficio, misto:r.misto, isento:r.isento, ok: r.misto===null && r.isento===null && r.beneficio===null}; });
  return out;
}
