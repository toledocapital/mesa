import openpyxl, json, copy
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
B=json.load(open('/home/claude/mesa-repo/regras/banco-legislativo.json')); R={r['id']:r for r in B['regras']}; TB=B['tabelas']
N=[('fundamento_conferido','Fundamento conferido'),('formula_validada','Fórmula validada'),('integracao_documental','Integração documental validada'),('autorizada_comercial','Autorizada para uso comercial')]
MUD={
 'G04':'Rodada 7: calculada competência por competência com o valor de cada uma (campo da equipe ou memória da CUC); sem valores = só estimativa (prev = null). Linha da tabela no banco: [202101, 999912, 14,25%, G04].',
 'G05':'Rodada 7: inativo estadual pela fórmula diferencial: 14,25% × [máx(0; provento + diferença − piso) − máx(0; provento − piso)], piso = maior entre R$ 3.000 e 1 SM. Sem provento original = estimativa. Cumulativa com G04 (não substitui).',
 'M01':'Rodada 7: por competência; linha da tabela no banco com a regra M01.','M02':'Rodada 7: por competência; linha com a regra M02; cumulativa com M03.',
 'M03':'Rodada 7: M03 (dobro do teto, doença incapacitante) passa a COMPLEMENTAR M02/M01 — antes substituía.','M04':'Rodada 7: linha da tabela no banco com a regra M04.',
 'G01':'Rodada 7: linha da tabela no banco com a regra G01.','G02':'Rodada 7: linha da tabela no banco com a regra G02.','G03':'Rodada 7: linha da tabela no banco com a regra G03.',
 'IR02':'Rodada 7: tabela 2026 lida do banco; tabela escolhida pelo ano efetivo/previsto do RECEBIMENTO; ano sem tabela = projeção (ESTIMADO), nunca zero; sem meses = PENDENTE (nunca 1 mês).',
 'IR11':'Rodada 7: só RPV (precatório federal não entra); sem "parcelas do exercício corrente" o cenário B fica incompleto (não usa zero meses).',
 'IR10':'Fundamento conferido por decisão do Dr. Paulo (rodada 7). Sem autorização comercial.','IR06':'Fundamento conferido por decisão do Dr. Paulo (rodada 7). Sem autorização comercial.',
 'IR12':'STJ Temas 121 e 881 tratados como conferidos, nos seus limites (decisão do Dr. Paulo, rodada 7). Sem autorização comercial.',
 'H01':'Rodada 7: destaque parcial — saldo = contratado − destacado − pago − dispensado; destaque sem contrato conhecido = saldo PENDENTE (não zero); confirmação "destaque = contrato integral" com documento e responsável.',
 'RGPS01':'Rodada 7: tabela do RGPS lida do banco; usada também para conferir a memória da CUC linha a linha (regime INSS).'}
def ligadas(rid):
    out=[]
    for ente,d in TB['prev'].items():
        for k,rows in d.items():
            for r in rows:
                if len(r)>4 and r[4]==rid: out.append(f"{ente}.{k} {r[0]}–{r[1]} {r[2]}%")
    if rid=='IR02': out.append('ir.2026 (limites e alíquotas)')
    if rid=='RGPS01': out.append(f"rgps ({len(TB['rgps'])} períodos)")
    return '; '.join(out) or '—'
src=openpyxl.load_workbook('/home/claude/entrega/r6/Matriz-55-regras-r6.xlsx')
HF=Font(bold=True,color='FFFFFF'); HFILL=PatternFill('solid',fgColor='1F3A2E'); YES=PatternFill('solid',fgColor='DCEFD9'); NO=PatternFill('solid',fgColor='F6E1DC')
def addcols(ws, idcol):
    c0=ws.max_column
    heads=[h for _,h in N]+['Tabelas do banco ligadas a esta regra','Mudança na rodada 7']
    for i,h in enumerate(heads): c=ws.cell(1,c0+1+i,h); c.font=HF; c.fill=HFILL; c.alignment=Alignment(wrap_text=True,vertical='top')
    for row in range(2, ws.max_row+1):
        rid=ws.cell(row,idcol).value
        r=R.get(rid)
        if not r: continue
        for i,(k,_) in enumerate(N):
            v=r['validacao'][k]; c=ws.cell(row,c0+1+i,'SIM' if v else 'NÃO'); c.fill=YES if v else NO
        ws.cell(row,c0+1+len(N),ligadas(rid)).alignment=Alignment(wrap_text=True,vertical='top')
        ws.cell(row,c0+2+len(N),MUD.get(rid,'')).alignment=Alignment(wrap_text=True,vertical='top')
    for i in range(len(heads)): ws.column_dimensions[get_column_letter(c0+1+i)].width=24 if i<4 else 46
ap=src['Para aprovação (14)']; addcols(ap, 2)
# decisão por nível (só o Dr. Paulo marca)
c0=ap.max_column
for i,(k,h) in enumerate(N[1:]):
    c=ap.cell(1,c0+1+i,f'Decisão: {h} (SIM/NÃO)'); c.font=HF; c.fill=PatternFill('solid',fgColor='8A6D1F'); c.alignment=Alignment(wrap_text=True)
    ap.column_dimensions[get_column_letter(c0+1+i)].width=22
rg=src['Regras']; addcols(rg, 3)
# aba de tabelas
tw=src.create_sheet('Tabelas (fonte única)')
tw.append(['Tabela','Ente / ano','Vínculo','De (AAAAMM)','Até (AAAAMM)','Alíquota / dado','Fonte legal','Regra do banco'])
for ente,d in TB['prev'].items():
    for k,rows in d.items():
        for r in rows: tw.append(['Previdência', ente, k, r[0], r[1], r[2], r[3], r[4] if len(r)>4 else None])
for ano,t in TB['ir'].items(): tw.append(['IR (RRA)', ano, '—', None, None, 'limites '+', '.join(f"{x/100:.2f}" for x in t['limites'])+' | alíquotas '+', '.join(f"{a/100:.1f}%" for a in t['aliqs']), t['fonte'], t['regra']])
for t in TB['rgps']: tw.append(['RGPS', '—', t['modo'], t['de'], t['ate'], json.dumps(t['faixas']), t['fonte'], t['regra']])
for t in TB['teto_rgps']: tw.append(['Teto do RGPS', '—', '—', t[0] if isinstance(t,list) else None, None, json.dumps(t), '—', 'RGPS01'])
for c in tw[1]: c.font=HF; c.fill=HFILL
for col,w in zip('ABCDEFGH',[14,12,10,12,12,40,60,12]): tw.column_dimensions[col].width=w
src.save('/home/claude/entrega/r7/Matriz-55-regras-r7.xlsx')
# tabela de aprovação individual
wb=openpyxl.load_workbook('/home/claude/entrega/r7/Matriz-55-regras-r7.xlsx')
for n in list(wb.sheetnames):
    if n!='Para aprovação (14)': del wb[n]
wb.save('/home/claude/entrega/r7/Tabela-aprovacao-14-regras-r7.xlsx')
print('ok', ap.max_row-1, rg.max_row-1, tw.max_row-1)
