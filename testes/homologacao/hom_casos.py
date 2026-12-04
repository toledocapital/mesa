import json, os, sys, functools, http.server, threading
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory=sys.argv[1] if len(sys.argv)>1 else '/tmp/e2e/site_new'); H.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8840),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
R=lambda v: f"{v:,.2f}".replace(',','X').replace('.',',').replace('X','.')
# Casos da homologação financeira (dados do registro de casos reais, digitados na ficha). Sem nomes nem números de processo:
# a correspondência CASO-nnn ↔ processo fica fora do repositório.
casos=[
 {"id":"CASO-002","ficha":{"ente":"estado","credorTipo":"ativo","bruto":R(37009.34),"prevOficio":R(5273.88),"irOficio":"0,00","rra":"15","honStatus":"contrato","honCliente":"20","honBase":"bruto"},"doc":["bruto","prevOficio","irOficio"],"leitura":{"modalidadeReq":{"tipo":"RPV","mov":131,"texto":"registro"}}},
 {"id":"CASO-003","ficha":{"ente":"goiania","credorTipo":"ativo","bruto":R(13150.65),"prevOficio":R(1683.04),"irOficio":R(194.38),"outras":"0,00","rra":"4","honStatus":"contrato","honCliente":"20","honBase":"bruto"},"doc":["bruto","prevOficio","irOficio","outras"]},
 {"id":"CASO-004","ficha":{"ente":"inss","credorTipo":"beneficio","bruto":R(57187.97),"honStatus":"contrato","honCliente":"30","honBase":"bruto"},"doc":["bruto"],"leitura":{"beneficio":"auxílio-acidente","beneficioIsento":"auxílio-acidente"}},
 {"id":"CASO-005","ficha":{"ente":"inss","credorTipo":"beneficio","bruto":R(38094.82),"rra":"45","honStatus":"contrato","honCliente":"10","honBase":"bruto"},"doc":["bruto"],"leitura":{"beneficio":"auxílio-acidente","beneficioIsento":"auxílio-acidente"}},
 {"id":"CASO-007","ficha":{"ente":"inss","credorTipo":"loas","bruto":R(24891.21),"rra":"20","honStatus":"contrato","honCliente":"40","honBase":"bruto"},"doc":["bruto"]},
 {"id":"CASO-010","ficha":{"ente":"estado","credorTipo":"temporario","transito":"2025-03-31","bruto":R(46822.41),"prevOficio":R(3508.09),"irOficio":"0,00","rra":"55","honModo":"valor","honVal":R(14046.72)},"doc":["bruto","prevOficio","irOficio","honVal","honModo"],"leitura":{"modalidadeReq":{"tipo":"RPV","mov":119,"texto":"registro"}}},
{"id":"CASO-002b","ficha":{"ente":"estado","credorTipo":"ativo","bruto":R(37009.34),"prevOficio":R(5273.88),"irOficio":"0,00","outras":"0,00","rra":"15","honStatus":"contrato","honCliente":"20","honBase":"bruto"},"doc":["bruto","prevOficio","irOficio","outras"]},
 {"id":"CASO-010b","ficha":{"ente":"estado","credorTipo":"temporario","transito":"2025-03-31","bruto":R(46822.41),"prevOficio":R(3508.09),"irOficio":"0,00","outras":"0,00","rra":"55","honModo":"valor","honVal":R(14046.72),"honDestaqueIntegral":"sim"},"doc":["bruto","prevOficio","irOficio","honVal","honModo","outras"]},
]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); ctx=b.new_context()
    ctx.route('**/*', lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort()); pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8840/index.html'); pg.wait_for_timeout(800)
    res=pg.evaluate(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hom_ficha.js')).read(), casos); print('erros:', errs[:3]); b.close()
json.dump(res,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'resultado-fichas.json'),'w'),ensure_ascii=False,indent=1)
for r in res:
    c=r['campos']; print(r['id'], r['nivel'], r['mod'], {k:(c[k]['valor'],c[k]['estado']) if c[k] else None for k in c})
