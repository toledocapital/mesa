import json, sys, re, os, functools, http.server, threading
from playwright.sync_api import sync_playwright
def serve(d,port):
    H=functools.partial(http.server.SimpleHTTPRequestHandler, directory=d); H.log_message=lambda *a: None
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
serve(sys.argv[1] if len(sys.argv)>1 else '/tmp/e2e/site_new',8812)
fx=[]
for fn in ['05_TESTES_REGRESSAO.json','11_TESTES_COMPLEMENTARES.json']: fx+=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),fn)))['cases']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); ctx=b.new_context()
    ctx.route('**/*', lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
    pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8812/index.html'); pg.wait_for_timeout(800)
    res=pg.evaluate(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'suite.js')).read(), fx)
    print('erros de página:', errs[:3])
    b.close()
json.dump(res,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'resultado-70.json'),'w'),ensure_ascii=False,indent=1)
ok=sum(r['ok'] for r in res); print(f'{ok}/{len(res)} aprovados')
for r in res:
    if not r['ok']: print('FALHA', r['id'], 'chk=',r['chk'], 'obtido=',json.dumps(r['obtido'],ensure_ascii=False)[:300], r['erro'] or '')
