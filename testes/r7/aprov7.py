import json, functools, http.server, threading
from playwright.sync_api import sync_playwright
def serve(d,port):
    H=functools.partial(http.server.SimpleHTTPRequestHandler, directory=d); H.log_message=lambda *a: None
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
serve('/tmp/e2e/site_new',8834)
ST="""()=>{const U=window.__dbg().ultimo,S=U.snap;return {nivel:S.nivel, status:U.gate.status, fin:S.financeiro, jur:S.juridico, prev:[S.campos.prev.valor,S.campos.prev.estado], falhas:S.falhas, op:S.gates.operacional, sim:S.gates.preco_simulado, aut:S.gates.preco_autorizado, valida:S.gates.aprovacao_valida, proposta_bloqueada:document.getElementById('btnProposta').disabled, nivelTela:document.getElementById('m2Nivel').innerText.split('\\n')[0]}}"""
log=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); ctx=b.new_context()
    ctx.route('**/*', lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort()); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8834/index.html'); pg.wait_for_timeout(700)
    pg.set_input_files('#file','gerfin/sint_002.pdf'); pg.wait_for_function("/lidas de/.test(document.getElementById('status').textContent)"); pg.wait_for_timeout(500)
    log.append(('0. leitura do GERFIN, sem trânsito', pg.evaluate(ST)))
    r=pg.evaluate("()=>window.__registrar('honorarios', {honDestaqueIntegral:'sim'}, 'contrato de honorários (fixture), fls. 12', 'Equipe — teste r7')")
    log.append(('0b. equipe confirma: destaque = contrato integral (documento + responsável) -> '+str(r), pg.evaluate(ST)))
    pg.evaluate("()=>window.__set('isOwner',true)")
    def campo(id,v):
        pg.fill('#'+id, v); pg.dispatch_event('#'+id,'input'); pg.wait_for_timeout(150)
    def valid(k,f,v):
        sel=f'.m2val[data-k="{k}"] input[data-f="{f}"]'
        if f=='resolvido': pg.check(sel)
        else: pg.fill(sel, v)
        pg.wait_for_timeout(150)
    campo('transito','2024-06-10'); campo('desagio','30')
    log.append(('1. advogado digita o trânsito, sem justificativa', pg.evaluate(ST)))
    valid('transito','just','Certidão de trânsito conferida nos autos'); valid('transito','doc','mov. 40, pág. 120')
    log.append(('2. justificativa e documento registrados', pg.evaluate(ST)))
    pg.evaluate("()=>{ const S=window.__dbg().ultimo.snap; window.__set('aprovacao',{hash:S.hash}); window.__calc(); }")
    log.append(('3. aprovação gravada com o hash', pg.evaluate(ST)))
    valid('transito','just','Certidão de trânsito conferida nos autos (revisada)')
    log.append(('4. justificativa editada depois da aprovação', pg.evaluate(ST)))
    campo('prevOficio','2.000,00')
    log.append(('5. advogado altera a previdência (documento diz 2.300,00), sem resolver', pg.evaluate(ST)))
    valid('prevOficio','just','Contracheque mostra base menor'); valid('prevOficio','resolvido','')
    log.append(('6. justifica e resolve a divergência expressamente', pg.evaluate(ST)))
    print('erros de página', errs)
    b.close()
for t,r in log: print(t,'\n   ',json.dumps(r,ensure_ascii=False)[:420])
json.dump(log,open('aprov7.json','w'),ensure_ascii=False,indent=1)

E={'0b':('AMARELO',None),'2':('VERDE',False),'3':('VERDE',True),'4':('VERDE',False),'5':('AMARELO',False),'6':('VERDE',False)}
ok=0
for t,r in log:
    k=t.split('.')[0]
    if k in E:
        n,v=E[k]; good = r['nivel']==n and (v is None or r['valida']==v)
        ok+=good; print('PASS' if good else 'FALHA', t[:70], r['nivel'], r['valida'], r['op'])
print(f"{ok}/{len(E)} aprovados")
