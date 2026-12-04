import sys, json, os
exec(open('batch_ev2.py').read().split('JS="""')[0])
JS="""()=>{const D=window.__dbg(),L=D.leitura,U=D.ultimo,c=L.cucComp; let cc=null; try{cc=c?window.__concCUC(c, U.f.ente, U.f.credorTipo):null}catch(e){cc=String(e)}
 return {n:c?c.linhas.length:0, regimes:c&&c.regimes, dedCUC:c&&c.dedPagar, conc:cc&&{conferem:cc.conferem,divergem:cc.divergem.length,ex:cc.divergem.slice(0,2),semTabela:cc.semTabela,semInc:cc.semIncidencia}, motor:U&&U.prevMotor, orig:U&&U.prevOrigemComp, mod:U&&U.mod, modReq:L.modalidadeReq, r995:L.req995, prov:L.cumprimentoProvisorio}}"""
out={}
files=open('list.txt').read().split()+open('blind.txt').read().split()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for f in files:
        ctx=b.new_context(); ctx.route('**/*', local); pg=ctx.new_page()
        try:
            pg.goto('http://127.0.0.1:8802/index.html'); pg.wait_for_timeout(600); pg.set_input_files('#file', f)
            pg.wait_for_function("/lidas de|parece escaneado|Não consegui/.test(document.getElementById('status').textContent)", timeout=240000); pg.wait_for_timeout(1200)
            out[f]=pg.evaluate(JS)
        except Exception as e: out[f]={'err':str(e)[:200]}
        ctx.close(); print(os.path.basename(f)[:40], json.dumps(out[f],ensure_ascii=False)[:400], flush=True)
    b.close()
json.dump(out,open('scan_cuc.json','w'),ensure_ascii=False,indent=1)
