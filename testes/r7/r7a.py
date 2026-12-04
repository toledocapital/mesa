import json, re
p='/home/claude/mesa-repo/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:110], s.count(a)); s=s.replace(a,b)

B=json.load(open('/home/claude/mesa-repo/regras/banco-legislativo.json',encoding='utf-8'))
emb={'versao':B['versao'],'regras':{r['id']:r for r in B['regras']},'tabelas':B['tabelas']}
L=s.split('\n')
i=[k for k,l in enumerate(L) if l.startswith('const BANCO_LEGIS = ')][0]
assert L[i-1].startswith('/* BANCO LEGISLATIVO CENTRAL')
del L[i-1:i+1]
s='\n'.join(L)

# ---------- fonte única: tabelas lidas do banco ----------
i=s.index('const TETO_RGPS = [['); j=s.index('\n',i)
s=s[:i]+'''/* BANCO LEGISLATIVO CENTRAL — gerado de regras/banco-legislativo.json (não editar à mão). Fonte única das regras E das tabelas
   (alíquotas por período, IR, RGPS, teto do RGPS). Cada linha de tabela aponta a regra que a autoriza. */
const BANCO_LEGIS = '''+json.dumps(emb,ensure_ascii=False)+''';
const TETO_RGPS = BANCO_LEGIS.tabelas.teto_rgps;
/* IR_FAIXAS (rótulo de faixa e limites mensais) derivada da tabela do banco: parcela a deduzir acumulada pelas faixas. */
(function(){ const t = BANCO_LEGIS.tabelas.ir["2026"]; let p = 0, a0 = 0; IR_FAIXAS.length = 0;
  t.aliqs.forEach((a, i)=>{ if(i>0) p += t.limites[i-1]/100 * (a - a0)/10000; IR_FAIXAS.push([i < t.limites.length ? t.limites[i]/100 : Infinity, a/10000, Math.round(p*100000)/100000]); a0 = a; }); })();'''+s[j:]
rep('const IR_FAIXAS = [[2428.80,0,0],[2826.65,.075,182.16],[3751.05,.15,394.16],[4664.68,.225,675.49],[Infinity,.275,908.73]];',
    'const IR_FAIXAS = [];   // preenchida a partir do banco legislativo (tabelas.ir), logo depois de BANCO_LEGIS')

# PREV_LEI: trocar os arrays literais de alíquotas pelas linhas do banco
def troca(bloco_ente, chave):
    global s
    i=s.index(bloco_ente); k=s.index(chave+': [[', i)
    depth=0; j=k+len(chave)+2
    while True:
        c=s[j]
        if c=='[': depth+=1
        elif c==']':
            depth-=1
            if depth==0: break
        j+=1
    ente = re.match(r'\s*(\w+):', bloco_ente).group(1)
    s=s[:k]+f'{chave}: BANCO_LEGIS.tabelas.prev.{ente}.{chave}'+s[j+1:]
for ente, chaves in [('estado',['ativo','apos']),('goiania',['ativo','apos']),('aparecida',['ativo']),('anapolis',['ativo','apos']),('rioverde',['ativo'])]:
    for ch in chaves: troca(f'  {ente}: {{', ch)
rep('''  const IR_TAB = {2026: {fonte:"tabela mensal 2026 × meses, conferida no simulador oficial RRA da Receita em 02/12/2026", validada:true, limites:[242880,282665,375105,466468], aliqs:[0,750,1500,2250,2750]}};''',
'''  const IR_TAB = BANCO_LEGIS.tabelas.ir;   // fonte única: banco legislativo (regra IR02)''')
i=s.index('  const RGPS_TAB = [\n'); j=s.index('\n  function rgpsTabela', i)
s=s[:i]+'''  const RGPS_TAB = BANCO_LEGIS.tabelas.rgps.map(t=>[t.de, t.ate, t.modo, t.faixas, t.teto, t.fonte, t.regra]);   // fonte única: banco (regra RGPS01)'''+s[j:]

