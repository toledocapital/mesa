p='/home/claude/mesa-repo/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:120], s.count(a)); s=s.replace(a,b)

# ---------- 1. resultado financeiro único ----------
rep('''function dv(u,k,neg){ if(pendSnap(u,k)) return "pendente"; const v = u[k]||0; return brl(neg ? -v : v); }''',
'''/* Valor ADOTADO de cada rubrica (o do núcleo/snapshot: documento quando há; senão o cálculo). O recálculo independente da Mesa
   aparece em separado (finUnificado().recalculo) e nunca substitui em silêncio uma retenção oficial. */
const CAMPO_DE = {ir:"ir", prev:"prev", outras:"saude", hon:"honorarios"};
function dv(u,k,neg){ if(pendSnap(u,k)) return "pendente"; const ck = CAMPO_DE[k], c = u.snap && ck && u.snap.campos[ck];
  const v = c && c.valor!=null ? M2.reais(c.valor) : (u[k]||0); return brl(neg ? -v : v); }
/* Rodada 7 (homologação 3): um só resultado financeiro para tela, parecer, dossiê, fila, snapshot e precificação. */
function finUnificado(u){
  const S = u && u.snap, C = S ? S.campos : {}, val = k => C[k] && C[k].valor!=null ? M2.reais(C[k].valor) : null, est = k => C[k] ? C[k].estado : "PENDENTE";
  const R = {bruto: val("bruto"), prev: val("prev"), ir: val("ir"), saude: val("saude"), honDest: val("honorarios"), liqReq: val("liquido"), honRem: val("hon_contratual"), liqNeg: val("liquido_negociavel"),
    estado: {bruto:est("bruto"), prev:est("prev"), ir:est("ir"), saude:est("saude"), honDest:est("honorarios"), liqReq:est("liquido"), honRem:est("hon_contratual"), liqNeg:est("liquido_negociavel")},
    precoAutorizado: S && S.gates.preco_autorizado!=null ? M2.reais(S.gates.preco_autorizado) : null, precoSimulado: S && S.gates.preco_simulado!=null ? M2.reais(S.gates.preco_simulado) : null,
    financeiro: S ? S.financeiro : "C", recalculo: []};
  R.baseAutorizada = R.precoAutorizado!=null && R.liqNeg!=null ? R.liqNeg : null;
  R.motivoBase = R.baseAutorizada!=null ? "" : R.liqNeg==null ? "líquido para negociação ainda pendente" : R.financeiro!=="A" ? "valores estimados, informados ou simulados (gate financeiro " + R.financeiro + ")" : "aguarda a aprovação do Dr. Paulo";
  if(C.ir && M2.DOC_OK.has(C.ir.estado) && u.ir!=null && R.ir!=null && Math.abs(u.ir - R.ir) > 0.005) R.recalculo.push(["IR recalculado pela Mesa (não adotado)", u.ir, R.ir]);
  if(u.liqTrib!=null && u.liqRecalc!=null && Math.abs(u.liqRecalc - u.liqTrib) >= 0.05) R.recalculo.push(["Líquido do requisitório recalculado pela Mesa (não adotado)", u.liqRecalc, u.liqTrib]);
  return R;
}
function linhasFin(u){
  const F = finUnificado(u), ROT = e => M2.DOC_OK.has(e) ? "" : e==="PENDENTE" ? "" : " (" + (M2.ROTULO[e] || e).toLowerCase() + ")";
  const vt = (v, e, neg) => v==null ? "pendente" : (neg && v ? "−" : "") + brl(v) + ROT(e);
  const L = [["Bruto requisitado", vt(F.bruto, F.estado.bruto)], ["(−) Previdência / PSS", vt(F.prev, F.estado.prev, 1)], ["(−) Imposto de renda", vt(F.ir, F.estado.ir, 1)],
    ["(−) Plano de saúde e outras deduções", vt(F.saude, F.estado.saude, 1)], ["(−) Honorários destacados no requisitório", vt(F.honDest, F.estado.honDest, 1)],
    ["= Líquido do requisitório", vt(F.liqReq, F.estado.liqReq)], ["(−) Honorários contratuais remanescentes", vt(F.honRem, F.estado.honRem, 1)],
    ["= Líquido disponível para negociação", vt(F.liqNeg, F.estado.liqNeg)],
    ["Base comercial autorizada", F.baseAutorizada!=null ? brl(F.baseAutorizada) : "não autorizada — " + F.motivoBase],
    ["Preço da proposta", F.precoAutorizado!=null ? brl(F.precoAutorizado) + " (autorizado)" : F.precoSimulado!=null ? brl(F.precoSimulado) + " — simulação NÃO AUTORIZADA" : "sem preço — " + (F.liqNeg==null ? "líquido para negociação pendente" : F.financeiro!=="A" ? "gate financeiro " + F.financeiro : "preencher o deságio")]];
  return {F, L};
}''')

# ---------- calc: base = líquido para negociação (nunca o líquido do requisitório nem o bruto) ----------
rep('''    if(lq && lq.valor!=null) ultimo.base = M2.reais(lq.valor);''',
'''    const ln = ultimo.snap.campos.liquido_negociavel;   // rodada 7 (homologação 3): a base é o líquido para negociação
    ultimo.liqReqAdotado = lq && lq.valor!=null ? M2.reais(lq.valor) : null;
    ultimo.base = ln && ln.valor!=null ? M2.reais(ln.valor) : null; ultimo.baseEstado = ln ? ln.estado : "PENDENTE";
    ultimo.baseAutorizada = g2.preco_autorizado!=null && ultimo.base!=null ? ultimo.base : null;''')
