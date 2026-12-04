() => {
  const M = window.MESA2, out = [];
  const t = (id, desc, fn) => { try { const r = fn(); out.push({id, desc, ok: !!r.ok, det: r.det}); } catch(e) { out.push({id, desc, ok:false, det:String(e)}); } };
  const ks = (a,b) => { const r=[]; let y=Math.floor(a/100), m=a%100; while(y*100+m<=b){ r.push(y*100+m); m++; if(m>12){m=1;y++;} } return r; };
  const near = (a,b,tol=0.02) => Math.abs(a-b)<=tol;
  // Goiânia: antes de 05/2021 (11%)
  t("GYN-01","Goiânia ativo, competências 01/2020–04/2021: 11%, nunca 9,5%", () => { const r = window.__rpU("goiania","ativo",16000,0,ks(202001,202104),"2026-06-01");
    return {ok: !r.semLei && near(r.prev,16000*0.11) && !/9,5/.test(r.aliqTxt) && /11/.test(r.aliqTxt), det:{prev:r.prev, aliq:r.aliqTxt, fontes:r.fontes}}; });
  t("GYN-02","Goiânia ativo, competências 05/2021–12/2021: 14%", () => { const r = window.__rpU("goiania","ativo",8000,0,ks(202105,202112),"2026-06-01");
    return {ok: near(r.prev,8000*0.14) && r.aliqTxt==="14%", det:{prev:r.prev, aliq:r.aliqTxt}}; });
  t("GYN-03","Goiânia ativo, competências 01/2021–08/2021 (4 a 11% + 4 a 14%)", () => { const r = window.__rpU("goiania","ativo",8000,0,ks(202101,202108),"2026-06-01");
    return {ok: near(r.prev, 4000*0.11+4000*0.14) && r.fontes.length===2, det:{prev:r.prev, fontes:r.fontes}}; });
  t("GYN-04","Goiânia competência de 2005: sem lei conferida → pendente (não usa 9,5% nem 11%)", () => { const r = window.__rpU("goiania","ativo",5000,0,[200510],"2026-06-01");
    return {ok: r.semLei===true, det:{motivo:r.motivoSemLei}}; });
  t("GYN-05","Goiânia aposentado 2022: 14% só sobre o que passa do teto do RGPS", () => { const teto=window.__tetoRGPS(202206); const r = window.__rpU("goiania","aposentado",12*(teto+1000),0,ks(202201,202212),"2026-06-01");
    return {ok: near(r.prev, 12*1000*0.14, 0.05) && r.avisos.some(a=>/dobro do teto/i.test(a)), det:{prev:r.prev, teto, avisos:r.avisos.length}}; });
  t("GYN-06","Goiânia aposentado antes da LC 312 (2017): pendente", () => { const r = window.__rpU("goiania","aposentado",50000,0,ks(201701,201712),"2026-06-01"); return {ok:r.semLei===true, det:r.motivoSemLei}; });
  t("GYN-07","Goiânia: aviso de base (verbas excluídas, art. 94) sempre presente", () => { const r = window.__rpU("goiania","ativo",8000,0,ks(202201,202208),"2026-06-01"); return {ok:r.avisos.some(a=>/art\. 94/.test(a)), det:r.avisos}; });
  t("EST-01","Estado aposentado 2023: 14,25% acima do maior entre R$ 3.000 e 1 SM", () => { const r = window.__rpU("estado","aposentado",12*5000,0,ks(202301,202312),"2026-06-01");
    return {ok: near(r.prev, 12*2000*0.1425, 0.05), det:{prev:r.prev, fontes:r.fontes}}; });
  t("EST-02","Estado ativo 2019: fonte cita LC 126/2016 e LC 137/2017", () => { const r = window.__rpU("estado","ativo",12000,0,ks(201901,201912),"2026-06-01"); return {ok: r.fontes.some(f=>/LC 126/.test(f)&&/LC 137/.test(f)), det:r.fontes}; });
  // IR
  t("IR-01","IR zero por RRA: A = B = 0, CALCULADO_ZERO (não é isenção)", () => { const r = M.avaliarIR({base_ir:M.cent(8424.81), meses_rra:15, ano_pagamento:2026});
    return {ok: r.valor===0 && r.estado==="CALCULADO_ZERO" && r.isencao_confirmada===false && r.cenarios.iguais, det:{estado:r.estado, cen:r.cenarios}}; });
  t("IR-02","Divergência A × B (60.000/12): DIVERGENTE, mostra impacto, não aplica o menor", () => { const r = M.avaliarIR({base_ir:6000000, meses_rra:12, ano_pagamento:2026, regra_ir_rra_aprovada:true});
    return {ok: r.estado==="DIVERGENTE" && r.valor===559534 && r.cenarios.Bmes<r.cenarios.A && r.cenarios.impacto>0, det:r.cenarios}; });
  t("IR-03","Média mensal acima de R$ 7.350: A = B, CALCULADO_POSITIVO", () => { const r = M.avaliarIR({base_ir:10000000, meses_rra:12, ano_pagamento:2026, regra_ir_rra_aprovada:true});
    return {ok: r.estado==="CALCULADO_POSITIVO" && r.cenarios.iguais, det:{estado:r.estado, cen:r.cenarios}}; });
  t("IR-04","Faixa de R$ 5.000 não é presumida multiplicável: leitura única também calculada", () => { const c = M.irCenarios(6000000,12,2026); return {ok: c.Buni===c.A && c.Bmes!==c.A, det:c}; });
  t("IR-05","Ano da tabela identificado no resultado", () => { const r = M.avaliarIR({base_ir:6000000, meses_rra:12, ano_pagamento:2026}); return {ok: r.ano_tabela===2026 && r.cenarios.tabela==="tabela de 2026", det:r.cenarios.tabela}; });
  t("IR-06","Sem tabela do ano (2027): não inventa tabela", () => { const r = M.avaliarIR({base_ir:6000000, meses_rra:12, ano_pagamento:2027}); return {ok: r.valor==null && r.estado==="PENDENTE" && /2027/.test(r.motivos.join(" ")), det:r.motivos}; });
  // ausência de informação essencial
  t("AUS-01","Sem meses do RRA: pendente, não calcula como 1 mês", () => { const r = M.avaliarIR({base_ir:6000000, ano_pagamento:2026}); return {ok:r.estado==="PENDENTE" && r.valor==null, det:r.motivos}; });
  t("AUS-02","Sem ano de pagamento: pendente", () => { const r = M.avaliarIR({base_ir:6000000, meses_rra:12}); return {ok:r.estado==="PENDENTE", det:r.motivos}; });
  t("AUS-03","Previdência sem valor oficial nem norma: pendente", () => { const r = M.avaliarPrev({ente:"X"}); return {ok:r.estado==="PENDENTE" && r.valor==null, det:r.motivos}; });
  t("AUS-04","Saúde: nenhum percentual presumido", () => { const r = M.avaliarSaude({}); return {ok:r.estado==="PENDENTE" && r.valor==null && r.aplicar_4pct===false, det:r.motivos}; });
  // benefícios isentos
  t("ISE-01","Aposentado com moléstia grave e isenção confirmada: NAO_INCIDE", () => { const r = M.avaliarIR({ir_isento:true, meses_rra:12, base_ir:6000000, ano_pagamento:2026}); return {ok:r.estado==="NAO_INCIDE" && r.isencao_confirmada, det:r.estado}; });
  t("ISE-02","Moléstia grave não isenta remuneração de servidor ativo", () => { const r = M.avaliarIR({molestia_grave:true, ativo:true, meses_rra:12, base_ir:6000000, ano_pagamento:2026}); return {ok:r.motivos.some(m=>/não isenta remuneração/.test(m)) && r.estado!=="NAO_INCIDE", det:r.motivos}; });
  t("ISE-03","Benefício do RGPS: sem contribuição sobre o próprio benefício", () => { const r = M.avaliarPrev({ente:"INSS", natureza:"aposentadoria"}); return {ok:r.valor===0 && r.estado==="NAO_APLICAVEL_COM_FUNDAMENTO", det:r.motivos}; });
  t("ISE-04","Dano moral só não incide com prova da natureza", () => { const a = M.avaliarIR({natureza:"danos_morais", prova:true}); const b = M.avaliarIR({natureza:"danos_morais"}); return {ok:a.estado==="NAO_INCIDE" && b.estado!=="NAO_INCIDE", det:[a.estado,b.estado]}; });
  return out;
}
