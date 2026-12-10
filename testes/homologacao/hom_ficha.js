async (casos) => {
  const $ = id => document.getElementById(id), out = [];
  const set = (o) => { for(const [k,v] of Object.entries(o)){ const e=$(k); if(!e) throw new Error("campo inexistente: "+k); if(e.type==="checkbox") e.checked=!!v; else e.value=v; } };
  const limpa = () => { set({processo:"", credor:"", ente:"estado", credorTipo:"ativo", verbaIsenta:"", transito:"", expedicao:"", fase:"expedida", natureza:"alimentar", bruto:"", principal:"", honModo:"nao", honVal:"", rra:"", irOficio:"", prevOficio:"", outras:"", desagio:"30", remOriginal:"", prevRetida:"", doencaIncap:false,
      honCliente:"", honClienteZero:false, honStatus:"", honBase:"", honValContr:"", parcNaoTrib:"", anoSaque:"", obito:"", declIsencao:false, parcNaoPrev:"", compValores:"", honPago:"", honDispensado:"", honDestaqueIntegral:""});
    const D = window.__dbg(); for(const k of Object.keys(D.leitura)) D.leitura[k] = undefined; for(const k of Object.keys(D.src)) delete D.src[k]; };
  for(const c of casos){
    limpa(); set(c.ficha); const D = window.__dbg(); for(const k of c.doc) D.src[k] = "oficio"; Object.assign(D.leitura, c.leitura||{});
    window.__set('isExample', false); window.__calc(); await new Promise(r=>setTimeout(r,400)); window.__calc(); await new Promise(r=>setTimeout(r,400)); const U = window.__dbg().ultimo, S = U.snap, C = S.campos;
    const v=k=>C[k]?{valor:C[k].valor==null?null:C[k].valor/100, estado:C[k].estado, fonte:C[k].fonte, nota:C[k].nota}:null;
    out.push({id:c.id, mod:U.mod, nivel:S.nivel, fin:S.gates&&S.gates.financeiro, op:S.gates&&S.gates.operacional,
      campos:Object.fromEntries(['bruto','prev','ir','saude','honorarios','liquido','hon_contratual','liquido_negociavel'].map(k=>[k,v(k)])),
      prevRegras:U.prevRegrasIds, falhas:S.falhas, pend:S.pendencias, tarefas:window.__tarefasCaso(U).map(t=>({cat:t.cat,id:t.id,txt:t.titulo||t.t})), riscos:(U.R||[]).map(r=>r[0]+': '+r[1].slice(0,200)), irNota:U.irNota||null});
  }
  return out;
}