rep('''  if(u.base<=0) return {status:"naocomprar", motivos:["Depois das deduções não sobra valor para comprar."]};''',
'''  if(u.base!=null && u.base<=0) return {status:"naocomprar", motivos:["Depois das deduções não sobra valor para comprar."]};''')

# ---------- tela ----------
i = s.index('  let h = `<tr><td>Valor do ofício (sem atualização)</td><td>${brl(u.bruto)}</td></tr>`;')
j = s.index('  h += `<tr><td>Líquido / valor do ofício</td><td>${u.bruto ? pct(u.base/u.bruto*100) : "—"}</td></tr>`;')
j = j + len('  h += `<tr><td>Líquido / valor do ofício</td><td>${u.bruto ? pct(u.base/u.bruto*100) : "—"}</td></tr>`;')
old = s[i:j]
notas = old[old.index('  if(u.irComprador>0) h +='):old.index('  if(u.liqTrib!=null){')]
s = s[:i] + '''  const LF = linhasFin(u); let h = "";
  LF.L.forEach(([a,b],k)=>{ const tot = /^= Líquido disponível|^Base comercial/.test(a); h += `<tr${tot?' class="tot"':""}><td>${esc(a)}</td><td>${esc(b)}</td></tr>`; });
  if(LF.F.recalculo.length){ h += `<tr class="note"><td colspan="2"><b>Recálculo independente da Mesa (não substitui o documento):</b></td></tr>`;
    LF.F.recalculo.forEach(([a,v,d])=>{ h += `<tr class="note"><td>${esc(a)}</td><td>${brl(v)} (documento: ${brl(d)}; diferença ${brl(Math.abs(v-d))})</td></tr>`; }); }
''' + notas + '''  h += `<tr><td>Líquido para negociação / bruto</td><td>${u.bruto && u.base!=null ? pct(u.base/u.bruto*100) : "—"}</td></tr>`;''' + s[j:]

# ---------- parecer: resumo e conclusão ----------
i = s.index('function resumoRows(u){'); j = s.index('\n}\n', i) + 3
s = s[:i] + '''function resumoRows(u){
  const LF = linhasFin(u), r = LF.L.map(x=>[x[0], x[1]]);
  LF.F.recalculo.forEach(([a,v,d])=>r.push(["Recálculo independente — " + a, brl(v) + " (documento: " + brl(d) + ")"]));
  if(u.irComprador>0) r.push(["* IR federal 3%: retido em nome do comprador, não deduzido do líquido", brl(u.irComprador)]);
  r.push(["Modalidade", u.mod + (u.modNota ? " — " + u.modNota : "")]);
  return r;
}
''' + s[j:]
rep('''String(d.row.raw[0]).startsWith("Base de compra")''', '''/^(= Líquido disponível|Base comercial)/.test(String(d.row.raw[0]))''')
rep('''  par(`O valor do ofício é de ${brl(u.bruto)}. Deduzidos honorários (${brl(u.hon)}), previdência (${dv(u,"prev")}), imposto de renda (${dv(u,"ir")}) e demais descontos (${dv(u,"outras")}), a base de compra é de ${brl(u.base)}${u.bruto?` (${pct(u.base/u.bruto*100)} do valor do ofício)`:""}.''',
'''  { const F = finUnificado(u); par(`O bruto requisitado é de ${brl(u.bruto)}. Deduzidos previdência (${dv(u,"prev")}), imposto de renda (${dv(u,"ir")}), saúde e outras deduções (${dv(u,"outras")}) e honorários destacados (${dv(u,"hon")}), o líquido do requisitório é de ${F.liqReq!=null ? brl(F.liqReq) : "valor pendente"}. Descontados os honorários contratuais remanescentes (${F.honRem!=null ? brl(F.honRem) : "pendentes"}), o líquido disponível para negociação é de ${F.liqNeg!=null ? brl(F.liqNeg) + (M2.DOC_OK.has(F.estado.liqNeg) ? "" : " (" + (M2.ROTULO[F.estado.liqNeg]||F.estado.liqNeg).toLowerCase() + ")") : "valor ainda pendente"}. Base comercial autorizada: ${F.baseAutorizada!=null ? brl(F.baseAutorizada) : "não autorizada (" + F.motivoBase + ")"}.${F.precoAutorizado!=null ? " Preço autorizado: " + brl(F.precoAutorizado) + "." : F.precoSimulado!=null ? " Simulação de preço NÃO AUTORIZADA: " + brl(F.precoSimulado) + "." : ""}`); }
  if(false) par(`''')
# dossiê
rep('''  L.push("Bruto: "+brl(u.bruto)+" · Previdência: "+dv(u,"prev")+" · IR: "+dv(u,"ir")+" · Base de compra: "+brl(u.base));''',
'''  { const LF = linhasFin(u); LF.L.forEach(([a,b])=>L.push(a + ": " + b)); LF.F.recalculo.forEach(([a,v,d])=>L.push("Recálculo independente — " + a + ": " + brl(v) + " (documento: " + brl(d) + ")")); }''')
# proposta: só com base autorizada
rep('''  if(!ultimo || !ultimo.base){ $("toast").textContent = "Calcule uma análise antes de gerar a proposta."; return; }''',
'''  if(!ultimo || ultimo.base==null){ $("toast").textContent = "Proposta bloqueada: o líquido para negociação ainda está pendente."; return; }
  if(!isExample && ultimo.baseAutorizada==null){ $("toast").textContent = "Proposta bloqueada: não há base comercial autorizada (" + finUnificado(ultimo).motivoBase + ")."; return; }''')
rep('''  const liquido = u.base || 0;''','''  const liquido = (u.baseAutorizada!=null ? u.baseAutorizada : u.base) || 0;   // proposta só sai com base autorizada (exemplo usa a base)''')
open(p,'w',encoding='utf-8').write(s); print('ok r7i')
