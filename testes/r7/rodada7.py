import json, functools, http.server, threading
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory='/tmp/e2e/site_new'); H.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8817),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); ctx=b.new_context()
    ctx.route('**/*', lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
    pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8817/index.html'); pg.wait_for_timeout(800)
    res=pg.evaluate(open('rodada7.js').read()); b.close()
print('erros de página:', errs[:3])
json.dump(res,open('rodada7.json','w'),ensure_ascii=False,indent=1)
print(f"{sum(r['ok'] for r in res)}/{len(res)} aprovados")
for r in res:
    if not r['ok']: print('FALHA', r['id'], r['desc'], json.dumps({k:r[k] for k in ('esperado','produzido','estadoEsperado','estadoProduzido')},ensure_ascii=False)[:500])
