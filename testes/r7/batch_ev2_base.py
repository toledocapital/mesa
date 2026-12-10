import sys, os, re, json, mimetypes, http.server, threading, functools
from playwright.sync_api import sync_playwright
NM='/tmp/ocrtest/node_modules'
def serve(d,port):
    H=functools.partial(http.server.SimpleHTTPRequestHandler, directory=d); H.log_message=lambda *a: None
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
serve('/tmp/e2e/site_old',8801); serve('/tmp/e2e/site_new',8802)
def local(route):
    u=route.request.url
    m=re.match(r'https://cdn\.jsdelivr\.net/npm/((?:@[^/]+/)?[^@/]+)@[^/]+/(.*)',u)
    if m:
        f=os.path.join(NM,m.group(1),m.group(2))
        if os.path.exists(f):
            ct='application/wasm' if f.endswith('.wasm') else (mimetypes.guess_type(f)[0] or 'application/octet-stream')
            return route.fulfill(status=200, body=open(f,'rb').read(), headers={'content-type':ct,'access-control-allow-origin':'*'})
    if '127.0.0.1' in u: return route.continue_()
    return route.abort()
