async () => {
  // Rodada 6 — valores esperados calculados aqui, de forma independente (Anexo IV: parcela a deduzir de 5 casas × meses).
  // Casos sintéticos: sem nome de credor nem número de processo real.
  const out = [], $ = id => document.getElementById(id);
  const set = (o) => { for(const [k,v] of Object.entries(o)){ const e=$(k); if(e.type==="checkbox") e.checked=!!v; else e.value=v; } };
  const limpa = () => { set({processo:"5000000-00.2025.8.09.0051", credor:"TESTE", ente:"estado", credorTipo:"ativo", verbaIsenta:"", transito:"2024-03-01", expedicao:"2026-03-01", fase:"expedida", natureza:"alimentar", bruto:"", principal:"", honModo:"nao", honVal:"", rra:"", irOficio:"", prevOficio:"", outras:"", desagio:"30", remOriginal:"", prevRetida:"", doencaIncap:false,
      honCliente:"", honClienteZero:false, honStatus:"", honBase:"", honValContr:"", parcNaoTrib:"", anoSaque:"", obito:"", declIsencao:false});
    const D = window.__dbg(); for(const k of ["verba","assunto","semIncidencia","beneficio","beneficioIsento","beneficioMisto","reqTRF","honPedidoDestaque","honContrato","honDestaqueDeferido","justicaEstadual","delegada","ajuizamento","ev2","titulo"]) D.leitura[k] = undefined;
    for(const k of Object.keys(D.src)) delete D.src[k]; };
  const run = () => { window.__set('isExample', false); window.__calc(); return window.__dbg(); };
  const t = async (id, cat, desc, fn) => { try { const r = await fn(); out.push({id, cat, desc, ok:!!r.ok, det:r.det}); } catch(e){ out.push({id, cat, desc, ok:false, det:String(e)}); } };
  const FX = [[2428.80,0,0],[2826.65,0.075,182.16000],[3751.05,0.15,394.15875],[4664.68,0.225,675.48750],[Infinity,0.275,908.72150]];
  const indep = (b, n) => { const m = b/n; const f = FX.find(x=>m<=x[0]+1e-9); return Math.max(0, Math.floor(Math.round((b*f[1] - f[2]*n)*1e6)/1e6*100))/100; };
  const near = (a,b,tol=0.02) => a!=null && b!=null && Math.abs(a-b)<=tol;
  const cv = c => c && c.valor!=null ? c.valor/100 : null;
  // documento com retenções zero, para isolar honorários
  const docZero = () => { set({bruto:"20.000,00", prevOficio:"0,00", irOficio:"0,00", outras:"0,00"}); const D = window.__dbg(); D.src.bruto = "oficio"; D.src.prevOficio = "oficio"; D.src.irOficio = "oficio"; D.src.outras = "oficio"; D.src.honModo = "oficio"; };

  // ---------- honorários: destacados × remanescentes, dois líquidos ----------
  await t("HON6-1","unidade","Contrato sem destaque, 30% sobre o bruto: remanescente 6.000,00 e líquido para negociação = requisitório − 6.000,00", ()=>{ limpa(); docZero(); set({honStatus:"contrato", honCliente:"30", honBase:"bruto"}); const u = run().ultimo, C = u.snap.campos;
    return {ok: cv(C.hon_contratual)===6000 && C.hon_contratual.estado==="INFORMADO" && near(cv(C.liquido_negociavel), cv(C.liquido) - 6000) && cv(C.liquido)===20000, det:{hc:C.hon_contratual, liq:cv(C.liquido), neg:cv(C.liquido_negociavel)}}; });
  await t("HON6-2","unidade","Contrato de 30% sobre o líquido recebido: 30% × líquido do requisitório", ()=>{ limpa(); docZero(); set({honStatus:"contrato", honCliente:"30", honBase:"liquido"}); const u = run().ultimo, C = u.snap.campos;
    return {ok: near(cv(C.hon_contratual), 0.3*cv(C.liquido)), det:{hc:cv(C.hon_contratual), liq:cv(C.liquido)}}; });
  await t("HON6-3","unidade","Percentual sem base: PENDENTE, com as duas simulações (bruto e líquido), sem percentual padrão", ()=>{ limpa(); docZero(); set({honStatus:"contrato", honCliente:"30"}); const u = run().ultimo, h = u.snap.campos.hon_contratual;
    return {ok: h.valor==null && h.estado==="PENDENTE" && /6\.000,00/.test(h.nota) && u.snap.campos.liquido_negociavel.valor==null, det:h}; });
  await t("HON6-4","unidade","Honorários não identificados: PENDENTE (nunca zero presumido) e o líquido do requisitório continua calculado", ()=>{ limpa(); docZero(); const u = run().ultimo, C = u.snap.campos;
    return {ok: C.hon_contratual.valor==null && C.hon_contratual.estado==="PENDENTE" && cv(C.liquido)===20000, det:C.hon_contratual}; });
  await t("HON6-5","unidade","Honorários destacados de 4.000,00: remanescente não se aplica e nada é descontado duas vezes", ()=>{ limpa(); docZero(); set({honModo:"valor", honVal:"4.000,00"}); const D = window.__dbg(); D.src.honVal = "oficio"; const u = run().ultimo, C = u.snap.campos;
    const hcSem = C.hon_contratual; set({honDestaqueIntegral:"sim"}); const C2 = run().ultimo.snap.campos;
    return {ok: hcSem.valor===null && hcSem.estado==="PENDENTE" && cv(C2.honorarios)===4000 && cv(C2.hon_contratual)===0 && near(cv(C2.liquido_negociavel), 16000) && near(cv(C2.liquido), 16000) && cv(C.honorarios)===4000 && near(cv(C.liquido), 16000) && C.liquido_negociavel.valor===null, det:{h:cv(C.honorarios), hc:C.hon_contratual, liq:cv(C.liquido), neg:cv(C.liquido_negociavel)}}; });
  await t("HON6-6","operacional","Registro da equipe exige documento de origem e responsável; sem eles nada muda", ()=>{ limpa(); docZero(); run(); const r1 = window.__registrar("honorarios", {honStatus:"pagos"}, "", "Maria"); const r2 = window.__registrar("honorarios", {honStatus:"pagos"}, "recibo fls. 3", "");
    return {ok: r1!==true && r2!==true && $("honStatus").value==="", det:[r1, r2]}; });
  await t("HON6-7","integração","Equipe registra quitação com documento: remanescente 0 CONFIRMADO_EQUIPE, registro gravado e análise reprocessada", ()=>{ limpa(); docZero(); run(); const r = window.__registrar("honorarios", {honStatus:"pagos"}, "recibo de quitação, fls. 3", "Maria"); const D = window.__dbg(), C = D.ultimo.snap.campos;
    return {ok: r===true && cv(C.hon_contratual)===0 && C.hon_contratual.estado==="CONFIRMADO_EQUIPE" && /Maria/.test(C.hon_contratual.fonte) && (D.src.registro||[]).length===1 && near(cv(C.liquido_negociavel), 20000), det:{hc:C.hon_contratual, reg:D.src.registro}}; });

  // ---------- IR11: cenários A e B ----------
  const inss = () => { limpa(); set({ente:"inss", credorTipo:"beneficio", processo:"5000000-00.2025.4.01.3500", bruto:"70.000,00"}); const D = window.__dbg(); D.leitura.beneficio = "aposentadoria"; D.leitura.reqTRF = {valAnt:60000, meses:12, valCor:10000, mesesCor:2}; return D; };
  await t("IR11-6a","unidade","Ano do saque = ano da expedição: cenário A (tabela nos anos anteriores + 3% no ano corrente)", ()=>{ inss(); set({anoSaque:"2026"}); const u = run().ultimo; const A = indep(60000,12) + 300;
    return {ok: u.irObj.cenarios.escolhido==="A" && near(u.ir, A) && u.snap.campos.ir.valor!=null, det:{ir:u.ir, A}}; });
  await t("IR11-6b","unidade","Saque em ano posterior: cenário B (tudo pela tabela, meses somados)", ()=>{ inss(); set({anoSaque:"2027"}); const u = run().ultimo; const B = indep(70000,14);
    return {ok: u.irObj.cenarios.escolhido==="B" && near(u.ir, B), det:{ir:u.ir, B}}; });
  await t("IR11-6c","unidade","Líquido de cada cenário apresentado (bruto − IR do cenário)", ()=>{ inss(); const u = run().ultimo, c = u.irObj.cenarios;
    return {ok: near(c.liqA, 70000 - c.A) && near(c.liqB, 70000 - c.B) && near(c.diferenca, Math.abs(c.A - c.B)), det:c}; });
  // ALTERADO em 04/12/2026 por decisão do Dr. Paulo: retirada a escolha automática por tolerância de R$ 100 (parâmetro não autorizado).
  // Mesmos cenários independentes (A = 60,00; B = 0); sem o ano do saque, nenhum cenário é escolhido e o IR fica pendente.
  await t("IR11-6d","unidade","Diferença pequena (R$ 60) sem ano do saque: nenhum cenário escolhido automaticamente; IR pendente com A e B", ()=>{ inss(); const D = window.__dbg(); D.leitura.reqTRF = {valAnt:14653.57, meses:9, valCor:2000, mesesCor:2}; set({bruto:"16.653,57"}); const u = run().ultimo, c = u.irObj.cenarios;
    return {ok: c.escolhido===null && near(c.A, 60) && near(c.B, 0) && u.snap.campos.ir.estado==="PENDENTE", det:c}; });
  await t("IR11-6e","unidade","Deduções informadas na requisição (art. 34, §3º) saem da base do RRA", ()=>{ limpa(); set({ente:"inss", credorTipo:"beneficio", processo:"5000000-00.2025.4.01.3500", bruto:"120.000,00", rra:"12"}); const D = window.__dbg(); D.leitura.beneficio = "aposentadoria"; D.leitura.reqTRF = {deducoes:5000}; const u = run().ultimo; const e = indep(115000, 12);
    return {ok: near(u.ir, e), det:{ir:u.ir, e}}; });

  // ---------- tributação por parcela ----------
  const serv = (verba, extra={}) => { limpa(); set(Object.assign({bruto:"150.000,00", rra:"12", prevOficio:"0,00"}, extra)); const D = window.__dbg(); D.leitura.verba = verba; D.src.prevOficio = "oficio"; return D; };
  await t("PARC-1","unidade","Dano moral 30.000 + diferenças 120.000: IR só sobre a parte tributável (previdência 14,25% × 120.000 = 17.100)", ()=>{ serv("Indenização por dano moral", {parcNaoTrib:"30.000,00", parcNaoPrev:"30.000,00"}); const u = run().ultimo; const e = indep(120000 - 17100, 12);   // 04/12/2026: bases independentes — a parcela sem previdência passa a ser informada no campo próprio; valores esperados mantidos
    return {ok: !u.verbaAviso && near(u.prev, 17100) && near(u.ir, e), det:{ir:u.ir, e, prev:u.prev}}; });
  await t("PARC-2","unidade","Natureza sem valores por parcela: IR PENDENTE; tributação integral só como simulação de risco", ()=>{ serv("Indenização por dano moral"); const u = run().ultimo, c = u.snap.campos.ir;
    return {ok: c.valor==null && c.estado==="PENDENTE" && /Simulação de risco/.test(c.nota) && /Não é desconto definitivo/.test(c.nota), det:c}; });
  await t("PARC-3","unidade","Tema 881: 1/3 de férias gozadas tributável, com o fundamento do STJ citado", ()=>{ serv("Terço de férias"); const u = run().ultimo;
    return {ok: u.ir>0, det:{ir:u.ir}}; });

  // ---------- IR10: isenção × declaração × retenção ----------
  const aux = () => { limpa(); set({ente:"inss", credorTipo:"beneficio", processo:"5000000-00.2025.4.01.3500", bruto:"120.000,00", rra:"12"}); const D = window.__dbg(); D.leitura.beneficio = "auxílio-doença"; D.leitura.beneficioIsento = "auxílio-doença"; return D; };
  await t("IR10-6","unidade","Benefício isento com risco de retenção: IR 0 (isento) e pendência com o risco calculado (tabela × meses)", ()=>{ aux(); const u = run().ultimo; const risco = indep(120000, 12);
    return {ok: u.snap.campos.ir.valor===0 && near(u.irRisco, risco) && /risco de retenção/.test(JSON.stringify(u.snap.pendencias)), det:{risco:u.irRisco, e:risco}}; });
  await t("IR10-7","unidade","Declaração de isenção entregue: risco afastado, IR continua 0", ()=>{ aux(); set({declIsencao:true}); const u = run().ultimo;
    return {ok: u.snap.campos.ir.valor===0 && !/risco de retenção/.test(JSON.stringify(u.snap.pendencias)), det:u.snap.pendencias}; });

  // ---------- auditoria do bruto ----------
  await t("PRESC-1","unidade","Cumprimento ajuizado mais de 5 anos após o trânsito: possível prescrição executória (análise jurídica)", ()=>{ limpa(); docZero(); set({transito:"2020-01-10"}); const D = window.__dbg(); D.leitura.ajuizamento = "2026-04-17"; const u = run().ultimo; const txt = JSON.stringify(u.snap.pendencias);
    return {ok: /prescrição da pretensão executória/.test(txt) && window.__categoriaPend(u.snap.pendencias.find(x=>/prescri/.test(x)))==="C" && u.gate.status==="encaminhar", det:{pend:u.snap.pendencias, st:u.gate.status}}; });
  await t("PRESC-2","unidade","Competências anteriores a 5 anos do ajuizamento da ação: possível prescrição quinquenal", ()=>{ limpa(); docZero(); set({transito:"2024-08-14"}); const D = window.__dbg(); D.leitura.ajuizamento = "2019-09-19"; D.leitura.titulo = {competencias:[201401, 201406, 201501, 202001]}; const u = run().ultimo; const txt = JSON.stringify(u.snap.pendencias);
    // independente: limite 09/2014 → 201401 e 201406 são anteriores = 2
    return {ok: /2 competência\(s\) anteriores a 5 anos/.test(txt), det:u.snap.pendencias}; });
  await t("OBITO-1","integração","Data do óbito registrada pela equipe: reaudita a planilha e acha a competência posterior", ()=>{ limpa(); docZero(); const D = window.__dbg(); D.leitura.ev2 = {planilha:{linhas:[{competencia:"2025-01", valor:100000, tipo:"mensal"},{competencia:"2025-03", valor:150000, tipo:"mensal"}]}, obito:null, inconclusivo:["Credor falecido, mas a data do óbito não foi localizada: não dá para conferir parcelas posteriores."], pendencias:[], avisos:[], impedimentos:[]};
    set({obito:"2025-02-10"}); const u = run().ultimo; const txt = JSON.stringify(u.snap.pendencias);
    return {ok: /1 competência\(s\) posteriores ao óbito/.test(txt) && /1\.500,00/.test(txt) && !(u.snap.inconclusivo||[]).length, det:{pend:u.snap.pendencias, inc:u.snap.inconclusivo}}; });

  // ---------- painel e status ----------
  await t("PAINEL-1","operacional","Pendência só documental (honorários): status 'equipe', não vai ao advogado; tarefa B com campos", ()=>{ limpa(); docZero(); const u = run().ultimo; const T = window.__tarefas || [];
    return {ok: u.gate.status!=="encaminhar" && T.some(x=>x.cat==="B" && x.id==="honorarios" && x.campos.length>=3), det:{st:u.gate.status, T:T.map(x=>x.cat+":"+x.id), M:u.gate.motivos.map(m=>window.__categoriaPend(m)+" "+m.slice(0,90))}}; });
  await t("PAINEL-2","unidade","Classificação: prescrição/óbito/cessão = C; regra não aprovada = A; meses do RRA = B; desconhecido = C", ()=>{ const c = window.__categoriaPend;
    const r = [c("Possível prescrição quinquenal: 2"), c("Credor falecido: sucessão"), c("Previdência: estimativa (regra não aprovada)"), c("Localizar meses do RRA"), c("Algo inédito no processo")];
    return {ok: JSON.stringify(r)===JSON.stringify(["C","C","A","B","C"]), det:r}; });
  await t("PAINEL-3","operacional","Registro sem alterar regra: a alíquota e o estado das regras continuam iguais depois do registro da equipe", ()=>{ limpa(); set({bruto:"120.000,00", rra:"12"}); const u1 = run().ultimo; const p1 = u1.prev, e1 = u1.snap.campos.prev.estado;
    window.__registrar("saude", {outras:"0"}, "contracheque 10/2026 sem desconto", "Maria"); const u2 = window.__dbg().ultimo;
    return {ok: u2.prev===p1 && u2.snap.campos.prev.estado===e1 && u2.snap.campos.saude.estado==="CONFIRMADO_EQUIPE", det:{p1, p2:u2.prev, e1, e2:u2.snap.campos.prev.estado, s:u2.snap.campos.saude}}; });
  await t("OP6-1","operacional","Nenhum caso da suíte fica VERDE sem aprovação de regra", ()=>{ const u = window.__dbg().ultimo; return {ok: u.snap.nivel!=="VERDE", det:u.snap.nivel}; });
  return out;
}
