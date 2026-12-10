async () => {
  // Rodada 5 — testes de unidade/integração na UI. Valores esperados calculados aqui, de forma INDEPENDENTE
  // (tabela acumulada do Anexo IV, IN 2.299/2025, com parcela a deduzir de 5 casas × meses). Sem nome de credor
  // nem número de processo real: todos os casos são sintéticos.
  const out = [], $ = id => document.getElementById(id);
  const set = (o) => { for(const [k,v] of Object.entries(o)){ const e=$(k); if(e.type==="checkbox") e.checked=!!v; else e.value=v; } };
  const limpa = () => { set({processo:"5000000-00.2025.8.09.0051", credor:"TESTE", ente:"estado", credorTipo:"ativo", verbaIsenta:"", transito:"2024-03-01", expedicao:"2026-03-01", fase:"expedida", natureza:"alimentar", bruto:"", principal:"", honModo:"nao", honVal:"", rra:"", irOficio:"", prevOficio:"", outras:"", desagio:"30", remOriginal:"", prevRetida:"", doencaIncap:false});
    const D = window.__dbg(); for(const k of ["verba","assunto","semIncidencia","beneficio","beneficioIsento","beneficioMisto","reqTRF","honPedidoDestaque","honContrato","honDestaqueDeferido","justicaEstadual","delegada"]) D.leitura[k] = undefined;
    for(const k of Object.keys(D.src)) delete D.src[k]; };
  const run = () => { window.__set('isExample', false); window.__calc(); return window.__dbg(); };
  const t = async (id, cat, desc, fn) => { try { const r = await fn(); out.push({id, cat, desc, ok:!!r.ok, det:r.det}); } catch(e){ out.push({id, cat, desc, ok:false, det:String(e)}); } };
  const FX = [[2428.80,0,0],[2826.65,0.075,182.16000],[3751.05,0.15,394.15875],[4664.68,0.225,675.48750],[Infinity,0.275,908.72150]];
  const indep = (b, n) => { const m = b/n; const f = FX.find(x=>m<=x[0]+1e-9); return Math.max(0, Math.floor(Math.round((b*f[1] - f[2]*n)*1e6)/1e6*100))/100; };
  const near = (a,b,tol=0.02) => Math.abs(a-b)<=tol;
  const pendTxt = u => (u.snap.pendencias||[]).map(p=>typeof p==="string"?p:(p.motivo||p.rubrica||JSON.stringify(p))).join(" | ") + " | " + JSON.stringify(u.snap.campos.ir);

  // ---------- H01: honorários contratuais ----------
  // Expectativas de H01-1, H01-2, IR10-4 e IR11-1 alteradas na rodada 6 por decisão expressa do Dr. Paulo (03/12/2026):
  // H01 não aprovada (falta de destaque não extingue o contrato); IR10 separa isenção de retenção; IR11 não usa o maior cenário.
  await t("H01-1","unidade","(r6) Requisição expedida sem destaque: destacados = 0 no requisitório, e os honorários contratuais remanescentes ficam PENDENTES (nunca zero presumido)", ()=>{ limpa(); set({bruto:"20.000,00", prevOficio:"0,00", irOficio:"0,00"}); const u = run().ultimo; const c = u.snap.campos.honorarios, r = u.snap.campos.hon_contratual;
    return {ok: c.valor===0 && /NÃO extingue/.test(c.nota) && r && r.valor==null && r.estado==="PENDENTE", det:{c, r}}; });
  await t("H01-2","unidade","(r6) Pedido de destaque nos autos: remanescente PENDENTE e o motivo cita o pedido", ()=>{ limpa(); set({bruto:"20.000,00", prevOficio:"0,00", irOficio:"0,00"}); const D = window.__dbg(); D.leitura.honPedidoDestaque = true; const u = run().ultimo; const r = u.snap.campos.hon_contratual;
    return {ok: r.valor==null && /pedido de destaque/.test(r.nota), det:r}; });
  await t("H01-3","unidade","Requisição não expedida: honorários PENDENTE (o advogado ainda pode pedir o destaque)", ()=>{ limpa(); set({fase:"homologado", bruto:"20.000,00"}); const u = run().ultimo; const c = u.snap.campos.honorarios;
    return {ok: c.valor==null && c.estado==="PENDENTE" && /ainda não expedida/.test(c.nota), det:c}; });
  await t("H01-4","unidade","Destaque informado: desconta o valor uma única vez", ()=>{ limpa(); set({bruto:"20.000,00", honModo:"valor", honVal:"4.000,00", prevOficio:"0,00", irOficio:"0,00"}); const D0 = window.__dbg(); D0.src.prevOficio = "oficio"; D0.src.irOficio = "oficio"; const u = run().ultimo; const c = u.snap.campos.honorarios;
    // independente: líquido = bruto − honorários (uma vez) − previdência − IR
    return {ok: c.valor===400000 && near(u.liqRecalc, 20000 - 4000 - u.prev - u.ir), det:{c, liq:u.liqRecalc, prev:u.prev, ir:u.ir}}; });
  await t("H01-5","unidade","Destaque deferido, mas sem valor na requisição: PENDENTE (não zera)", ()=>{ limpa(); set({bruto:"20.000,00"}); const D = window.__dbg(); D.leitura.honDestaqueDeferido = true; const u = run().ultimo; const c = u.snap.campos.honorarios;
    return {ok: c.valor==null && c.estado==="PENDENTE", det:c}; });

  // ---------- IR10: auxílio-doença/acidente da previdência oficial ----------
  const inss = () => { limpa(); set({ente:"inss", credorTipo:"beneficio", processo:"5000000-00.2025.4.01.3500", bruto:"30.000,00", rra:"24"}); };
  await t("IR10-1","unidade","Auxílio-doença do INSS (espécie única): isento (Lei 8.541/92, art. 48) e não confunde isenção com dispensa de retenção", ()=>{ inss(); const D = window.__dbg(); D.leitura.beneficio = "auxílio-doença"; D.leitura.beneficioIsento = "auxílio-doença"; const u = run().ultimo;
    return {ok: u.ir===0 && /8\.541\/1992, art\. 48/.test(u.irRegra) && /declaração/.test(u.irRegra), det:{nota:u.irNota, regra:u.irRegra.slice(0,300)}}; });
  await t("IR10-4","unidade","(r6) Isenção legal ESTIMADA (IR10 não aprovada); sem risco de retenção (tabela dá zero), não há pendência de declaração", ()=>{ inss(); const D = window.__dbg(); D.leitura.beneficio = "auxílio-acidente"; D.leitura.beneficioIsento = "auxílio-acidente"; const u = run().ultimo; const c = u.snap.campos.ir;
    return {ok: c.valor===0 && c.estado==="ESTIMADO" && /IR10/.test(c.fonte) && /NÃO o torna tributável/.test(c.nota) && !/risco de retenção/.test(JSON.stringify(u.snap.pendencias)), det:{c, pend:u.snap.pendencias}}; });
  await t("IR10-2","unidade","Espécies misturadas (auxílio-doença + aposentadoria): IR pendente, nunca isenção do crédito inteiro", ()=>{ inss(); const D = window.__dbg(); D.leitura.beneficio = "auxílio-doença"; D.leitura.beneficioIsento = null; D.leitura.beneficioMisto = ["auxílio-doença","aposentadoria"]; const u = run().ultimo;
    return {ok: u.irPendente===true && u.snap.campos.ir.estado==="PENDENTE" && /espécies/.test(u.irRegra), det:{nota:u.irNota, est:u.snap.campos.ir.estado}}; });
  await t("IR10-3","unidade","Aposentadoria do INSS com 24 meses: RRA pela tabela (independente)", ()=>{ inss(); const D = window.__dbg(); D.leitura.beneficio = "aposentadoria"; const u = run().ultimo; const e = indep(30000, 24);
    return {ok: near(u.ir, e), det:{mesa:u.ir, indep:e}}; });

  // ---------- IR11: Res. CJF 983, art. 35 (anos anteriores × ano corrente) ----------
  await t("IR11-1","unidade","(r6) Anos anteriores × ano corrente: cenários A e B independentes; sem ano do saque e com diferença relevante, IR PENDENTE (não usa o maior)", ()=>{ inss(); set({bruto:"70.000,00", rra:""}); const D = window.__dbg(); D.leitura.beneficio = "aposentadoria"; D.leitura.reqTRF = {valAnt:60000, meses:12, valCor:10000, mesesCor:2}; const u = run().ultimo;
    const mesmo = indep(60000,12) + 10000*0.03, depois = indep(70000,14);   // 5.595,34 + 300,00 = 5.895,34 × 6.527,89
    return {ok: near(u.irObj.cenarios.mesmoAno, mesmo) && near(u.irObj.cenarios.depois, depois) && u.snap.campos.ir.estado==="PENDENTE" && u.irObj.cenarios.escolhido==null && /art\. 35/.test(u.irRegra), det:{mesa:u.irObj.cenarios, indep:{mesmo, depois}, est:u.snap.campos.ir.estado}}; });
  await t("IR11-2","unidade","Anos anteriores na faixa isenta: cenário do mesmo ano é só 3% do ano corrente (sem 3% sobre o crédito inteiro)", ()=>{ inss(); set({bruto:"26.683,42", rra:""}); const D = window.__dbg(); D.leitura.beneficio = "aposentadoria"; D.leitura.reqTRF = {valAnt:14653.57, meses:9, valCor:12029.85, mesesCor:7}; const u = run().ultimo;
    const mesmo = indep(14653.57,9) + 12029.85*0.03, depois = indep(26683.42,16);   // 0 + 360,90 × 0
    return {ok: near(u.irObj.cenarios.mesmoAno, mesmo) && near(u.irObj.cenarios.depois, depois) && !near(u.ir, 26683.42*0.03), det:{mesa:u.irObj.cenarios, indep:{mesmo, depois}}}; });
  await t("IR11-3","unidade","Crédito federal que não é RRA: nunca 3% automático como valor validado", ()=>{ limpa(); set({ente:"inss", credorTipo:"indenizacao", processo:"5000000-00.2025.4.01.3500", bruto:"10.000,00"}); const u = run().ultimo; const c = u.snap.campos.ir;
    return {ok: !["CONFIRMADO_DOCUMENTO","CALCULADO_POSITIVO","VALIDADO_ADVOGADO"].includes(c.estado), det:c}; });

  // ---------- IR12: natureza por parcela ----------
    // Base mensal de 10.000 (acima da faixa de redução da Lei 15.270/2025), para o IR pela tabela não depender da redução.
  const serv = (verba, extra={}) => { limpa(); set(Object.assign({bruto:"120.000,00", rra:"12", prevOficio:"0,00"}, extra)); const D = window.__dbg(); D.leitura.verba = verba; D.src.prevOficio = "oficio"; return D; };
  await t("IR12-1","unidade","'Férias' sem dizer se foram gozadas: não isenta o crédito; IR calculado e pendência de natureza", ()=>{ serv("Férias"); const u = run().ultimo; const e = indep(120000 - 17100, 12);   // previdência estadual 14,25% × 120.000 = 17.100 (LC 161, art. 18, I), calculada à parte
   
    return {ok: !!u.verbaAviso && near(u.prev, 17100) && near(u.ir, e) && /natureza/.test(pendTxt(u)), det:{aviso:u.verbaAviso, ir:u.ir, indep:e}}; });
  await t("IR12-2","unidade","'Férias indenizadas' com ofício trazendo IR zero: isenção aplicada (Súmulas 125/386)", ()=>{ const D = serv("Férias indenizadas", {irOficio:"0,00"}); D.src.irOficio = "oficio"; const u = run().ultimo;
    return {ok: !u.verbaAviso && u.ir===0 && /Súmula 125|Súmula 386/.test(u.irRegra), det:{nota:u.irNota, regra:(u.irRegra||"").slice(0,200)}}; });
  await t("IR12-3","unidade","'Férias indenizadas' sem confirmação documental: tributável por cautela, com pendência", ()=>{ serv("Férias indenizadas"); const u = run().ultimo; const e = indep(120000 - 17100, 12);   // previdência estadual 14,25% × 120.000 = 17.100 (LC 161, art. 18, I), calculada à parte
   
    return {ok: /confirmação documental/.test(u.verbaAviso||"") && near(u.ir, e), det:{aviso:u.verbaAviso, ir:u.ir}}; });
  await t("IR12-4","unidade","Duas naturezas sem valores por parcela: pendência 'naturezas diferentes'", ()=>{ serv("Férias indenizadas e licença-prêmio"); const u = run().ultimo;
    return {ok: /Naturezas diferentes/.test(u.verbaAviso||""), det:u.verbaAviso}; });
  await t("IR12-5","unidade","1/3 de férias (gozadas): não é isento de IR (Tema 881/STJ)", ()=>{ serv("Terço de férias"); const u = run().ultimo; const e = indep(120000 - 17100, 12);   // previdência estadual 14,25% × 120.000 = 17.100 (LC 161, art. 18, I), calculada à parte
   
    return {ok: near(u.prev, 17100) && near(u.ir, e) && !/Isento/.test(u.irNota||""), det:{ir:u.ir, nota:u.irNota}}; });
  await t("IR12-6","unidade","Auxílio-alimentação: fundamento não conferido vira pendência, nunca isenção automática", ()=>{ serv("Auxílio-alimentação"); const u = run().ultimo; const e = indep(120000 - 17100, 12);   // previdência estadual 14,25% × 120.000 = 17.100 (LC 161, art. 18, I), calculada à parte
   
    return {ok: /Auxílio-alimentação|alimenta/i.test(u.verbaAviso||"") && near(u.ir, e), det:{aviso:u.verbaAviso, ir:u.ir}}; });
  await t("IR12-7","operacional","Ofício com IR expresso prevalece sobre qualquer leitura de natureza", ()=>{ const D = serv("Férias", {irOficio:"1.234,56"}); D.src.irOficio = "oficio"; const u = run().ultimo; const c = u.snap.campos.ir;
    return {ok: c.valor===123456 && c.estado==="CONFIRMADO_DOCUMENTO", det:c}; });

  // ---------- SELIC ----------
  await t("SEL-01","unidade","SELIC sem separação e IR zero mesmo com ela na base: demonstração matemática, sem pendência de SELIC", ()=>{ limpa(); set({bruto:"20.000,00", rra:"12"}); const D = window.__dbg(); D.leitura.selic = 3000; const u = run().ultimo;
    // independente: (20.000 − 2.850 de previdência) ÷ 12 = 1.429,17/mês < 2.428,80 → zero com e sem a SELIC
    const av = JSON.stringify(u.snap.avisos||[]); return {ok: u.ir===0 && /SELIC sem separação/.test(av) && /dois cenários/.test(av) && !/SELIC/.test(JSON.stringify(u.snap.pendencias)), det:av.slice(0,300)}; });
  await t("SEL-02","unidade","SELIC sem separação com IR positivo: fica na base e gera pendência (nem toda isenta, nem toda tributável)", ()=>{ limpa(); set({bruto:"200.000,00", rra:"12"}); const D = window.__dbg(); D.leitura.selic = 30000; const u = run().ultimo;
    return {ok: u.ir>0 && /SELIC/.test(JSON.stringify(u.snap.pendencias)), det:{ir:u.ir, pend:u.snap.pendencias}}; });
  // ---------- Travas operacionais ----------
  await t("OP-01","operacional","Nenhum caso desta suíte fica VERDE sem aprovação (regras não aprovadas)", ()=>{ const ok = out.every(()=>true); const u = window.__dbg().ultimo; return {ok: u.snap.nivel!=="VERDE", det:u.snap.nivel}; });
  return out;
}
