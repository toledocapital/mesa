p='/home/claude/mesa-repo/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:120], s.count(a)); s=s.replace(a,b)

# ---------- identificação do build (rodapé do parecer e dossiê) ----------
rep('const NIVEIS_VALIDACAO = [', '''const BUILD_MESA = {id:"r7-hom2-2026-12-04", base:"9a49766", branch:"mesa-2.0-p0"};   // atualizar a cada entrega de teste
function rotuloBuild(){ return `Mesa 2.0 P0 · build ${BUILD_MESA.id} (sobre ${BUILD_MESA.base}, ${BUILD_MESA.branch}) · banco legislativo ${BANCO_LEGIS.versao}`; }
const NIVEIS_VALIDACAO = [''')
rep('''    doc.text("WhatsApp (62) 98274-0971 · agenciatoledocapital@gmail.com", W/2, 291.5, {align:"center"}); doc.setTextColor(...GOLD); doc.text(`Pág. ${i}/${n}`, W-M, 291.5, {align:"right"}); }''',
'''    doc.text("WhatsApp (62) 98274-0971 · agenciatoledocapital@gmail.com", W/2, 291.5, {align:"center"}); doc.setTextColor(...GOLD); doc.text(`Pág. ${i}/${n}`, W-M, 291.5, {align:"right"});
    doc.setTextColor(...MUT); doc.setFontSize(6.4); doc.text(rotuloBuild(), W/2, 294.8, {align:"center"}); }''')
rep('''  L.push(`Mesa ${sn.versao} · regras ${sn.regras.release}''','''  L.push(rotuloBuild());
  L.push(`Mesa ${sn.versao} · regras ${sn.regras.release}''')

# ---------- certidão de não incidência: tributos abrangidos, vínculo ao crédito, contradição ----------
rep('''  const cucCertNaoIncide = /[Nn][ãa]o\\s+incidem\\s+dedu[çc][õo]es\\s+legais\\s+nesse\\s+tipo\\s+de\\s+c[áa]lculo\\s+em\\s+raz[ãa]o\\s+de\\s+sua\\s+natureza/i.test(all);''',
'''  const cucCertNaoIncide = /[Nn][ãa]o\\s+incidem\\s+dedu[çc][õo]es\\s+legais\\s+nesse\\s+tipo\\s+de\\s+c[áa]lculo\\s+em\\s+raz[ãa]o\\s+de\\s+sua\\s+natureza/i.test(all);
  /* Rodada 7 (homologação): a certidão da contadoria vale para os tributos que ela nomeia e para o crédito vigente
     (mesmo processo, juntada antes da requisição vigente ou depois dela sem nova conta). Ofício com valor retido contradiz a certidão: pendência. */
  leitura.certNaoIncide = null;
  if(cucCertNaoIncide){ const mm = [...all.matchAll(/N[ãa]o\\s+incidem\\s+dedu[çc][õo]es\\s+legais\\s+nesse\\s+tipo\\s+de\\s+c[áa]lculo/gi)].pop(), ini = Math.max(0, mm.index - 3000), jan = all.slice(ini, mm.index + 200);
    const movs = [...all.slice(0, mm.index).matchAll(/Movimenta[çc]?[ãa]?o\\s+(\\d+)\\s*:/gi)], mov = movs.length ? +movs[movs.length-1][1] : null;
    const tributos = []; if(/Imposto\\s+de\\s+Renda/i.test(jan)) tributos.push("IR"); if(/Contribui[çc][ãa]o\\s+(?:da\\s+)?Previd|previdenci[áa]ri/i.test(jan)) tributos.push("PREV");
    const req = leitura.modalidadeReq ? leitura.modalidadeReq.mov : null;
    const contradicao = []; if(O.prev>0 && tributos.includes("PREV")) contradicao.push("previdência de "+brl(O.prev)+" no ofício"); if(O.ir>0 && tributos.includes("IR")) contradicao.push("IR de "+brl(O.ir)+" no ofício");
    const pc = (jan.match(/Processo\\s*n?[ºo°.]*\\s*:?\\s*(\\d{7}-\\d{2}\\.\\d{4}\\.\\d\\.\\d{2}\\.\\d{4})/i)||[])[1] || null, pf = (ficha.processo || f0proc || "").trim();
    const vinculada = !!pc && (!pf || pc===pf);
    leitura.certNaoIncide = {mov, tributos, requisicaoMov:req, processo:pc, vinculada, contradicao, generica: !tributos.length};
    if(vinculada && !contradicao.length && tributos.length){
      if(tributos.includes("PREV") && O.prev==null && C.prev==null){ ficha.prevOficio = "0"; src.prevOficio = "autos"; leitura.prevPorCertidao = mov; }
      if(tributos.includes("IR") && O.ir==null){ ficha.irOficio = "0"; src.irOficio = "autos"; leitura.irPorCertidao = mov; } } }''')
# fonte do valor: deixar claro que veio da certidão
rep('''  else if(leitura.semIncidencia && (src.prevOficio==="oficio"||src.prevOficio==="autos"||src.prevOficio==="advogado") && !(prevOf>0)){ prev = 0; prevNota = "Não incide";''',
'''  else if(leitura.semIncidencia && (src.prevOficio==="oficio"||src.prevOficio==="autos"||src.prevOficio==="advogado") && !(prevOf>0)){ prev = 0; prevNota = leitura.prevPorCertidao ? `Não incide (certidão da contadoria, mov. ${leitura.prevPorCertidao})` : "Não incide";''')