# ---------- quatro níveis de validação governam o uso comercial ----------
rep('''function regraAprovada(id){ const r = BANCO_LEGIS.regras[id]; return !!(r && r.aprovada===true); }
function statusRegra(id){ const r = BANCO_LEGIS.regras[id]; return r ? r.status : "regra não cadastrada no banco"; }''',
'''/* Rodada 7: uma regra só serve para uso comercial (valor validado) com os quatro níveis — fundamento conferido, fórmula validada,
   integração documental validada e autorização comercial do Dr. Paulo. "aprovada" sozinho não basta. */
const NIVEIS_VALIDACAO = ["fundamento_conferido","formula_validada","integracao_documental","autorizada_comercial"];
function nivelRegra(id){ const r = BANCO_LEGIS.regras[id], v = (r && r.validacao) || {}; return NIVEIS_VALIDACAO.reduce((o,k)=>(o[k] = v[k]===true, o), {}); }
function regraAprovada(id){ const r = BANCO_LEGIS.regras[id]; if(!r) return false; const n = nivelRegra(id); return NIVEIS_VALIDACAO.every(k=>n[k]); }
function regrasAprovadas(ids){ return !!(ids && ids.length) && ids.every(regraAprovada); }
function statusRegra(id){ const r = BANCO_LEGIS.regras[id]; if(!r) return "regra não cadastrada no banco"; const n = nivelRegra(id);
  return `${r.status} [fundamento ${n.fundamento_conferido?"conferido":"não conferido"}; fórmula ${n.formula_validada?"validada":"não validada"}; integração ${n.integracao_documental?"validada":"não validada"}; uso comercial ${n.autorizada_comercial?"autorizado":"não autorizado"}]`; }''')

