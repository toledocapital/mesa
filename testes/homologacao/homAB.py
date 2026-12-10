import sys, json, base64, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','r7','batch_ev2_base.py')).read())
ST="""()=>{const D=window.__dbg(),U=D.ultimo,S=U&&U.snap; if(!S) return {erro:document.getElementById('status').textContent};
 const C=S.campos, v=k=>C[k]?{valor:C[k].valor==null?null:C[k].valor/100, estado:C[k].estado, fonte:C[k].fonte, nota:C[k].nota}:null;
 return {status:document.getElementById('status').textContent.slice(0,120), ente:U.f.ente, credorTipo:U.f.credorTipo, mod:U.mod, nivel:S.nivel, fin:S.gates.financeiro, op:S.gates.operacional, proposta_bloqueada:document.getElementById('btnProposta').disabled,
  campos:Object.fromEntries(['bruto','prev','ir','saude','honorarios','liquido','hon_contratual','liquido_negociavel'].map(k=>[k,v(k)])),
  src:Object.assign({},D.src), registro:(D.src.registro||[]), irObj:U.irObj?{cenarios:U.irObj.cenarios||null}:null, irRegra:U.irRegra||null, prevRegras:U.prevRegrasIds,
  falhas:S.falhas, pend:S.pendencias, fin:window.__fin(), tarefas:window.__tarefasCaso(U).map(t=>({cat:t.cat,id:t.id,txt:t.titulo||t.t})), riscos:(U.R||[]).map(r=>r[0]+': '+r[1]), hash:S.hash}}"""
CASOS={
 '310a53b1':('CASO-001',[('honorarios',{'honDestaqueIntegral':'sim'},'SIMULAÇÃO DA COLABORADORA: contrato a conferir (registro 02/12: destaque GERFIN)')]),
 'CASO-002':('CASO-002',[('honorarios',{'honStatus':'contrato','honCliente':'20','honBase':'bruto'},'SIMULAÇÃO DA COLABORADORA: contrato 20% do bruto (registro 02/12, honorários informados)')]),
 'CASO-003':('CASO-003',[]),
 'CASO-004':('CASO-004',[('honorarios',{'honStatus':'contrato','honCliente':'30','honBase':'bruto'},'SIMULAÇÃO DA COLABORADORA: hipótese 30% (mov. 59 autoriza reserva condicionada a contrato)')]),
 'CASO-005':('CASO-005',[('honorarios',{'honStatus':'contrato','honCliente':'10','honBase':'bruto'},'SIMULAÇÃO DA COLABORADORA: hipótese 10% (honorários informados, a confirmar)')]),
 'CASO-007':('CASO-007',[('honorarios',{'honStatus':'contrato','honCliente':'40','honBase':'bruto'},'SIMULAÇÃO DA COLABORADORA: hipótese 40% (registro 02/12)'),('ir',{'anoSaque':'ANO'},'SIMULAÇÃO: ano do saque informado pela colaboradora')]),
 'CASO-010':('CASO-010',[]),
 'CASO-NOVO':('CASO-NOVO',[('honorarios',{'honDestaqueIntegral':'sim'},'SIMULAÇÃO DA COLABORADORA: petição de destaque — 30% do proveito econômico, conforme contrato (a Mesa não leu o percentual)')]),
}
f=sys.argv[1]; key=[k for k in CASOS if k in os.path.basename(f)][0]; cid, comp=CASOS[key]; out=sys.argv[2]; anos=['2026','2027'] if cid=='CASO-007' else [None]
def pdf(pg, path):
    uri=pg.evaluate("()=>window.__pdf()"); open(path,'wb').write(base64.b64decode(uri.split(',',1)[1]))
res={'id':cid}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ano in anos:
        ctx=b.new_context(); ctx.route('**/*', local); pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://127.0.0.1:8802/index.html'); pg.wait_for_timeout(800); pg.set_input_files('#file', f)
        pg.wait_for_function("/lidas de|parece escaneado|Não consegui/.test(document.getElementById('status').textContent)", timeout=240000); pg.wait_for_timeout(2000)
        if ano in (None,'2026'):
            res['A']=pg.evaluate(ST); res['A']['erros']=errs[:3]; pdf(pg, f'{out}/{cid}-A-parecer.pdf'); open(f'{out}/{cid}-A-dossie.txt','w').write(pg.evaluate("()=>window.__dossie()"))
        if comp:
            for g,vals,orig in comp:
                vals={k:(ano if v=='ANO' else v) for k,v in vals.items()}
                r=pg.evaluate("([g,v,o])=>window.__registrar(g,v,o,'Homologação — simulação (não é a colaboradora)',{simulacao:true})", [g,vals,orig])
            pg.wait_for_timeout(800)
            tag='B' if ano is None else 'B'+ano
            res[tag]=pg.evaluate(ST); pdf(pg, f'{out}/{cid}-{tag}-parecer.pdf'); open(f'{out}/{cid}-{tag}-dossie.txt','w').write(pg.evaluate("()=>window.__dossie()"))
        ctx.close()
    b.close()
json.dump(res, open(f'{out}/{cid}.json','w'), ensure_ascii=False, indent=1); print(cid,'ok')