# ---------- bases independentes: a parcela não tributável do IR não sai da base previdenciária ----------
rep('const R = regraPrev(f.ente, f.credorTipo, Math.max(0, bruto - pnt - (num(f.parcNaoPrev)||0)), nm,', 'const R = regraPrev(f.ente, f.credorTipo, Math.max(0, bruto - (num(f.parcNaoPrev)||0)), nm,')
rep('previdencia: Math.max(0, bruto - pnt - (num(f.parcNaoPrev)||0)),', 'previdencia: Math.max(0, bruto - (num(f.parcNaoPrev)||0)),')

# ---------- BPC/LOAS: sem isenção universal; RRA (Tema 368/STF; Lei 7.713, art. 12-A) e art. 35 da Res. CJF 983 ----------
rep('    const ehRRA = f.credorTipo==="beneficio" || SERVIDOR(f.credorTipo) || TEMPORARIO(f.credorTipo);',
    '    const ehRRA = f.credorTipo==="beneficio" || f.credorTipo==="loas" || SERVIDOR(f.credorTipo) || TEMPORARIO(f.credorTipo);   // BPC/LOAS: rendimento acumulado pelo regime de competência (Tema 368/STF; Lei 7.713/88, art. 12-A) — sem isenção presumida')
rep('''  else if(f.credorTipo==="loas" && !fed){ irNota = "Isento"; irRegra = "Benefício assistencial (LOAS/BPC) não é rendimento tributável."; }''',
'''  else if(f.credorTipo==="loas" && !fed){ irNota = "Conferir"; irPendente = true; irSemConferencia = true; irRegra = "BPC/LOAS pago fora da Justiça Federal: a Mesa não presume isenção. Pela regra do RRA (Lei 7.713/88, art. 12-A; Tema 368/STF) o imposto depende dos meses e do valor mensal. Informe os meses."; }''')
# risco/aviso: BPC não tem 13º
rep('''  if(f.credorTipo==="loas") add("MÉDIO",''','''  if(f.credorTipo==="loas" && leitura.reqTRF && (leitura.reqTRF.meses||0) + (leitura.reqTRF.mesesCor||0) > 0) add("PROCEDIMENTAL", `BPC/LOAS não tem 13º salário: conferir se as ${(leitura.reqTRF.meses||0) + (leitura.reqTRF.mesesCor||0)} parcelas da requisição (${leitura.reqTRF.meses||0} de anos anteriores + ${leitura.reqTRF.mesesCor||0} do ano corrente) correspondem às competências efetivamente devidas. O número de meses muda o IR pelo RRA.`);
  if(f.credorTipo==="loas") add("MÉDIO",''')

# ---------- art. 35: sem escolha automática por tolerância ----------
rep('''      const RELEVANTE = 100;   // parâmetro operacional, não é regra legal: diferença acima de R$ 100 exige saber o ano do saque
      const cenEsc = anoPrev && anoExp ? (anoPrev===anoExp ? "A" : (cenB==null ? null : "B")) : (dif!=null && dif <= RELEVANTE ? "B" : null);''',
'''      // Rodada 7 (homologação): sem tolerância. Sem o ano do saque, só há escolha quando os dois cenários são iguais.
      const cenEsc = anoPrev && anoExp ? (anoPrev===anoExp ? "A" : (cenB==null ? null : "B")) : (dif===0 ? "B" : null);''')
rep('''        + (anoPrev ? `Ano previsto do saque informado: ${anoPrev} → cenário ${cenEsc}. ` : dif!=null && dif <= RELEVANTE ? `Diferença pequena (até ${brl(RELEVANTE)}): usado o cenário B, sem efeito relevante. ` : `Ano do saque não informado e diferença relevante: IR pendente. O cenário mais caro (${brl(Math.max(cenA,cenB))}) é só análise de risco. `)''',
'''        + (anoPrev ? `Ano previsto do saque informado: ${anoPrev} → cenário ${cenEsc}. ` : dif===0 ? `Os dois cenários dão o mesmo imposto. ` : `Ano do saque não informado e cenários diferentes: IR pendente. O cenário mais caro (${cenB==null ? brl(cenA) : brl(Math.max(cenA,cenB))}) é só análise de risco. `)''')
open(p,'w',encoding='utf-8').write(s); print('ok r7h')

s=open(p,encoding='utf-8').read()
rep("""  if(T.tese) add("MÉDIO", T.tese);""","""  if(T.tese) add("MÉDIO", T.tese);
  if(leitura.certNaoIncide){ const q = leitura.certNaoIncide;
    if(q.contradicao.length) add("MÉDIO", `Certidão de não incidência da contadoria (mov. ${q.mov}) × ${q.contradicao.join(" e ")}: documentos contraditórios. Prevalece o valor do ofício até esclarecer.`);
    else if(q.generica) add("MÉDIO", `Certidão de não incidência (mov. ${q.mov}) sem identificar os tributos: a Mesa não a aplica sozinha. Conferir se abrange IR e previdência.`);
    else if(!q.vinculada) add("MÉDIO", `Certidão de não incidência (mov. ${q.mov}) não identifica este processo/crédito: a Mesa não a aplica sozinha.`);
    else add("PROCEDIMENTAL", `Certidão da contadoria (mov. ${q.mov}): não incidem ${q.tributos.map(t=>t==="IR"?"IR":"previdência").join(" nem ")} neste crédito. Aplicada aos campos sem valor no ofício.`); }""")
open(p,'w',encoding='utf-8').write(s); print('ok r7h2')
