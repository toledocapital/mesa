p='/home/claude/mesa-repo/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:120], s.count(a)); s=s.replace(a,b)

# ---------- núcleo: previdência só validada com cálculo exato + 4 níveis ----------
rep('''    else { const ids = u.prevRegrasIds || []; const ok = ids.length && ids.every(regraAprovada);''',
'''    else { const ids = u.prevRegrasIds || []; const ok = regrasAprovadas(ids) && u.prevExato===true;
      if(u.prevMotor && !u.prevExato) pend.push(`Previdência: ${u.prevMotor==="ESTIMATIVA_MEDIA" ? "sem os valores de cada competência, a Mesa só estima (rateio)" : "valores por competência incompletos"} — informar competência, valor e provento original (inativo) no painel ou anexar a memória de cálculo.`);''')

# ---------- núcleo: honorários com destaque parcial ----------
rep('''      if(!u.semDestaque && hv>0) hc = m2c(0, "NAO_APLICAVEL_COM_FUNDAMENTO", "honorários já destacados no requisitório", "Não descontar de novo.");''',
'''      // Rodada 7: destaque pode ser parcial (ex.: contrato sobre o líquido, parte já paga). Saldo = contratado − destacado − pago − dispensado.
      const destV = c(u.hon||0), pagoV = c(u.honPagoV||0), dispV = c(u.honDispV||0), integral = f.honDestaqueIntegral;
      if(!u.semDestaque && hv>0 && integral==="sim") hc = m2c(0, eq ? "CONFIRMADO_EQUIPE" : "INFORMADO", origem || "destaque informado como correspondente ao contrato inteiro", eq ? "Destaque = contrato integral (conferido). Não descontar de novo." : "Destaque informado como integral, sem documento: anexar o contrato.");
      else if(!u.semDestaque && hv>0 && (u.honValC>0 || (pc>0 && ["bruto","liquido"].includes(f.honBase)))){
        const tot = u.honValC>0 ? c(u.honValC) : f.honBase==="bruto" ? c(u.bruto*pc/100) : null;
        if(tot==null) hc = m2c(null, "PENDENTE", "—", `Contrato de ${pct(pc)} sobre o líquido com destaque de ${M2.fmt(destV)}: o saldo depende do líquido do requisitório (calculado abaixo).`);
        else hc = m2c(Math.max(0, tot - destV - pagoV - dispV), estInf, origem || "contrato informado", `Contratado ${M2.fmt(tot)} − destacado ${M2.fmt(destV)} − pago ${M2.fmt(pagoV)} − dispensado ${M2.fmt(dispV)}.` + (tot - destV - pagoV - dispV < 0 ? " Destaque maior que o contratado: conferir." : "")); }
      else if(!u.semDestaque && hv>0) hc = m2c(null, "PENDENTE", "—", `Há destaque de ${M2.fmt(destV)} no requisitório, mas não está confirmado que ele corresponde ao contrato inteiro. Sem o contrato (valor total ou percentual e base), o saldo a pagar ao advogado é desconhecido — não é zero.`);''')
# percentual sobre o líquido com destaque parcial
rep('''    if(u.semDestaque && !u.honZero && !(u.honValC>0) && pc>0 && f.honBase==="liquido" && C.liquido && C.liquido.valor!=null && C.hon_contratual){''',
'''    if(!u.semDestaque && u.hon>0 && f.honDestaqueIntegral!=="sim" && !(u.honValC>0) && pc>0 && f.honBase==="liquido" && C.liquido && C.liquido.valor!=null && C.hon_contratual){
      const tot = Math.round((C.liquido.valor + c(u.hon))*pc/100), sal = Math.max(0, tot - c(u.hon) - c(u.honPagoV||0) - c(u.honDispV||0));
      C.hon_contratual = m2c(sal, (src.equipe||{}).honorarios ? "CONFIRMADO_EQUIPE" : "INFORMADO", `${pct(pc)} sobre o líquido antes do destaque (${M2.fmt(C.liquido.valor + c(u.hon))}) = ${M2.fmt(tot)}`, `Saldo = ${M2.fmt(tot)} − destacado ${M2.fmt(c(u.hon))} − pago ${M2.fmt(c(u.honPagoV||0))} − dispensado ${M2.fmt(c(u.honDispV||0))}. Confirmar no contrato se o percentual incide sobre o líquido antes ou depois do destaque.`); }
    if(u.semDestaque && !u.honZero && !(u.honValC>0) && pc>0 && f.honBase==="liquido" && C.liquido && C.liquido.valor!=null && C.hon_contratual){''')
