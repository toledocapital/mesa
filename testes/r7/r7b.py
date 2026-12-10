import re
p='/home/claude/mesa-repo/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:120], s.count(a)); s=s.replace(a,b)

# ---------- campos novos: valores por competência (equipe) e parcela sem incidência previdenciária ----------
rep('''        <div class="f"><label for="parcNaoTrib">Parcela não tributável individualizada (R$)</label>''',
'''        <div class="f"><label for="parcNaoPrev">Parcela sem incidência previdenciária (R$)</label><input id="parcNaoPrev" inputmode="decimal"><div class="hint">Só com o valor separado no cálculo (ex.: 1/3 de férias, auxílio-alimentação).</div></div>
        <div class="f" style="grid-column:1/-1"><label for="compValores">Valores por competência (da memória de cálculo)</label><textarea id="compValores" rows="3" placeholder="MM/AAAA; diferença; provento original (inativo); contribuição já retida — uma competência por linha"></textarea><div class="hint">Sem esses valores a previdência é só estimativa (rateio). Com eles, a Mesa calcula competência por competência.</div></div>
        <div class="f"><label for="parcNaoTrib">Parcela não tributável individualizada (R$)</label>''')
rep('''<div class="f"><label for="anoSaque">Ano previsto do saque (RPV federal)</label>''','''<div class="f"><label for="anoSaque">Ano efetivo ou previsto do recebimento</label>''')
rep('const FIELDS = ["honStatus",','const FIELDS = ["parcNaoPrev","compValores","honPago","honDispensado","honDestaqueIntegral","honStatus",')
rep('''setFicha(Object.assign({honStatus:"", honBase:"",''','''setFicha(Object.assign({parcNaoPrev:"", compValores:"", honPago:"", honDispensado:"", honDestaqueIntegral:"", honStatus:"", honBase:"",''')
# honorários: pago, dispensado, destaque integral
rep('''        <div class="f"><label for="honValContr">Honorários contratuais remanescentes (R$)</label><input id="honValContr" inputmode="decimal"></div>''',
'''        <div class="f"><label for="honValContr">Honorários contratados — valor total (R$)</label><input id="honValContr" inputmode="decimal"><div class="hint">Ou use o percentual e a base.</div></div>
        <div class="f"><label for="honPago">Honorários já pagos ao advogado (R$)</label><input id="honPago" inputmode="decimal"></div>
        <div class="f"><label for="honDispensado">Honorários dispensados pelo advogado (R$)</label><input id="honDispensado" inputmode="decimal"></div>
        <div class="f"><label for="honDestaqueIntegral">O destaque corresponde ao contrato inteiro?</label><select id="honDestaqueIntegral"><option value="">Não confirmado</option><option value="sim">Sim (contrato conferido)</option><option value="nao">Não: destaque parcial</option></select></div>''')

# ---------- leitura: memória de cálculo da CUC (TJGO), data do trânsito dos embargos (Res. CJF 995) e modalidade expressa ----------
rep('''  leitura.honPedidoDestaque = ''','''  leitura.cucComp = lerMemoriaCUC(all);
  { const tr = all.match(/Data\\s+do\\s+tr[âa]nsito\\s+em\\s+julgado\\s+dos\\s+embargos[^:\\n]{0,60}:\\s*([0-9\\/]{10}|\\*+|-+)?/i), dec = all.match(/Data\\s+do\\s+Decurso\\s+de\\s+Prazo[^:\\n]{0,60}:\\s*([0-9\\/]{10})?/i);
    leitura.req995 = (tr || dec) ? {transitoEmbargos: tr && tr[1] && /\\d/.test(tr[1]) ? tr[1] : null, decurso: dec && dec[1] ? dec[1] : null, campo: !!tr} : null;
    leitura.cumprimentoProvisorio = /cumprimento\\s+provis[óo]rio\\s+de\\s+senten[çc]a/i.test(all); }
  { let best = null; for(const m of all.matchAll(/Movimenta[çc]?[ãa]?o\\s+(\\d+)\\s*:\\s*([^\\n]{0,120})/gi)){ const t = m[2];
      const tipo = /Requisi[çc][ãa]o\\s+de\\s+Pequeno\\s+Valor\\s+Expedida|RPV\\s+Expedida/i.test(t) ? "RPV" : /Precat[óo]rio\\s+Expedido|Expedi[çc][ãa]o\\s+de\\s+Precat[óo]rio|Of[íi]cio\\s+Precat[óo]rio/i.test(t) ? "Precatório" : null;
      if(tipo && (!best || +m[1] > best.mov)) best = {tipo, mov:+m[1], texto:t.trim().slice(0,80)}; }
    leitura.modalidadeReq = best; }
  leitura.honPedidoDestaque = ''')

