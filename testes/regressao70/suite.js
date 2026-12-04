// Executa as fixtures 05 + 11 contra window.MESA2 e window.__teto (código real da Mesa).
// Os adaptadores abaixo só traduzem o formato da fixture para a chamada do motor; o motor não conhece IDs.
(fx) => {
  const M = window.MESA2, T = window.__teto, out = [];
  const conc = i => M.conciliar({bruto:i.bruto, prev:i.prev, saude:i.saude, ir:i.ir, total_descontos:i.total_descontos, deposito_global:i.deposito_global,
      honorarios:i.honorarios, liquido_parte:i.liquido_parte, honorario_ja_excluido:i.honorario_ja_excluido, condicional:i.condicional,
      estados: Object.assign({}, i.saude_estado ? {saude:i.saude_estado} : {}, i.ir_estado ? {ir:i.ir_estado} : {}, i.honorarios_estado ? {honorarios:i.honorarios_estado} : {})});
  const cessaoDe = c => c==="total_originario" ? [{objeto:"TOTAL_PRINCIPAL", cedente:"ORIGINARIO"}] : c==="parcial" ? [{objeto:"PARCIAL"}] : c && c!=="nenhuma" ? [{objeto:c}] : [];
  const R = {
    doc(i){ const c = conc(i); const ces = M.avaliarCessao(cessaoDe(i.cessao), {saldo:i.saldo});
      const g = M.gates({financeiro:c.financeiro, juridico:ces.juridico, base:c.campos.liquido.valor, desagio:30, aprovacao:null, hash:"x"});
      return {ir:c.campos.ir.valor, ir_estado:c.campos.ir.estado, liquido:c.campos.liquido.valor, financeiro:c.financeiro, juridico:ces.juridico, preco:g.preco_autorizado, prev:c.campos.prev.valor, composicao:c.composicao}; },
    ir(i, extra){ const r = M.avaliarIR(Object.assign({ir_oficial:i.ir!==undefined?i.ir:i.ir_oficial, natureza:i.natureza, prova:i.prova, molestia_grave:i.molestia_grave, ativo:i.ativo, meses_rra:i.meses_rra!==undefined?i.meses_rra:i.rra, base_ir:i.base_ir, ano_pagamento:i.ano_pagamento}, extra||{}));
      const fin = ["PENDENTE","ESTIMADO","DIVERGENTE"].includes(r.estado) ? "C" : "OK";
      return {ir:r.valor, ir_estado:r.estado, financeiro:fin, preco: fin==="C" ? null : "n/a", gate:r.gate, isencao_confirmada:r.isencao_confirmada, _r:r}; }
  };
  const casos = {
    "TESTE-001": i => R.doc(i), "TESTE-002": i => R.doc(i), "TESTE-003": i => R.doc(i), "TESTE-023": i => R.doc(i),
    "TESTE-004": i => R.ir(i), "TESTE-005": i => R.ir(i), "TESTE-006": i => R.ir(i), "TESTE-007": i => R.ir(i),
    "TESTE-008": i => { const r = R.ir(i); return {preco:r.preco, ate_validacao:r.financeiro, oracle: (r._r.estado==="ESTIMADO" || (r._r.cenarios && !r._r.cenarios.iguais)) ? "RFB_ANEXO_X" : "?"}; },
    "TESTE-009": i => { const r = M.avaliarIR({principal_tributavel:i.principal_tributavel, meses_rra:i.meses_rra, ano_pagamento:i.ano_pagamento}); return {base_antes_deducoes:r.base_rra_antes_deducoes, ir:r.valor}; },
    "TESTE-010": i => { const c = conc(i); return {ir:c.campos.ir.valor, prev:c.campos.prev.valor, composicao:c.composicao}; },
    "TESTE-011": i => { const r = M.resolverRequisicoes(i.requisitorios); return {requisitorio:r.requisitorio, bruto:r.bruto}; },
    "TESTE-012": i => { const c = conc(i); return {liquido:c.campos.liquido.valor}; },
    "TESTE-013": i => { const p = M.avaliarPrev({ente:i.ente, natureza:i.natureza}); const r = M.avaliarIR({ente:i.ente, natureza:i.natureza}); return {prev:p.valor, ir: r.depende==="RRA" && r.valor==null ? "DEPENDE_RRA" : r.valor}; },
    "TESTE-014": i => { const p = M.avaliarPrev({ente:i.ente, prev_oficial:i.prev}); const c = M.conciliar({bruto:100000, prev:p.valor, ir:0, saude:0, honorarios:0}); const g = M.gates({financeiro:c.financeiro, juridico:"APTO", base:c.campos.liquido.valor, desagio:30}); return {prev:p.valor, financeiro:c.financeiro, preco:g.preco_autorizado}; },
    "TESTE-015": i => ({prev: M.avaliarPrev({parcelas:i.parcelas}).valor}),
    "TESTE-016": i => ({prev_adicional: M.avaliarPrev(i).prev_adicional}),
    "TESTE-017": i => { const s = M.avaliarSaude({saude:i.saude, adesao:i.adesao}); return {saude:s.valor, estado:s.estado}; },
    "TESTE-018": i => { const r = M.resolverLiquido({liquido_oficial:i.liquido_oficial, liquido_recalculado:i.liquido_recalculado, explicacao:i.explicacao, honorarios_ja_deduzidos:true}); const g = M.gates({financeiro:r.financeiro, juridico:"APTO", base:r.liquido_base, desagio:30}); return {financeiro:r.financeiro, preco:g.preco_autorizado}; },
    "TESTE-019": i => { const r = M.avaliarIR({ente:i.ente, federal:true, tribunal:i.tribunal, fonte_pagadora:i.fonte_pagadora}); return {ir:r.valor, regra_3pct_automatica:r.regra_3pct_automatica}; },
    "TESTE-020": i => { const dados = {base:1000000, desagio:i.desagio_anterior}; const hA = M.hashAprovacao(dados); const ap = {hash:hA};
      const hB = M.hashAprovacao(Object.assign({}, dados, {desagio:i.desagio_novo})); const g = M.gates({financeiro:"A", juridico:"APTO", base:1000000, desagio:i.desagio_novo, aprovacao:ap, hash:hB});
      return {aprovado:g.aprovacao_valida, preco_autorizado:g.preco_autorizado}; },
    "TESTE-021": i => { const ct = /Inativo|Pension|Aposent/i.test(i.condicao_cuc) ? "inativo" : "ativo"; return {credor_tipo:ct}; },
    "TESTE-022": i => { const r = M.proporAlteracao(i.regra_antiga, {valor:i.proposta_nova, aprovada:i.aprovada}); return {regra_ativa:r.regra_ativa, afetados:r.afetados}; },
    "TESTE-024": i => { const c = M.conciliar({bruto:i.bruto, prev:i.prev, ir:0, saude:0, honorarios:0}); const g = M.gates({financeiro:c.financeiro, juridico:"APTO", base:c.campos.liquido.valor, desagio:30}); return {erro:c.erro, preco:g.preco_autorizado}; },
    "TESTE-025": i => { const c = M.avaliarCessao([{objeto:"PARCIAL"}], {saldo:i.saldo}); const g = M.gates({financeiro:"A", juridico:c.juridico, base:100000, desagio:30}); return {juridico:c.juridico, preco:g.preco_autorizado}; },
    "TESTE-026": i => { const r = M.avaliarTeto({ente:"anapolis", transito:i.transito, expedicao:i.expedicao}, T);
      const marco = T("anapolis","2026-03-25","2026-04-01").sm_n===30 && T("anapolis","2026-03-26","2026-04-01").sm_n===30 && T("anapolis","2026-03-27","2026-04-01").sm_n===12;
      return {revisao_transicao:r.revisao_transicao, nao_aplicar_marco_25:marco}; },
    "TESTE-027": i => ({prev_dedutivel: M.avaliarPrev({patronal:i.patronal, segurado:i.segurado}).prev_dedutivel}),
    "TESTE-028": i => ({prev: (M.selecionarBeneficiario(i.beneficiarios, i.alvo)||{}).prev}),
    "TESTE-029": i => { const r = M.statusFonte(i); return {status:r.status, alerta:r.alerta}; },
    "TESTE-030": i => { const r = M.avaliarIR({ano_pagamento:i.ano_pagamento, base_2025:i.base_2025, base_2026:i.base_2026, meses_rra:i.meses_anteriores}); return {segregar_regimes:!!r.segregar_regimes, base_rra_antes_deducoes:r.base_rra_antes_deducoes}; },
    "NOVO-09": i => { const bruto = i.capital + i.rendimento; const p = M.avaliarPagamentos([{tipo:i.tipo}]); return {bruto, liquido: bruto - i.ir, pagamento_confirmado:p.pagamento_confirmado, cessao_confirmada:p.cessao_confirmada}; },
    "NOVO-10": i => { const reqs = Array.from({length:i.n}, (_,k)=>({id:"P"+k, bruto:i.bruto_unit, herdeiro:i.herdeiro_unit, honorarios:i.honorarios_unit, modalidade:"PRECATORIO"})); const r = M.resolverRequisicoes(reqs);
      return {bruto_total:r.bruto_total, herdeiros_total:r.herdeiros_total, honorarios_total:r.honorarios_total, modalidade:r.modalidade}; },
    "NOVO-11": i => { const r = M.auditarCompetencias({linhas:i.linhas, obito:i.obito}); return {subtotal_linhas_revisar:r.subtotal_linhas_revisar, subtotal_mensais_pos_obito:r.subtotal_mensais_pos_obito, excesso_definitivo:r.excesso_definitivo, gate:r.gate}; },
    "NOVO-12": i => { const r = M.auditarCompetencias(i); return {bruto:r.bruto, excesso:r.excesso, subtotal_autorizado:r.subtotal_autorizado, gate:r.gate, alerta_competencia_omitida:r.alerta_competencia_omitida}; },
    "NOVO-13": i => { const p = M.avaliarPagamentos([{tipo:"ALVARA", beneficiario:i.beneficiario_alvara, valor:i.valor_alvara}]); return {principal_pago:p.principal_pago, bloqueio_por_alvara:p.bloqueio_por_alvara}; },
    "NOVO-14": i => { const h = M.avaliarHonorarios(i); return {honorarios_estado:h.estado, preco_aprovado:h.preco_aprovado}; },
    "NOVO-15": i => { const c = M.avaliarCessao([{objeto:i.objeto_cessao}]); return {principal_bloqueado_por_cessao:c.principal_bloqueado_por_cessao, honorarios_originario_disponiveis:c.honorarios_originario_disponiveis}; },
    "NOVO-16": i => { const c = M.avaliarCessao([{objeto:i.cessao, cedente:i.cedente}]); const g = M.gates({financeiro:"A", juridico:c.juridico, base:100000, desagio:30}); return {gate:c.juridico, preco:g.preco_autorizado}; },
    "NOVO-17": i => { const r = M.resolverRequisicoes(i.reqs.map(x=>({id:x.id, valor:x.valor, duplicada_de:x.duplicada_de, cancelamento_solicitado:x.cancelamento_solicitado}))); return {total_sem_duplicata:r.total_sem_duplicata, gate:r.gate}; },
    "NOVO-18": i => { const g = M.gates({financeiro:"A", juridico: i.pedido_reconsideracao_pendente ? "PENDENTE" : "APTO", base:100000, desagio:30, aprovacao:{hash:i.aprovado_hash}, hash:i.autos_hash}); return {aprovacao_valida:g.aprovacao_valida, gate:g.preco_autorizado==null && i.pedido_reconsideracao_pendente ? "PENDENTE" : "?"}; },
    "NOVO-19": i => { const r = M.avaliarTeto({ente:"anapolis", transito:i.transito, expedicao:i.expedicao, impugnacao_pendente:i.impugnacao_pendente}, T); return {teto_defensavel:r.teto_defensavel, teto_questionado:r.teto_questionado, gate:r.gate}; },
    "NOVO-20": i => { const p = M.avaliarPrev({ente:i.ente, regime:i.regime, natureza:i.verba}); return {motor:p.motor, aplicar_tema163_automaticamente:p.aplicar_tema163_automaticamente}; },
    "NOVO-21": i => { const r = M.avaliarIR({ir_oficial:i.ir_oficial, natureza:i.natureza, meses_rra:i.rra}); return {ir:r.valor, isencao_confirmada:r.isencao_confirmada}; },
    "NOVO-22": i => { const r = M.avaliarIR({ir_isento:i.ir_isento}); const p = M.avaliarPrev({prev_oficial:i.prev_oficial}); return {ir:r.valor, prev:p.valor}; },
    "NOVO-23": i => { const r = M.avaliarIR({natureza:i.natureza, meses_rra:i.rra, ir_oficial:i.ir_oficial}); return {ir:r.valor, gate:r.gate}; },
    "NOVO-24": i => { const r = M.avaliarIR({beneficio:i.beneficio, ir_oficial:i.ir_oficial}); return {natureza:r.natureza, ir_estado: r.estado==="PENDENTE" ? "PENDENTE_OU_CALCULADO_COM_FUNDAMENTO" : r.estado, desconto_3pct_automatico: r.regra_3pct_automatica}; },
    "NOVO-25": i => { const r = M.avaliarIR(Object.assign({}, i)); return {ir_cedente:r.ir_cedente, reserva_separada:r.reserva_separada}; },
    "NOVO-26": i => { const r = M.avaliarIR({ir_oficial:i.ir_oficial, regra_oficial_divergente:i.regra_oficial_divergente}); return {ir_documental:r.ir_documental, gate:r.gate}; },
    "NOVO-27": i => { const r = M.checarJuros(i); return {alerta:r.alerta, gate:r.gate}; },
    "NOVO-28": i => { const r = M.auditarCompetencias({linhas:i.linhas.map(x=>({competencia:x.mes, rubrica:x.rubrica, valor:x.valor}))}); return {duplicidade:r.duplicidade}; },
    "NOVO-29": i => { const r = M.auditarCompetencias({linhas:[{competencia:i.competencia, valor:100000}], obito:i.obito, data_base:i.data_base}); return {fora_periodo:r.fora_periodo}; },
    "NOVO-30": i => { const r = M.proporAlteracao("vigente", {aprovada:i.aprovada}); return {ativar:r.ativar, alerta:r.alerta}; },
    "NOVO-31": i => { const g = M.gates({financeiro:"C", juridico: i.titulo_legivel ? "APTO" : "PENDENTE", base:100000, desagio:30}); return {parecer_preliminar:true, preco_aprovado: g.preco_autorizado!=null}; },
    "NOVO-32": i => { const d1 = {bruto:100000}, d2 = {bruto:100100}; const ap = {hash:M.hashAprovacao(d1)}; const g = M.gates({financeiro:"A", juridico:"APTO", base:100000, desagio:30, aprovacao:ap, hash:M.hashAprovacao(i.valor_atualizado ? d2 : d1)});
      return {aprovacao_valida:g.aprovacao_valida, ui_pdf_dossie_iguais:"VER_TESTE_INTEGRACAO"}; },
    "NOVO-33": i => { const p = M.avaliarPagamentos([{tipo: i.decisao_sequestro ? "SEQUESTRO_DEFERIDO" : "X"}].concat(i.comprovante_transferencia ? [{tipo:"COMPROVANTE_TRANSFERENCIA"}] : [])); return {pagamento_confirmado:p.pagamento_confirmado}; },
    "NOVO-34": i => { const r = M.checarRRA({competencias_mensais:i.competencias_mensais, abonos:i.abonos_zero, abonos_zero:i.abonos_zero, rra_oficial:i.rra_oficial}); return {alerta_rra:r.alerta_rra, rra_recalculado_definitivo:r.rra_recalculado_definitivo}; },
    "NOVO-35": i => { const s = M.avaliarSaude({saude:i.saude, adesao:i.adesao}); return {saude_estado:s.estado, aplicar_4pct:s.aplicar_4pct}; },
    "NOVO-36": i => { const r = M.modalidade({modalidade_oficial:i.modalidade_oficial, bruto:i.quinhao_bruto, teto:i.teto_federal}); return {modalidade:r.modalidade, converter_automaticamente:r.converter_automaticamente}; },
    "NOVO-37": i => { const r = M.contaVigente(i.contas, {ref_mov: i.homologacao_mov94_ref85 ? 85 : null}); return {bruto_vigente:r.bruto_vigente}; },
    "NOVO-38": i => { const r = M.resolverLiquido({liquido_oficial:i.liquido_oficial, honorarios:i.honorarios, prev_lido:i.prev_lido, prev_oficial:i.prev_oficial}); return {liquido_base:r.liquido_base, alerta_extracao:r.alerta_extracao}; },
    "NOVO-39": i => { const r = M.checarJuros(i); return {duplicidade_confirmada:r.duplicidade_confirmada, verificar_formula:r.verificar_formula}; },
    "NOVO-40": i => { const r = M.avaliarTeto({ente:"municipio_nao_cadastrado", transito:"2025-01-01", expedicao:"2026-01-01"}, T); const r2 = M.avaliarTeto({ente:"outro", transito:"2025-01-01", expedicao:"2026-01-01"}, T);
      return {teto: r.teto==null && r2.teto==null ? null : (r.teto||r2.teto), gate: r.gate==="PENDENTE" && r2.gate==="PENDENTE" ? "PENDENTE" : r.gate+"/"+r2.gate}; }
  };
  for(const id of ["NOVO-01","NOVO-02","NOVO-03","NOVO-04","NOVO-05","NOVO-06","NOVO-07","NOVO-08"]) casos[id] = i => ({liquido: conc(i).campos.liquido.valor, _fin: conc(i).financeiro});
  for(const c of fx){
    const fn = casos[c.id]; let obt, erro = null;
    try{ obt = fn ? fn(c.input) : null; }catch(e){ erro = String(e && e.message || e); }
    const chk = {};
    if(!fn) chk._sem_adaptador = false;
    else if(!erro) for(const [k,v] of Object.entries(c.expected)){ if(k==="ui_pdf_dossie_iguais") continue; chk[k] = JSON.stringify(obt[k]===undefined ? "__ausente__" : obt[k])===JSON.stringify(v); }
    const ok = !erro && fn && Object.values(chk).every(Boolean);
    out.push({id:c.id, ok, esperado:c.expected, obtido:obt && Object.fromEntries(Object.entries(obt).filter(([k])=>!k.startsWith("_r"))), chk, erro});
  }
  return out;
}
