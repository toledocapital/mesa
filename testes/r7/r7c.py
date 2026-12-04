p='/home/claude/mesa-repo/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:120], s.count(a)); s=s.replace(a,b)
def seg(a, b, start=0):
    i = s.index(a, start); j = s.index(b, i); return i, j

# ---------- ano do recebimento ----------
rep('function regrasDaCompetencia(ente, tipo, fx, k, dobro){', r'''/* Ano do recebimento: o informado (efetivo ou previsto pela equipe) prevalece; sem ele, previsão automática pela modalidade da
   requisição (RPV: expedição + 2 meses, CPC 535 §3º II; precatório: apresentado até 1º/02 → pago no ano seguinte, depois disso
   em dois anos — CF 100 §5º). Sem expedição nem ano informado: ano desconhecido (o IR vira projeção). */
function anoRecebimento(f, L){
  const a = String(f.anoSaque||"").trim(); if(/^\d{4}$/.test(a)) return {ano:+a, origem:"informado"};
  const e = f.expedicao || ""; if(!/^\d{4}-\d{2}-\d{2}/.test(e)) return {ano:null, origem:"desconhecido"};
  const y = +e.slice(0,4), m = +e.slice(5,7), d = +e.slice(8,10), tipo = L && L.modalidadeReq ? L.modalidadeReq.tipo : (L && L.precExpedido ? "Precatório" : null);
  if(tipo==="RPV") return {ano: m>=11 ? y+1 : y, origem:"previsto (RPV: expedição + 2 meses)"};
  if(tipo==="Precatório") return {ano: (m<2 || (m===2 && d<=1)) ? y+1 : y+2, origem:"previsto (precatório: CF, art. 100, §5º)"};
  return {ano:null, origem:"desconhecido (modalidade não identificada)"};
}
function regrasDaCompetencia(ente, tipo, fx, k, dobro){''')

# ---------- calc: IR com ano do recebimento e sem zero por falta de tabela ----------
i, j = seg('  let irIsencaoLegal = null, irRisco = null; let irPendente', '\n  const ir = irObj.ir, outras = num(f.outras) || 0;')
blk = s[i:j]
blk = blk.replace('irRRA(', 'irRRAc(')
pre = r'''  const anoRec = anoRecebimento(f, leitura); let irProjetado = null, irAnoTabela = null;
  const irRRAc = (b, n) => { const o = irRRA(b, n, anoRec.ano); if(o.ir==null && o.projecao && o.projecao.ir!=null){ o.ir = o.projecao.ir; o.projetado = true; irProjetado = o.projecao.motivo; irAnoTabela = o.projecao.anoTabela; } else if(o.anoTabela) irAnoTabela = o.anoTabela; return o; };
'''
s = s[:i] + pre + blk + s[j:]

# ---------- calc: previdência por competência ----------
rep('''      const R = regraPrev(f.ente, f.credorTipo, Math.max(0,bruto - pnt), nm, comps, exp || hoje(), {doencaIncap: f.credorTipo==="aposentado" && !!f.doencaIncap});
      prevRegrasIds = R.regras || [];''',
'''      // Rodada 7: valores de cada competência — da equipe (campo) ou da memória da CUC; nunca rateio silencioso
      const eqL = lerValoresCompetencia(f.compValores), cucL = [];
      if(!eqL.length && leitura.cucComp){ const ag = new Map(); leitura.cucComp.linhas.filter(x=>!/INSS|Sem Inc/.test(x.regime) && x.principalCorr!=null).forEach(x=>{ const o = ag.get(x.k) || {k:x.k, valor:0, provento:null, retida:null}; o.valor += x.principalCorr; if(x.tipo==="mensal" && x.remun!=null) o.provento = x.remun; if(x.tipo==="mensal" && x.prevFolha!=null) o.retida = x.prevFolha; ag.set(x.k, o); }); cucL.push(...ag.values()); }
      const linhasPrev = eqL.length ? eqL : cucL;
      const R = regraPrev(f.ente, f.credorTipo, Math.max(0, bruto - pnt - (num(f.parcNaoPrev)||0)), nm, comps, exp || hoje(), {doencaIncap: f.credorTipo==="aposentado" && !!f.doencaIncap, linhas: linhasPrev.length ? linhasPrev : undefined});
      prevRegrasIds = R.regras || []; prevExato = R.exato; prevMotor = R.motor; prevCob = R.cobertura; prevLinhas = R.linhas; prevOrigemComp = eqL.length ? "equipe" : cucL.length ? "memória da CUC" : null;''')
rep('''        prev = R.prev; prevNota = (PREV_LEI[f.ente].nome) + " (" + R.aliqTxt + ")";''',
'''        prev = R.prev!=null ? R.prev : R.estimativa; prevNota = (PREV_LEI[f.ente].nome) + " (" + R.aliqTxt + ")" + (R.exato ? "" : " — estimativa");''')
rep('prevSemLei = false, rgps = null, prevRegrasIds = [];', 'prevSemLei = false, rgps = null, prevRegrasIds = [], prevExato = false, prevMotor = null, prevCob = null, prevLinhas = [], prevOrigemComp = null;')
# lerMemoriaCUC: guardar principal corrigido
rep('linhas.push({k, tipo: m[1] ? "mensal" : "13", principal: antes[0], total: antes[antes.length-1], regime,',
    'linhas.push({k, tipo: m[1] ? "mensal" : "13", principal: antes[0], principalCorr: antes.length>=3 ? antes[2] : null, total: antes[antes.length-1], regime,')

