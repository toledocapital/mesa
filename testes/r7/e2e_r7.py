"""Rodada 7 — ponta a ponta no navegador real (Chrome headless), partindo do upload do PDF:
cálculo → painel → tela → dossiê → PDF do parecer → bloqueio comercial. Sem SKIP: erro = FALHA."""
import json, base64, subprocess, re, os
exec(open('batch_ev2.py').read().split('JS="""')[0])
L = open('list.txt').read().split() + open('blind.txt').read().split()
pick = lambda tag: [x for x in L if tag in x][0]
CASOS = ['0ae70e19', '3e6a61a9', 'dfdece5b', '2f60cde8', '5d4d85b8']
ST = """()=>{const U=window.__dbg().ultimo,S=U&&U.snap; if(!S) return null; const C=S.campos, v=k=>C[k]?[C[k].valor,C[k].estado]:null;
 return {nivel:S.nivel, op:S.gates.operacional, valida:S.gates.aprovacao_valida, proposta_bloqueada:document.getElementById('btnProposta').disabled,
   nivelTela:document.getElementById('m2Nivel').innerText.split('\\n')[0], bruto:v('bruto'), prev:v('prev'), ir:v('ir'), liq:v('liquido'), hc:v('hon_contratual'), neg:v('liquido_negociavel'),
   motor:U.prevMotor, exato:U.prevExato, mod:U.mod, anoRec:U.anoRec, hash:S.hash, tarefas:window.__tarefasCaso(U).map(t=>t.id)}}"""
res = []
def T(id, desc, ok, det): res.append({'id':id, 'desc':desc, 'ok':bool(ok), 'det':det}); print('PASS' if ok else 'FALHA', id, desc, '' if ok else json.dumps(det, ensure_ascii=False)[:600], flush=True)
fmt = lambda c: f"{c/100:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for tag in CASOS:
        f = pick(tag); ctx = b.new_context(); ctx.route('**/*', local); pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        try:
            pg.goto('http://127.0.0.1:8802/index.html'); pg.wait_for_timeout(700); pg.set_input_files('#file', f)
            pg.wait_for_function("/lidas de|parece escaneado|Não consegui/.test(document.getElementById('status').textContent)", timeout=240000); pg.wait_for_timeout(1500)
            s = pg.evaluate(ST)
            T(f'E2E-{tag}-1', 'upload e cálculo sem erro de página', s is not None and not errs, {'errs':errs[:2]})
            T(f'E2E-{tag}-2', 'proposta comercial bloqueada sem aprovação (nunca VERDE automático)', s['proposta_bloqueada'] and s['op']!='AUTORIZADO' and not s['valida'], s)
            d = pg.evaluate("()=>window.__dossie()"); uri = pg.evaluate("()=>window.__pdf()")
            pdf = base64.b64decode(uri.split(',', 1)[1]); open('/tmp/e2e/r7_'+tag+'.pdf', 'wb').write(pdf)
            txt = subprocess.run(['pdftotext', '-layout', '/tmp/e2e/r7_'+tag+'.pdf', '-'], capture_output=True, text=True).stdout
            br = s['bruto'][0] if s['bruto'] else None
            T(f'E2E-{tag}-3', 'dossiê e parecer em PDF trazem o mesmo bruto e o mesmo hash da tela', br is not None and fmt(br) in d and fmt(br) in txt and s['hash'][:12] in d,
              {'bruto':br, 'no_dossie':br is not None and fmt(br) in d, 'no_pdf':br is not None and fmt(br) in txt, 'hash':s['hash'][:12] in d})
            nivel_txt = s['nivelTela'].split(' ')[0]
            T(f'E2E-{tag}-4', 'nível da tela = nível do núcleo', nivel_txt==s['nivel'], {'tela':s['nivelTela'], 'nucleo':s['nivel']})
            if s['prev'] and s['prev'][1]=='ESTIMADO' and s['motor'] in ('ESTIMATIVA_MEDIA','ESTIMATIVA_PARCIAL'):
                T(f'E2E-{tag}-5', 'previdência estimada: dossiê e parecer dizem que é estimativa', re.search(r'estimativa', d, re.I) is not None and re.search(r'estimativa', txt, re.I) is not None, {})
            if 'competencias' in s['tarefas']:
                # equipe preenche no painel, pela interface (cliques reais), com documento e responsável
                bx = pg.locator('.pp-form:has(textarea[data-c="compValores"])')
                bruto = br/100; v1 = round(bruto/2, 2); v2 = round(bruto - v1, 2)
                bx.locator('textarea[data-c="compValores"]').fill(f"01/2025; {v1:.2f}\n02/2025; {v2:.2f}".replace('.', ','))
                bx.locator('[data-r="origem"]').fill('memória de cálculo (teste r7)'); bx.locator('[data-r="resp"]').fill('Equipe — teste r7')
                bx.locator('.pp-btn').click(); pg.wait_for_timeout(1200)
                s2 = pg.evaluate(ST)
                reg = pg.evaluate("()=>(window.__dbg().src.registro||[]).map(r=>r.campo+'|'+r.resp)")
                if s2['motor']=='POR_COMPETENCIA':
                    U = pg.evaluate("()=>window.__dbg().ultimo.prevLinhas.map(l=>[l.k,l.valor,l.aliquota])")
                    esp = round(sum(v*a/100 for k, v, a in U), 2)
                    T(f'E2E-{tag}-6', 'painel → competências → previdência por competência (valor = Σ valor × alíquota da competência), ainda não validada', abs(s2['prev'][0]/100 - esp) <= 0.02 and s2['prev'][1]=='ESTIMADO' and any('Equipe' in r for r in reg), {'esp':esp, 'prod':s2['prev'], 'reg':reg})
                else:
                    T(f'E2E-{tag}-6', 'painel → competências incompletas (sem provento original ou fora do título): continua estimativa, com registro', s2['motor']=='ESTIMATIVA_PARCIAL' and s2['prev'][1]=='ESTIMADO' and any('Equipe' in r for r in reg), {'motor':s2['motor'], 'prev':s2['prev'], 'reg':reg})
                T(f'E2E-{tag}-7', 'depois do registro: proposta continua bloqueada', s2['proposta_bloqueada'] and s2['op']!='AUTORIZADO', s2)
        except Exception as e:
            T(f'E2E-{tag}-X', 'execução', False, {'erro':str(e)[:300]})
        ctx.close()
    b.close()
json.dump(res, open('e2e_r7.json', 'w'), ensure_ascii=False, indent=1)
print(f"{sum(r['ok'] for r in res)}/{len(res)} aprovados")
