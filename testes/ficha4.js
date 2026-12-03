async () => {
  const out = [], $ = id => document.getElementById(id);
  const set = (o) => { for(const [k,v] of Object.entries(o)){ const e=$(k); if(e.type==="checkbox") e.checked=!!v; else e.value=v; } };
  const limpa = () => { set({processo:"5000000-00.2025.8.09.0051", credor:"TESTE", ente:"estado", credorTipo:"ativo", verbaIsenta:"", transito:"2024-03-01", expedicao:"2026-03-01", fase:"expedida", natureza:"alimentar", bruto:"", principal:"", honModo:"nao", honVal:"", rra:"", irOficio:"", prevOficio:"", outras:"", desagio:"30", remOriginal:"", prevRetida:"", doencaIncap:false}); };
  const run = () => { window.__set('isExample', false); window.__calc(); return window.__dbg(); };
  const t = async (id, desc, fn) => { try { const r = await fn(); out.push({id, desc, ok:!!r.ok, det:r.det}); } catch(e){ out.push({id, desc, ok:false, det:String(e)}); } };
  await t("UI-HON-01","Honorários contratuais descontados uma única vez do líquido", ()=>{ limpa(); set({bruto:"100.000,00", honModo:"pct", honVal:"30", prevOficio:"10.000,00", irOficio:"5.000,00", rra:"20"}); const D = run(), u = D.ultimo;
    const sn = u.snap, txt = document.getElementById("m2Liq").innerText;
    return {ok: Math.abs(u.liqRecalc - (100000 - 30000 - 10000 - u.ir)) < 0.01 && Math.abs(u.hon - 30000) < 0.01 && !(u.honCli>0), det:{liq:u.liqRecalc, hon:u.hon, resumo:txt.slice(0,160)}}; });
  await t("UI-LIQ-01","Resumo do líquido: ESTIMADO quando há desconto digitado sem documento, com o motivo", ()=>{ const txt = $("m2Liq").innerText; return {ok:/ESTIMADO|PENDENTE/.test(txt) && /IR|Previdência/.test(txt), det:txt.slice(0,300)}; });
  await t("UI-TMP-01","Temporário sem remuneração original: previdência pendente, sem valor inventado", ()=>{ limpa(); set({credorTipo:"temporario", bruto:"12.000,00", rra:"12"}); const u = run().ultimo;
    return {ok: u.prevSemLei===true && u.prev===0 && u.snap.campos.prev.valor==null && /PENDENTE/.test(u.snap.campos.prev.estado), det:{nota:u.prevNota, estado:u.snap.campos.prev.estado}}; });
  await t("UI-TMP-02","Temporário com remuneração original e competências: RGPS estimado por competência", ()=>{ limpa(); set({credorTipo:"temporario", bruto:"12.000,00", rra:"12", remOriginal:"3.000,00"});
    const D = window.__dbg(); D.leitura.titulo = {competencias:[202501,202502,202503,202504,202505,202506,202507,202508,202509,202510,202511,202512]}; const u = run().ultimo;
    // independente: por mês original 3.000, diferença 1.000 → 373,41 − 253,41 = 120,00 × 12
    return {ok: Math.abs(u.prev - 1440) < 0.02 && u.snap.campos.prev.estado==="ESTIMADO" && /RGPS01/.test(u.snap.campos.prev.fonte), det:{prev:u.prev, est:u.snap.campos.prev.estado, fonte:u.snap.campos.prev.fonte}}; });
  await t("UI-TMP-03","Temporário com contribuição já retida informada: abate a retida", ()=>{ set({prevRetida:"2.400,00"}); const u = run().ultimo;
    // independente: 12 × (373,41 − 200,00) = 2.080,92
    return {ok: Math.abs(u.prev - 2080.92) < 0.02, det:u.prev}; });
  await t("UI-DOE-01","Campo de doença incapacitante só aparece para aposentado de Goiânia", ()=>{ limpa(); set({ente:"goiania", credorTipo:"aposentado"}); $("credorTipo").dispatchEvent(new Event("change",{bubbles:true})); run(); const a = $("wrapDoenca").style.display;
    set({ente:"estado"}); $("ente").dispatchEvent(new Event("change",{bubbles:true})); run(); const b = $("wrapDoenca").style.display; return {ok:a==="" && b==="none", det:[a,b]}; });
  await t("UI-BANCO-01","Previdência estadual calculada pela lei fica ESTIMADA enquanto a regra não for aprovada", ()=>{ limpa(); set({bruto:"30.000,00", rra:"12"}); const D = window.__dbg(); D.leitura.titulo = {competencias:[202301,202302,202303]}; const u = run().ultimo; const c = u.snap.campos.prev;
    return {ok: c.estado==="ESTIMADO" && /G04/.test(c.fonte) && /aguardando aprovação/.test(c.fonte), det:c}; });
  return out;
}