# ---------- modalidade: a requisição prevalece sobre o valor ----------
rep('''  else if(T.valor){ mod = bruto <= T.valor ? "RPV" : "Precatório"; modNota = `Teto ${T.sm_n ? T.sm_n+" SM = " : ""}${brl(T.valor)}`; }
''','''  else if(T.valor){ mod = bruto <= T.valor ? "RPV" : "Precatório"; modNota = `Teto ${T.sm_n ? T.sm_n+" SM = " : ""}${brl(T.valor)}`; }
  let modDivergeValor = null;
  if(leitura.modalidadeReq){ const mr = leitura.modalidadeReq.tipo;   // Rodada 7: a modalidade expressa na requisição vigente prevalece
    if(mod!=="Indefinida" && mod!==mr) modDivergeValor = `Pelo valor seria ${mod} (${modNota}), mas a requisição vigente foi expedida como ${mr} (mov. ${leitura.modalidadeReq.mov}). Prevalece a requisição; conferir se houve renúncia ao excedente ou erro.`;
    mod = mr; modNota = `${mr} expedido (mov. ${leitura.modalidadeReq.mov})` + (T.valor ? ` · teto ${brl(T.valor)}` : ""); }
''')

# ---------- honorários: pagos / dispensados / total contratado ----------
rep('''  if(semDestaque && !honZero){ if(honValC>0) honCli = honValC; else if(honCliPct>0 && f.honBase==="bruto") honCli = bruto*honCliPct/100; }''',
'''  const honPagoV = num(f.honPago) || 0, honDispV = num(f.honDispensado) || 0;
  if(semDestaque && !honZero){ if(honValC>0) honCli = Math.max(0, honValC - honPagoV - honDispV); else if(honCliPct>0 && f.honBase==="bruto") honCli = Math.max(0, bruto*honCliPct/100 - honPagoV - honDispV); }''')

# ultimo: novos campos
rep('  ultimo.irPendente = irPendente;', '  ultimo.anoRec = anoRec; ultimo.irProjetado = irProjetado; ultimo.irAnoTabela = irAnoTabela; ultimo.prevExato = prevExato; ultimo.prevMotor = prevMotor; ultimo.prevCob = prevCob; ultimo.prevLinhas = prevLinhas; ultimo.prevOrigemComp = prevOrigemComp; ultimo.modDivergeValor = modDivergeValor; ultimo.honPagoV = honPagoV; ultimo.honDispV = honDispV;\n  ultimo.bases = {ir: irObj && irObj.base!=null ? irObj.base : null, previdencia: Math.max(0, bruto - pnt - (num(f.parcNaoPrev)||0)), saude: null, honorarios: bruto};\n  ultimo.irPendente = irPendente;')

# ---------- nucleo2: IR ----------
rep('''    { const cen = MESA2.irCenarios(c(Math.max(0,(u.irObj&&u.irObj.base)||0)), Math.max(1,u.nm), 2026); u.irCen = cen;''',
'''    { const anoT = u.irAnoTabela || (u.anoRec && u.anoRec.ano) || null, cen = anoT ? MESA2.irCenarios(c(Math.max(0,(u.irObj&&u.irObj.base)||0)), u.nm, anoT) : null; u.irCen = cen;
      if(!cen || u.irProjetado){ C.ir = m2c(c(u.ir), "ESTIMADO", `RRA ${u.nm} meses — projeção`, `Projeção, não cálculo definitivo: ${u.irProjetado || "tabela do ano do recebimento não cadastrada"}${u.irAnoTabela ? "; usada a tabela de " + u.irAnoTabela : ""}. Ano do recebimento: ${u.anoRec && u.anoRec.ano ? u.anoRec.ano + " (" + u.anoRec.origem + ")" : "não informado"}.`); pend.push("IR: informar o ano efetivo ou previsto do recebimento (ou cadastrar a tabela do ano) para tornar o cálculo definitivo."); }
      else {''')
rep('''      else C.ir = m2c(c(u.ir), u.ir>0 ? "CALCULADO_POSITIVO" : "CALCULADO_ZERO", `RRA ${u.nm} meses × tabela 2026 — cenários A e B coincidem`''',
'''      else C.ir = m2c(c(u.ir), !regraAprovada("IR02") ? "ESTIMADO" : u.ir>0 ? "CALCULADO_POSITIVO" : "CALCULADO_ZERO", `RRA ${u.nm} meses × tabela ${anoT} (ano do recebimento: ${u.anoRec.origem}) — cenários A e B coincidem`''')
rep('o imposto é zero. " : "") + notaAno); }', 'o imposto é zero. " : "") + notaAno); } }')
open(p,'w',encoding='utf-8').write(s); print('ok r7c')
