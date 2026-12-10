import json, openpyxl
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
from collections import Counter
B=json.load(open('/home/claude/mesa-repo/regras/banco-legislativo.json'))
N=[('fundamento_conferido','Fundamento jurídico conferido'),('formula_validada','Fórmula matematicamente validada'),('integracao_documental','Integração documental validada'),('autorizada_comercial','Autorização comercial')]
cat=lambda s: 'CONFERIDA EM PARTE' if s.startswith('CONFERIDA EM PARTE') else 'CONFERIDA' if s.startswith('CONFERIDA') else 'BLOQUEADA' if s.startswith('BLOQUEADA') else 'OUTRA'
txt=lambda v: '; '.join(map(str,v)) if isinstance(v,list) else ('' if v is None else str(v))
wb=openpyxl.Workbook(); rs=wb.active; rs.title='Resumo'
HF=Font(bold=True,color='FFFFFF'); HFILL=PatternFill('solid',fgColor='1F3A2E'); DEC=PatternFill('solid',fgColor='8A6D1F')
YES=PatternFill('solid',fgColor='DCEFD9'); NO=PatternFill('solid',fgColor='F6E1DC')
c=Counter(cat(r['status']) for r in B['regras'])
rs.append(['Tabela de aprovação gerada diretamente do banco legislativo', f"versão {B['versao']}"]); rs['A1'].font=Font(bold=True,size=13)
rs.append([]); rs.append(['Situação no banco','Regras'])
for k in ['CONFERIDA','CONFERIDA EM PARTE','BLOQUEADA']: rs.append([k, c.get(k,0)])
rs.append(['Total', len(B['regras'])]); rs.append([])
rs.append(['Nível de validação','SIM','NÃO'])
for k,h in N:
    s=sum(1 for r in B['regras'] if r['validacao'][k]); rs.append([h, s, len(B['regras'])-s])
sem_fonte=[r['id'] for r in B['regras'] if r['validacao']['fundamento_conferido'] and not txt(r.get('fonte_oficial')).strip()]
rs.append([]); rs.append(['Regras com fundamento conferido e sem fonte oficial registrada', ', '.join(sem_fonte) or 'nenhuma'])
rs.append(['Observação','Nada foi marcado automaticamente. "Fundamento conferido" vem do status registrado no banco após conferência na fonte oficial. As outras três colunas só o Dr. Paulo marca, regra por regra.'])
for r in (3,9): 
    for x in rs[r]: x.font=HF; x.fill=HFILL
rs.column_dimensions['A'].width=58; rs.column_dimensions['B'].width=60; rs.column_dimensions['C'].width=10
ws=wb.create_sheet('Regras (55)')
H=['ID','Ente','Tema','Fundamento','Fonte oficial conferida','Situação','Status completo']+[h for _,h in N]+['Pendências','Decisão: fórmula validada (SIM/NÃO)','Decisão: integração documental (SIM/NÃO)','Decisão: autorização comercial (SIM/NÃO)','Observação do Dr. Paulo']
ws.append(H)
for i,h in enumerate(H,1):
    x=ws.cell(1,i); x.font=HF; x.fill=DEC if h.startswith('Decisão') or h.startswith('Observação') else HFILL; x.alignment=Alignment(wrap_text=True,vertical='top')
for r in B['regras']:
    row=[r['id'],r.get('ente'),r.get('tema'),txt(r.get('fundamento')),txt(r.get('fonte_oficial')),cat(r['status']),r['status']]+['SIM' if r['validacao'][k] else 'NÃO' for k,_ in N]+[txt(r.get('pendencias')),'','','','']
    ws.append(row)
    for j in range(len(N)): x=ws.cell(ws.max_row,8+j); x.fill=YES if x.value=='SIM' else NO
for i,w in enumerate([8,12,30,40,40,18,40,14,14,14,14,50,16,16,16,30],1): ws.column_dimensions[get_column_letter(i)].width=w
for row in ws.iter_rows(min_row=2):
    for x in row: x.alignment=Alignment(wrap_text=True,vertical='top')
ws.freeze_panes='B2'; ws.auto_filter.ref=ws.dimensions
wb.save('/home/claude/entrega/r7/Tabela-aprovacao-55-regras-r7.xlsx')
print(dict(c), 'sem fonte:', sem_fonte)
