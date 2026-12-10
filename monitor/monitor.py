#!/usr/bin/env python3
"""Monitoramento legislativo da Mesa Toledo 2.0 (ambiente de testes).

Consulta as fontes oficiais de monitor/fontes.json, normaliza o texto, calcula o hash e compara com a última
consulta. Registra: data da consulta, fonte, situação HTTP, alteração identificada, regras afetadas e impacto
esperado. NÃO altera a Mesa nem o banco de regras: toda mudança vira alerta para validação do advogado.
Não usa IA. Uso: python3 monitor.py --dados DIR [--fontes ARQ]
"""
import argparse, hashlib, html, json, os, re, subprocess, sys, tempfile, urllib.request, datetime

def agora():
    return datetime.datetime.now(datetime.timezone.utc).astimezone(datetime.timezone(datetime.timedelta(hours=-3))).isoformat(timespec="seconds")

def baixar(url, timeout=60):
    # Alguns sites oficiais (ex.: legisla.casacivil.go.gov.br) recusam robôs sem cabeçalhos de navegador.
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 MesaToledo-Monitor/1.1",
        "Accept": "text/html,application/pdf,application/json;q=0.9,*/*;q=0.8", "Accept-Language": "pt-BR,pt;q=0.9"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.status, r.read(), r.headers.get("content-type", "")

def texto(tipo, corpo):
    if tipo == "pdf":
        with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
            f.write(corpo); f.flush()
            try:
                t = subprocess.run(["pdftotext", "-layout", f.name, "-"], capture_output=True, text=True, timeout=120).stdout
            except FileNotFoundError:
                t = ""
        return t or corpo.decode("latin-1", "ignore")
    t = corpo.decode("utf-8", "ignore")
    if tipo == "json":
        try:
            j = json.loads(t)
            # só o que é norma: textos dos segmentos e anotações de vigência (ignora campos voláteis)
            partes = []
            def walk(o):
                if isinstance(o, dict):
                    for k in ("textoIntegra", "texto", "dataInicioVigencia"):
                        if isinstance(o.get(k), str): partes.append(o[k])
                    for v in o.values(): walk(v)
                elif isinstance(o, list):
                    for v in o: walk(v)
            walk(j); t = "\n".join(partes)
        except Exception:
            pass
    t = re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>", " ", t)
    t = re.sub(r"(?s)<[^>]+>", " ", t)
    return html.unescape(t)

VOLATEIS = [r"\d{2}/\d{2}/\d{4}\s+\d{2}h\d{2}", r"Atualizado em[^\n]{0,40}", r"Publicado em[^\n]{0,40}", r"[0-9a-f]{32,}", r"csrf[^\s]*"]

def normalizar(t):
    for v in VOLATEIS: t = re.sub(v, " ", t, flags=re.I)
    return re.sub(r"\s+", " ", t).strip()

def trecho_diferente(a, b, n=240):
    if not a: return ""
    i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]: i += 1
    return b[max(0, i-60): i+n]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--dados", required=True); ap.add_argument("--fontes", default=os.path.join(os.path.dirname(__file__), "fontes.json"))
    a = ap.parse_args(); os.makedirs(a.dados, exist_ok=True)
    F = json.load(open(a.fontes, encoding="utf-8"))
    est_p = os.path.join(a.dados, "estado.json"); estado = json.load(open(est_p, encoding="utf-8")) if os.path.exists(est_p) else {}
    consulta = {"data": agora(), "versao_fontes": F.get("versao"), "resultados": []}; alertas = []
    for f in F["fontes"]:
        r = {"fonte": f["id"], "nome": f["nome"], "url": f["url"], "regras_afetadas": f["regras"], "impacto_esperado": f["impacto"]}
        try:
            st, corpo, ct = baixar(f["url"]); t = normalizar(texto(f["tipo"], corpo)); h = hashlib.sha256(t.encode()).hexdigest()
            ant = estado.get(f["id"]); r.update(http=st, hash=h, tamanho=len(t))
            if ant is None and f["id"].endswith("2027"): r["estado"] = "ALTERAÇÃO IDENTIFICADA"; r["alteracao"] = "PUBLICADA (página nova)"; alertas.append(r)
            elif ant is None: r["estado"] = "LINHA DE BASE"; r["alteracao"] = "primeira consulta registrada"
            elif ant["hash"] != h:
                r["estado"] = "ALTERAÇÃO IDENTIFICADA"; r["alteracao"] = "texto alterado desde " + ant["data"]; r["trecho"] = trecho_diferente(ant.get("amostra", ""), t[:20000])
                alertas.append(r)
            else: r["estado"] = "SEM ALTERAÇÃO"; r["alteracao"] = "texto igual ao da consulta de " + ant["data"]
            estado[f["id"]] = {"hash": h, "data": consulta["data"], "amostra": t[:20000]}
        except Exception as e:
            code = getattr(e, "code", None)
            r.update(http=code, estado="FONTE INDISPONÍVEL", alteracao="não foi possível consultar (" + str(e)[:160] + "); a última versão conhecida continua valendo")
            if code == 404 and f["id"].endswith("2027"): r.update(estado="SEM ALTERAÇÃO", alteracao="tabela ainda não publicada (404)")
        consulta["resultados"].append(r)
    json.dump(estado, open(est_p, "w", encoding="utf-8"), ensure_ascii=False)
    json.dump(consulta, open(os.path.join(a.dados, "ultima-consulta.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    with open(os.path.join(a.dados, "historico.jsonl"), "a", encoding="utf-8") as h:
        for r in consulta["resultados"]: h.write(json.dumps({"data": consulta["data"], **{k: r.get(k) for k in ("fonte", "http", "estado", "alteracao", "regras_afetadas")}}, ensure_ascii=False) + "\n")
    from collections import Counter
    cont = Counter(r["estado"] for r in consulta["resultados"]); consulta["resumo"] = dict(cont)
    json.dump(consulta, open(os.path.join(a.dados, "ultima-consulta.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    L = [f"# Monitoramento legislativo — {consulta['data']}", "", "Nenhuma regra da Mesa foi alterada automaticamente. Cada ALTERAÇÃO IDENTIFICADA precisa de validação do advogado.", "",
         "Resumo: " + "; ".join(f"{k}: {v}" for k, v in sorted(cont.items())), "",
         "| Fonte | Estado | Detalhe | Regras afetadas | Impacto esperado |", "|---|---|---|---|---|"]
    for r in consulta["resultados"]: L.append(f"| {r['nome']} | **{r['estado']}** | {r['alteracao']} | {', '.join(r['regras_afetadas'])} | {r['impacto_esperado']} |")
    if alertas:
        L += ["", "## Alterações identificadas"]
        for r in alertas: L += [f"### {r['nome']}", f"- URL: {r['url']}", f"- Regras: {', '.join(r['regras_afetadas'])} → marcar como **a validar**", f"- Impacto: {r['impacto_esperado']}", f"- Trecho alterado: `{(r.get('trecho') or '')[:240]}`", ""]
    open(os.path.join(a.dados, "alertas.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")
    print(f"{len(consulta['resultados'])} fontes consultadas; {len(alertas)} alteração(ões).")
    open(os.path.join(a.dados, "ALTERACOES"), "w").write(str(len(alertas)))
    return 0

if __name__ == "__main__":
    sys.exit(main())