# parser da memória de cálculo da CUC (Central Única de Cálculos do TJGO)
rep('''function planilha2(pgs, TT){''','''/* Memória de cálculo padrão da CUC/TJGO: uma linha por competência com principal, correção, juros, SELIC, valor total atualizado,
   regime previdenciário da linha (INSS, At., In., IDG, MIL., RPEDC, Sem Inc), remuneração/provento de base, previdência já descontada em
   folha, base de cálculo da previdência e previdência a pagar. Lida linha a linha: nada é rateado. */
function lerMemoriaCUC(txt){
  const MES = {janeiro:1,fevereiro:2,"março":3,marco:3,abril:4,maio:5,junho:6,julho:7,agosto:8,setembro:9,outubro:10,novembro:11,dezembro:12};
  const REG = /\\b(INSS|At\\.|In\\.|IDG|MIL\\.|RPEDC|Sem\\s+Inc\\*?)\\s/;
  const linhas = []; let ultK = null, totalDed = null, totalGeral = null;
  const nv = t => t==="-" ? null : /^\\d+$/.test(t) ? +t : num(t);
  for(const l of txt.split("\\n")){
    const m = l.match(/^\\s*(?:(janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\\/(\\d{4})|(13º\\s*\\(Grat\\.?\\s*Natalina\\)))\\s+(\\d{2}\\/\\d{2}\\/\\d{4})\\s+(.*)$/i);
    if(m){ const r = m[5].match(REG); if(!r) continue;
      const antes = (m[5].slice(0, r.index).match(/-?[\\d.]+,\\d{2}/g)||[]).map(num), depois = m[5].slice(r.index + r[0].length).trim().split(/\\s+/);
      const k = m[1] ? +m[2]*100 + MES[m[1].toLowerCase().replace("ç","c")] || +m[2]*100 + MES[m[1].toLowerCase()] : ultK;
      if(!k || antes.length < 2) continue; if(m[1]) ultK = k;
      const regime = r[1].replace(/\\s+/g," ").replace("*","");
      const tail = depois.filter(t=>/^-?[\\d.]+(,\\d{2})?$|^-$/.test(t));
      linhas.push({k, tipo: m[1] ? "mensal" : "13", principal: antes[0], total: antes[antes.length-1], regime,
        remun: nv(tail[0]||"-"), prevFolha: nv(tail[1]||"-"), baseCalc: nv(tail[2]||"-"), dedPagar: nv(tail[3]||"-")});
      continue; }
    const t = l.match(/^\\s*TOTAL\\s+GERAL\\s+(.*)$/i);
    if(t){ const v = (t[1].match(/-?[\\d.]+,\\d{2}/g)||[]).map(num); if(v.length){ totalGeral = v; } }
  }
  if(!linhas.length) return null;
  const tg = totalGeral || [];
  return {linhas, totalAtualizado: linhas.reduce((a,x)=>a + (x.total||0), 0), dedPagar: linhas.reduce((a,x)=>a + (x.dedPagar||0), 0), totalGeral: tg,
    regimes: [...new Set(linhas.map(x=>x.regime))]};
}
/* Concilia, linha a linha, a previdência a pagar da memória da CUC com a regra do banco:
   INSS → tabela do RGPS da competência sobre a base da linha, menos a previdência já descontada; RPPS (At./In.) → alíquota do ente. */
function conciliarCUC(cuc, ente, tipo){
  if(!cuc) return null;
  const R = {conferem:0, divergem:[], semTabela:0, semIncidencia:0, linhas:cuc.linhas.length, totalMesa:0, totalDoc:0};
  for(const x of cuc.linhas){ const doc = x.dedPagar || 0; R.totalDoc += doc;
    if(/Sem Inc/.test(x.regime)){ R.semIncidencia++; if(doc>0.005) R.divergem.push({k:x.k, doc, mesa:0}); else R.conferem++; continue; }
    let mesa = null;
    if(x.regime==="INSS"){ if(x.baseCalc!=null){ const c = MESA2.rgpsContrib(x.k, MESA2.cent(x.baseCalc)); if(c && c.valor!=null) mesa = Math.max(0, c.valor/100 - (x.prevFolha||0)); } }
    else { const L = PREV_LEI[ente]; if(L && x.baseCalc!=null){ const insp = /In\\./.test(x.regime);
        const fx = (insp && L.apos && L.apos.find(([a,b])=>x.k>=a && x.k<=b)) || L.ativo.find(([a,b])=>x.k>=a && x.k<=b);
        if(fx && fx[2]!=null){ const piso = insp ? L.piso(x.k).v : 0; mesa = Math.max(0, Math.max(0, x.baseCalc - piso)*fx[2]/100 - (x.prevFolha||0)); } } }
    if(mesa==null){ R.semTabela++; continue; }
    R.totalMesa += mesa; if(Math.abs(mesa - doc) <= 0.05) R.conferem++; else R.divergem.push({k:x.k, doc, mesa:Math.round(mesa*100)/100});
  }
  R.totalMesa = Math.round(R.totalMesa*100)/100; R.totalDoc = Math.round(R.totalDoc*100)/100;
  return R;
}
function lerValoresCompetencia(txt){
  const L = []; for(const l of String(txt||"").split(/\\n|;\\s*(?=\\d{2}\\/\\d{4})/)){ const m = l.match(/^\\s*(\\d{1,2})\\/(\\d{4})\\s*[;|\\t ]\\s*([\\d.,-]+)(?:\\s*[;|\\t ]\\s*([\\d.,-]+))?(?:\\s*[;|\\t ]\\s*([\\d.,-]+))?/); if(!m) continue;
    const k = +m[2]*100 + +m[1], v = num(m[3]); if(!(+m[1]>=1 && +m[1]<=12) || isNaN(v)) continue;
    L.push({k, valor:v, provento: m[4]!=null && !isNaN(num(m[4])) ? num(m[4]) : null, retida: m[5]!=null && !isNaN(num(m[5])) ? num(m[5]) : null}); }
  return L;
}
function planilha2(pgs, TT){''')
open(p,'w',encoding='utf-8').write(s); print('ok r7b')