rep('''      C.hon_contratual = Object.assign({}, C.hon_contratual, {valor: Math.round(C.liquido.valor*pc/100), fonte:''',
'''      C.hon_contratual = Object.assign({}, C.hon_contratual, {valor: Math.max(0, Math.round(C.liquido.valor*pc/100) - c(u.honPagoV||0) - c(u.honDispV||0)), fonte:''')

# ---------- calc: riscos novos (Res. CJF 995, modalidade, CUC) ----------
rep('''  if(T.tese) add("MÉDIO", T.tese);''','''  if(T.tese) add("MÉDIO", T.tese);
  if(modDivergeValor) add("MÉDIO", modDivergeValor);
  if(fed && leitura.req995){ const q = leitura.req995;   // Res. CJF 995/2026 (vigência 23/10/2026): arts. 9º, XVII e §3º, e 14, parágrafo único
    if(!q.transitoEmbargos && !q.decurso) add("PROCEDIMENTAL", "Requisição federal sem a data do trânsito em julgado dos embargos/impugnação nem a do decurso de prazo (Res. CJF 983, art. 9º, XVII, na redação da Res. CJF 995/2026): o tribunal devolve o ofício (art. 14, parágrafo único). Risco de atraso.");
    else if(q.decurso && flagsLidos.impugnacao) add("ALTO", "Requisição informa decurso de prazo, mas há impugnação/embargos nos autos: a Res. CJF 995/2026 veda o decurso quando houve impugnação (art. 9º, §3º). Risco de devolução ou cancelamento."); }
  if(leitura.cumprimentoProvisorio) add("ALTO", "Cumprimento PROVISÓRIO de sentença: a Res. CJF 995/2026 (art. 15) exige crédito líquido e certo em definitivo; não há requisição em execução provisória.");
  if(leitura.cucComp && !fed){ const cc = conciliarCUC(leitura.cucComp, f.ente, f.credorTipo);
    if(cc && cc.divergem.length) add("MÉDIO", `Memória da CUC: previdência a pagar diverge da regra em ${cc.divergem.length} de ${cc.linhas} competências (ex.: ${cc.divergem.slice(0,3).map(d=>fmtK(d.k)+": CUC "+brl(d.doc)+" × Mesa "+brl(d.mesa)).join("; ")}). Conferir.`);
    else if(cc && cc.semTabela) add("PROCEDIMENTAL", `Memória da CUC lida (${cc.linhas} linhas): ${cc.conferem} conferem com a regra; ${cc.semTabela} sem tabela cadastrada para conferir.`); }''')

# ---------- painel: tarefa de competências ----------
rep('''  if(u.prevCorrigida) add("B","prevZero",''','''  if(u.prevMotor && /^ESTIMATIVA/.test(u.prevMotor) && SERVIDOR(f.credorTipo)) add("B","competencias","Informar os valores de cada competência (previdência)",
    "Na memória de cálculo, copie uma linha por competência: MM/AAAA; diferença; provento original (inativo); contribuição já retida. Sem isso a previdência é só estimativa." + (u.prevCob && u.prevCob.faltam && u.prevCob.faltam.length ? ` Faltam ${u.prevCob.faltam.length} competências.` : ""),[{id:"compValores",tipo:"txt",label:"Competências"}]);
  if(u.prevCorrigida) add("B","prevZero",''')
rep('''    return `<label>${esc(c.label)} <input data-c="${c.id}" id="${id}" ${c.tipo==="date"''','''    if(c.tipo==="txt") return `<label style="display:block">${esc(c.label)} <textarea data-c="${c.id}" id="${id}" rows="4" style="width:100%" placeholder="MM/AAAA; diferença; provento; retida"></textarea></label>`;
    return `<label>${esc(c.label)} <input data-c="${c.id}" id="${id}" ${c.tipo==="date"''')

# ---------- conferência de valores: IR com o ano do recebimento ----------
rep('''    const irCalc = irRRA(baseIR, nm);
    const irEsperado = irCalc.ir;''','''    const irCalc0 = irRRA(baseIR, nm, anoRecebimento(f, leitura).ano), irCalc = irCalc0.ir!=null ? irCalc0 : Object.assign({}, irCalc0, {ir: irCalc0.projecao ? irCalc0.projecao.ir : null});
    const irEsperado = irCalc.ir==null ? NaN : irCalc.ir;''')
open(p,'w',encoding='utf-8').write(s); print('ok r7d')
