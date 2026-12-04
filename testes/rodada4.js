() => {
  const M = window.MESA2, out = [];
  const t = (id, desc, fn) => { try { const r = fn(); out.push({id, desc, ok: !!r.ok, det: r.det}); } catch(e) { out.push({id, desc, ok:false, det:String(e)}); } };
  // Implementação INDEPENDENTE da tabela acumulada (Anexo IV, IN 2.299/2025): parcela a deduzir com 5 casas × NM
  const FX = [[2428.80,0,0],[2826.65,0.075,182.16000],[3751.05,0.15,394.15875],[4664.68,0.225,675.48750],[Infinity,0.275,908.72150]];
  const indep = (baseR, n) => { const m = baseR/n; const f = FX.find(x=>m<=x[0]+1e-9); const v = baseR*f[1] - f[2]*n; return Math.max(0, Math.floor(Math.round(v*1e6)/1e6*100)); };
  const ks = (a,b) => { const r=[]; let y=Math.floor(a/100), m=a%100; while(y*100+m<=b){ r.push(y*100+m); m++; if(m>12){m=1;y++;} } return r; };
  const near = (a,b,tol=0.02) => Math.abs(a-b)<=tol;
  // 1) RRA com 5 casas
  const casos = [[60000,12],[48000,12],[5000,1],[123456.78,37],[9999.99,3],[250000,60],[31415.92,7]];
  casos.forEach(([b,n],i)=>t("RRA-5C-0"+(i+1), `Tabela acumulada × ${n} meses, base ${b}: igual à fórmula com parcela de 5 casas`, ()=>{ const a = M.irTabela(Math.round(b*100), n, 2026).ir, e = indep(b,n); return {ok:a===e, det:{mesa:a, independente:e}}; }));
  // 2) Limites de faixa
  [[2428.80,0],[2428.81,1],[2826.65,1],[2826.66,1],[3751.05,1],[3751.06,1],[4664.68,1],[4664.69,1]].forEach(([lim],i)=>{
    [1,12,37].forEach(n=>t(`LIM-${i+1}-${n}`, `Limite mensal ${lim} × ${n} meses`, ()=>{ const b = Math.round(lim*n*100)/100; const a = M.irTabela(Math.round(b*100), n, 2026).ir, e = indep(b,n); return {ok:a===e, det:{base:b, mesa:a, independente:e}}; })); });
  t("LIM-ZERO","Base exatamente no limite isento (2.428,80 × 15): IR zero", ()=>{ const a = M.irTabela(Math.round(2428.80*15*100),15,2026).ir; return {ok:a===0, det:a}; });
  // 3) Juros de mora sobre remuneração
  t("JM-01","Juros de mora de remuneração saem da base (Tema 808)", ()=>{ const r = M.irComposicao({bruto:10000000, juros_mora:2000000, prev:1000000, remuneratoria:true}); return {ok:r.base_retencao===7000000 && r.individualizado && !r.pendencias.length, det:r}; });
  t("JM-02","Juros de verba não remuneratória ficam na base, com pendência", ()=>{ const r = M.irComposicao({bruto:10000000, juros_mora:2000000, prev:1000000, remuneratoria:false}); return {ok:r.base_retencao===9000000 && r.pendencias.length===1, det:r}; });
  t("JM-03","SELIC sem separação: não presumida isenta (fica na base) e gera pendência", ()=>{ const r = M.irComposicao({bruto:10000000, juros_mora:0, selic:500000, prev:0, remuneratoria:true}); return {ok:r.base_retencao===10000000 && !r.individualizado && /SELIC/.test(r.pendencias.join()), det:r}; });
  // 4) Parcelas isentas e tributáveis + 5) honorários proporcionais
  t("ISE-TRIB-01","Principal isento sai da base; honorários deduzidos na proporção tributável (80%)", ()=>{ const r = M.irComposicao({bruto:10000000, principal_isento:2000000, prev:0, honorarios:1000000, remuneratoria:true});
    return {ok:r.base_retencao===8000000 && Math.abs(r.proporcao-0.8)<1e-9 && r.ded_honorarios===800000 && r.base_legal===7200000, det:r}; });
  t("HON-01","Honorários + despesas: dedução proporcional (Lei 7.713, art. 12-A, §2º)", ()=>{ const r = M.irComposicao({bruto:5000000, juros_mora:1000000, remuneratoria:true, prev:500000, honorarios:1500000, despesas:100000});
    return {ok:r.ded_honorarios===Math.round(1600000*0.8) && r.base_legal===r.base_retencao-r.ded_honorarios, det:r}; });
  t("HON-02","Sem honorários: base legal = base da retenção", ()=>{ const r = M.irComposicao({bruto:5000000, prev:0, remuneratoria:true}); return {ok:r.ded_honorarios===0 && r.base_legal===r.base_retencao, det:r}; });
  // 6) RGPS
  const C = (k,v)=>M.rgpsContrib(k, Math.round(v*100)).valor;
  t("RGPS-01","2025 progressiva: R$ 5.000,00 → R$ 509,60", ()=>({ok:C(202503,5000)===50960, det:C(202503,5000)}));
  t("RGPS-02","2019 alíquota única: R$ 2.000,00 → 9% = R$ 180,00", ()=>({ok:C(201906,2000)===18000, det:C(201906,2000)}));
  t("RGPS-03","Tabelas diferentes: 02/2020 (única, 11%) × 03/2020 (progressiva) para R$ 3.500,00", ()=>({ok:C(202002,3500)===38500 && C(202003,3500)===34895, det:[C(202002,3500),C(202003,3500)]}));
  t("RGPS-04","04/2023 × 05/2023 (Portaria 27/2023): primeira faixa muda de 1.302 para 1.320", ()=>({ok:C(202304,1320)===Math.round((1302*0.075+18*0.09)*100) && C(202305,1320)===9900, det:[C(202304,1320),C(202305,1320)]}));
  t("RGPS-05","Diferença com contribuição já recolhida (2025): 373,41 − 200,00 = 173,41", ()=>{ const r = M.rgpsDiferenca([{k:202505, original:300000, diferenca:100000, retido:20000}]); return {ok:r.valor===17341, det:r}; });
  t("RGPS-06","Diferença sem retenção informada: devido sobre 4.000 − devido sobre 3.000 = 120,00", ()=>{ const r = M.rgpsDiferenca([{k:202505, original:300000, diferenca:100000}]); return {ok:r.valor===12000, det:r}; });
  t("RGPS-07","Teto já atingido: sem contribuição adicional", ()=>{ const r = M.rgpsDiferenca([{k:202505, original:820000, diferenca:500000}]); return {ok:r.valor===0 && r.tetoAtingido===1, det:r}; });
  t("RGPS-08","Diferença limitada ao teto: 951,63 − 929,60 = 22,03", ()=>{ const r = M.rgpsDiferenca([{k:202505, original:800000, diferenca:100000}]); return {ok:r.valor===2203, det:r}; });
  t("RGPS-09","Sem remuneração original: pendente, não inventa", ()=>{ const r = M.rgpsDiferenca([{k:202505, original:null, diferenca:100000}]); return {ok:r.valor==null && r.estado==="PENDENTE", det:r.pendencias}; });
  t("RGPS-10","Competência de 2018: tabela não cadastrada → pendente (não usa a de 2026)", ()=>{ const r = M.rgpsDiferenca([{k:201806, original:200000, diferenca:50000}]); return {ok:r.valor==null && /2018/.test(r.pendencias.join()), det:r.pendencias}; });
  // 7) Aposentados abaixo/acima do teto; doença incapacitante
  const RP = window.__rpU, TR = window.__tetoRGPS;
  t("APO-01","Goiânia aposentado abaixo do teto: contribuição zero", ()=>{ const r = RP("goiania","aposentado",12*(TR(202506)-500),0,ks(202501,202512),"2026-06-01"); return {ok:r.prev===0 && !r.semLei, det:r.prev}; });
  t("APO-02","Estado aposentado abaixo de R$ 3.000: zero", ()=>{ const r = RP("estado","aposentado",12*2500,0,ks(202301,202312),"2026-06-01"); return {ok:r.prev===0, det:r.prev}; });
  t("APO-03","Goiânia aposentado acima do teto: 14% sobre o excedente", ()=>{ const r = RP("goiania","aposentado",12*(TR(202506)+2000),0,ks(202501,202512),"2026-06-01"); return {ok:near(r.prev,12*2000*0.14,0.05), det:r.prev}; });
  t("DOE-01","Doença incapacitante comprovada (2025): só acima do DOBRO do teto", ()=>{ const r = RP("goiania","aposentado",12*(2*TR(202506)+1000),0,ks(202501,202512),"2026-06-01",{doencaIncap:true}); return {ok:near(r.prev,12*1000*0.14,0.05) && r.regras.includes("M03"), det:{prev:r.prev, regras:r.regras}}; });
  t("DOE-02","Doença não comprovada: teto simples (não aplica o dobro)", ()=>{ const r = RP("goiania","aposentado",12*(2*TR(202506)+1000),0,ks(202501,202512),"2026-06-01"); return {ok:near(r.prev,12*(TR(202506)+1000)*0.14,0.05) && !r.regras.includes("M03"), det:r.prev}; });
  t("DOE-03","Doença comprovada em competência anterior à LC 378/2024: pendente", ()=>{ const r = RP("goiania","aposentado",12*30000,0,ks(202301,202312),"2026-06-01",{doencaIncap:true}); return {ok:r.semLei===true, det:r.motivoSemLei}; });
  // 8) Banco legislativo: nenhuma regra aprovada → previdência calculada não vira "validada"
  // Expectativa alterada na rodada 5 (registrada no relatório): o banco passou de 51 para 55 regras (H01, IR10, IR11, IR12) e IR10 foi conferida em fonte oficial (12 conferidas). O que o teste protege — nenhuma regra aprovada — não mudou.
  // Rodada 6: IR11 (texto do DOU) e IR12 (Temas 121 e 881 no STJ) passaram a conferidas → 14. A proteção (nenhuma aprovada) não mudou.
  t("BANCO-01","Banco central carregado; 14 conferidas e nenhuma aprovada (r6)", ()=>{ const R = window.__banco(); const v = Object.values(R.regras); return {ok: v.length===55 && v.filter(x=>/^CONFERIDA —/.test(x.status)).length===14 && !v.some(x=>x.aprovada), det:v.length}; });
  return out;
}
