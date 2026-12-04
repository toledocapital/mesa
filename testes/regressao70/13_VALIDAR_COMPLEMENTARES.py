"""Verifica somente a aritmética dos fixtures. Não valida a implementação, os PDFs ou as teses legais."""
import json
from pathlib import Path
p=Path(__file__).with_name('11_TESTES_COMPLEMENTARES.json')
cases={c['id']:c for c in json.loads(p.read_text(encoding='utf-8'))['cases']}
n=0
for c in cases.values():
    v,e=c['input'],c['expected']
    if c['kind']=='documental_ou_condicional':
        assert v['bruto']-sum(v[k] for k in ['prev','honorarios','ir','saude'])==e['liquido'],c['id']; n+=1
    elif c['id']=='NOVO-09':
        assert v['capital']+v['rendimento']==e['bruto']; assert e['bruto']-v['ir']==e['liquido']; n+=1
    elif c['id']=='NOVO-10':
        assert v['herdeiro_unit']+v['honorarios_unit']==v['bruto_unit']; assert v['n']*v['bruto_unit']==e['bruto_total']; assert v['n']*v['herdeiro_unit']==e['herdeiros_total']; assert v['n']*v['honorarios_unit']==e['honorarios_total']; n+=1
    elif c['id']=='NOVO-11':
        assert sum(x['valor'] for x in v['linhas'])==e['subtotal_linhas_revisar']; assert sum(x['valor'] for x in v['linhas'] if x['tipo']=='mensal')==e['subtotal_mensais_pos_obito']; n+=1
    elif c['id']=='NOVO-12':
        assert sum(x['valor'] for x in v['linhas'])==e['bruto']; assert sum(x['valor'] for x in v['linhas'] if not v['titulo_inicio']<=x['competencia']<=v['titulo_fim'])==e['excesso']; assert e['bruto']-e['excesso']==e['subtotal_autorizado']; n+=1
print(f'{n} fixtures com aritmética conferida; {len(cases)-n} exigem teste de comportamento no código; total {len(cases)}.')