# ---------- regraPrev: valores por competência, cobertura, diferencial, regras cumulativas ----------
i=s.index('function idRegraPrev(ente, txt, dobro){'); j=s.index('function smEm(d){', i)
s=s[:i]+r'''/* Regras que autorizam uma competência: a da alíquota (linha da tabela do banco) + as complementares (G05 para inativo estadual
   desde 2022; M03 quando o limite é o dobro do teto em Goiânia). Cumulativas: uma não substitui a outra. */
function regrasDaCompetencia(ente, tipo, fx, k, dobro){
  const ids = [];
  if(fx && fx[4]) ids.push(fx[4]);
  if(ente==="estado" && tipo==="aposentado" && k>=202201) ids.push("G05");
  if(dobro) ids.push("M03");
  return ids;
}
function idRegraPrev(ente, txt, dobro){ // compatibilidade: identificação pelo texto (usar regrasDaCompetencia)
  if(dobro) return "M03";
  if(ente==="estado") return /LC 161/.test(txt) ? "G04" : /LC 126|LC 137/.test(txt) ? "G03" : /LC 100/.test(txt) ? "G02" : "G01";
  if(ente==="goiania") return /Lei 8\.095/.test(txt) ? "M04" : /LC 336/.test(txt) ? "M02" : "M01";
  return {aparecida:"A01", anapolis:"N02", rioverde:"R03"}[ente] || null; }
function f_ehRV(e){ return e==="rioverde"; }
/* regraPrev(ente, tipo, bruto, nm, comps, dataPag, opt)
   opt.linhas = [{k, valor, provento, retida}]  ou  opt.valoresComp = Map(k → valor) + opt.proventoOriginal = Map(k → provento)
   Motores: POR_COMPETENCIA (ativo, todos os valores) · DIFERENCIAL (inativo/ativo pós-2017, valores e proventos de todas as competências)
            ESTIMATIVA_PARCIAL (mapa incompleto) · ESTIMATIVA_MEDIA (sem valores por competência) · SEM_LEI.
   r.prev só existe no cálculo exato; nas estimativas r.prev = null e o número fica em r.estimativa (nunca validado). */
function regraPrev(ente, tipo, bruto, nm, comps, dataPag, opt){
  const L = PREV_LEI[ente]; opt = opt || {};
  const r = {prev:null, estimativa:0, exato:false, motor:null, cobertura:null, aliqTxt:"", fontes:[], semLei:false, motivoSemLei:"", semRegra:[], avisos:[], base:0, meses:0, regras:[], linhas:[]};
  if(!L){ r.semLei = true; r.motor = "SEM_LEI"; r.estimativa = null; r.motivoSemLei = `Não há lei de previdência deste ente no projeto (${ENTES[ente]||ente}).`; return r; }
  const valida = k => k>=190001 && k<=210012 && k%100>=1 && k%100<=12;
  let linhas = [];
  if(Array.isArray(opt.linhas)) linhas = opt.linhas.filter(x=>x && valida(x.k) && x.valor!=null && isFinite(x.valor));
  else if(opt.valoresComp && opt.valoresComp.size) for(const [k,v] of opt.valoresComp) if(valida(k) && v!=null && isFinite(v)) linhas.push({k, valor:v, provento: opt.proventoOriginal && opt.proventoOriginal.has(k) ? opt.proventoOriginal.get(k) : null, retida: opt.prevRetida && opt.prevRetida.has(k) ? opt.prevRetida.get(k) : null});
  let ks = [...new Set((comps||[]).filter(valida))].sort((a,b)=>a-b);
  if(!ks.length && linhas.length) ks = [...new Set(linhas.map(x=>x.k))].sort((a,b)=>a-b);
  const comValor = new Set(linhas.map(x=>x.k)), faltam = ks.filter(k=>!comValor.has(k)), fora = linhas.filter(x=>ks.length && !ks.includes(x.k)).map(x=>x.k);
  const precisaProv = tipo==="aposentado" || (tipo==="ativo17" && ente==="estado");
  const semProv = precisaProv ? linhas.filter(x=>x.provento==null).map(x=>x.k) : [];
  r.cobertura = {competencias: ks.length, comValor: ks.length - faltam.length, faltam, fora, semProvento: semProv, valoresInformados: linhas.length};
  const somaLinhas = linhas.reduce((a,x)=>a + x.valor, 0);
  const completo = ks.length>0 && linhas.length>0 && !faltam.length && !fora.length && !semProv.length;
  if(!linhas.length && !ks.length){ const d = (dataPag||hoje()); ks = [ +d.slice(0,4)*100 + +d.slice(5,7) ];
    r.avisos.push("Sem competências identificadas: usada a alíquota vigente no pagamento (LC 161/2020, art. 19, §3º, II; LC 312/2018 de Goiânia, art. 80, parágrafo único). Estimativa."); }
  r.meses = linhas.length ? linhas.length : (ks.length>1 ? ks.length : (nm>0 ? nm : ks.length));
  // valor de cada competência: o informado; nas que faltam, rateio do saldo (só estimativa)
  const saldo = Math.max(0, bruto - (linhas.length ? somaLinhas : 0));
  const nFaltam = linhas.length ? faltam.length : (ks.length>1 ? ks.length : Math.max(1, nm||1));
  const rateio = nFaltam>0 ? saldo / nFaltam : 0;
  const itens = linhas.length ? linhas.map(x=>Object.assign({estimado:false}, x)).concat(faltam.map(k=>({k, valor:rateio, provento:null, estimado:true})))
                              : (ks.length>1 ? ks.map(k=>({k, valor:rateio, provento:null, estimado:true})) : [{k:ks[0], valor:bruto, provento:null, estimado:true, peso:1}]);
  const usadas = new Map(); let soma = 0, base = 0;
  for(const it of itens){ const k = it.k;
    const fx = (tipo==="aposentado" && L.apos && L.apos.find(([a,b])=>k>=a && k<=b)) || L.ativo.find(([a,b])=>k>=a && k<=b);
    if(!fx || fx[2]==null){ r.semLei = true; r.motivoSemLei = `Há competência (${fmtK(k)}) sem lei no projeto: ${fx?fx[3]:"faixa não cadastrada"}.`; continue; }
    const aliq = fx[2]/100; let c = 0, bm = it.valor, desc = "", dobro = false;
    if(tipo==="aposentado" && fx[2]>0){
      let piso = null;
      if(opt.doencaIncap && L.pisoDoenca){ const pd = L.pisoDoenca(k); if(!pd){ r.semLei = true; r.motivoSemLei = `Doença incapacitante informada, mas a regra anterior à LC 378/2024 (competência ${fmtK(k)}) não foi conferida.`; continue; } piso = pd; dobro = true; }
      else { piso = L.piso(k); if(L.avisoApos){ const av = L.avisoApos(k); if(av && !r.avisos.includes(av)) r.avisos.push(av); } }
      desc = piso.t;
      if(it.provento!=null){ const antes = Math.max(0, it.provento - piso.v), depois = Math.max(0, it.provento + it.valor - piso.v); bm = depois - antes; }
      else bm = Math.max(0, it.valor - piso.v);          // sem provento original: estimativa (trata a diferença isolada)
      c = bm*aliq;
      if(it.retida!=null && it.provento!=null){ const devida = Math.max(0, it.provento - piso.v)*aliq; if(Math.abs(devida - it.retida) > 0.05 && !r.avisos.some(a=>/retenção anterior/.test(a))) r.avisos.push(`Contribuição já retida sobre o provento original difere da lei em alguma competência (ex.: ${fmtK(k)}: retida ${it.retida.toFixed(2).replace(".",",")} × devida ${devida.toFixed(2).replace(".",",")}). Conferir.`); }
    }
    else if(tipo==="ativo17" && L.teto17 && k>=201707){
      const t = tetoRGPS(k); bm = it.provento!=null ? Math.min(it.valor, Math.max(0, t - it.provento)) : Math.min(it.valor, t); desc = "base limitada ao teto do RGPS ("+L.teto17+")"; c = bm*aliq; }
    else { c = bm*aliq; }
    soma += c; base += bm;
    const ids = regrasDaCompetencia(ente, tipo, fx, k, dobro);
    if(!ids.length && !r.semRegra.includes(fmtK(k))) r.semRegra.push(fmtK(k));
    ids.forEach(id=>{ if(!r.regras.includes(id)) r.regras.push(id); });
    r.linhas.push({k, valor:it.valor, provento:it.provento==null?null:it.provento, base:bm, aliquota:fx[2], contribuicao:c, estimado:!!it.estimado, regras:ids});
    const chave = fx[2]+"|"+fx[3]+(desc?"|"+desc:""); usadas.set(chave, (usadas.get(chave)||0) + 1);
  }
  r.estimativa = r.semLei ? null : Math.round(soma*100)/100; r.base = base;
  r.motor = r.semLei ? "SEM_LEI" : completo ? (precisaProv ? "DIFERENCIAL" : "POR_COMPETENCIA") : linhas.length ? "ESTIMATIVA_PARCIAL" : "ESTIMATIVA_MEDIA";
  r.exato = r.motor==="DIFERENCIAL" || r.motor==="POR_COMPETENCIA";
  r.prev = r.exato ? r.estimativa : null;
  r.fontes = [...usadas.entries()].map(([c,q])=>{ const [a,f,d] = c.split("|"); return `${pct(+a)} em ${q} ${q===1?"competência":"competências"} (${f}${d?"; "+d:""})`; });
  r.aliqTxt = [...new Set([...usadas.keys()].map(c=>+c.split("|")[0]))].map(a=>pct(a)).join(" / ");
  if(L.aviso && (tipo==="aposentado" || f_ehRV(ente))) r.avisos.push(L.aviso);
  if(L.base) r.avisos.push(L.base);
  if(tipo==="ativo17" && ente!=="estado") r.avisos.push("Ingresso após o regime complementar: a lei municipal pode limitar a base ao teto do RGPS. Conferir.");
  if(r.motor==="ESTIMATIVA_MEDIA") r.avisos.push("Sem os valores de cada competência: crédito rateado igualmente entre as competências, com correção e juros incluídos. Só estimativa.");
  if(r.motor==="ESTIMATIVA_PARCIAL") r.avisos.push(`Valores por competência incompletos (${faltam.length} sem valor${fora.length?", "+fora.length+" fora das competências do título":""}${semProv.length?", "+semProv.length+" sem provento original":""}): estimativa.`);
  if(r.semRegra.length) r.avisos.push(`Competência(s) sem regra cadastrada no banco (${r.semRegra.slice(0,4).join(", ")}${r.semRegra.length>4?"…":""}): só estimativa.`);
  return r;
}
'''+s[j:]

