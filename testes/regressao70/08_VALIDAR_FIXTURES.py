"""Validador de contrato aritmético, NÃO é teste do código da Mesa nem motor jurídico."""
import json
from pathlib import Path
p=Path(__file__).with_name('05_TESTES_REGRESSAO.json')
cases=json.loads(p.read_text(encoding='utf-8'))['cases']
count=0
for c in cases:
    if c['kind'] not in ('real_documental','sintetico_documental') and c['id']!='TESTE-023': continue
    v=c['input']; e=c['expected']; assert all(v[k]>=0 for k in ['bruto','honorarios','prev','saude','total_descontos'])
    ir=v['ir'] if v['ir'] is not None else v['total_descontos']-v['prev']-v['saude']
    assert ir>=0 and ir==e['ir'], c['id']
    assert v['prev']+v['saude']+ir==v['total_descontos'], c['id']
    assert v['bruto']-v['total_descontos']==v['deposito_global'], c['id']
    assert v['deposito_global']-v['honorarios']==v['liquido_parte']==e['liquido'],c['id']
    print(c['id'], 'conciliação OK');count+=1
print(f'{count} fixtures documentais conciliados. Demais casos exigem implementação e teste no projeto.')