# ---------- IR: tabela ausente, meses ausentes, ano do recebimento ----------
i=s.index('function irRRA(base, nm){'); j=s.index('\n}\n', i)+3
s=s[:i]+r'''/* irRRA(base, meses, ano): ano = ano efetivo ou previsto do RECEBIMENTO (não da expedição).
   Sem meses → ir null (pendência). Sem tabela do ano → ir null e projeção explícita com a última tabela cadastrada (nunca definitiva).
   Informação ausente nunca vira imposto zero. */
function irRRA(base, nm, ano){
  const anos = Object.keys(BANCO_LEGIS.tabelas.ir).map(Number).sort((a,b)=>a-b), ult = anos[anos.length-1];
  const r = {ir:null, mensal:null, faixa:"pendente", base, ano: ano ? +ano : null, anoTabela:null, definitivo:false, projecao:null, pendente:null};
  if(!(nm>0)){ r.pendente = "meses"; return r; }
  const m = base>0 ? base/nm : 0; r.mensal = m;
  const fx = IR_FAIXAS.find(([lim])=>m<=lim) || IR_FAIXAS[IR_FAIXAS.length-1];
  r.faixa = fx[1] ? (fx[1]*100).toLocaleString("pt-BR")+"%" : "isento";
  const calc = a => { const t = MESA2.irTabela(MESA2.cent(Math.max(0,base)), nm, a); return t ? t.ir/100 : null; };
  if(ano && anos.includes(+ano)){ r.ir = calc(+ano); r.anoTabela = +ano; r.definitivo = r.ir!=null; return r; }
  r.pendente = ano ? "tabela" : "ano";
  r.projecao = {ir: calc(ult), anoTabela: ult, motivo: ano ? `não há tabela de ${ano} no banco` : "ano do recebimento não informado"};
  return r;
}
'''+s[j:]
open(p,'w',encoding='utf-8').write(s); print('ok r7a')
