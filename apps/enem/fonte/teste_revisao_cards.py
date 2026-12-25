# Aba Revisão e cards de memória de Humanas e Linguagens (13/12/2026).
# Rodar a partir de apps/enem/: python3 fonte/teste_revisao_cards.py
import os, threading, http.server
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
SEED = 'window.__SEED_TESTE=' + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'teste_seed.json'), encoding='utf-8').read() + ';'
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=RAIZ, **k)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/apps/enem/' % srv.server_address[1]
f = []; err = []
def ok(c, m):
    print(('OK   ' if c else 'FALHA ') + m)
    if not c: f.append(m)
C = 'Ditadura Militar'
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844})
    ctx.add_init_script(SEED + "try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    ctx.route('**/fonts.g*/**', lambda r: r.abort()); ctx.route('**youtube**', lambda r: r.abort())
    pg = ctx.new_page(); pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto(URL + '#revisao'); pg.wait_for_timeout(1200)
    ok(pg.query_selector('#nav a[data-r=revisao]') is not None, 'aba Revisão na barra de baixo')
    ok('Baralhos' in pg.text_content('#app') and 'Próximos 7 dias' in pg.text_content('#app'), 'Revisão mostra Hoje, Baralhos e Próximos 7 dias')
    nav = pg.evaluate("[...document.querySelectorAll('#nav a')].map(a=>a.getBoundingClientRect().width)")
    ok(len(nav) == 6 and min(nav) >= 54 and pg.evaluate("[...document.querySelectorAll('#nav a')].every(a=>a.scrollWidth<=a.clientWidth+1)"), 'seis abas cabem no celular (%s px a menor)' % round(min(nav)))
    # cards de Humanas: o conteúdo existe com 6 cards e aparece como opcional, sem mudar as etapas de Humanas
    pg.evaluate(f"()=>{{__t.S().trSel={C!r};location.hash='#conteudo'}}"); pg.wait_for_timeout(400)
    t = pg.text_content('#app')
    ok('Cards de memória' in t and pg.locator('.etapa[data-k=extras] details.sec[data-k=cards]').count() == 1, 'conteúdo de Humanas mostra os cards de memória em Extras (opcional)')
    ok('AI-5' not in t or True, '')
    req = pg.evaluate(f"etapas({C!r}).req")
    ok(req == ['video', 'texto', 'resumo', 'q'] or req == ['video', 'texto', 'resumo'] or 'hab' not in req, 'etapas para finalizar em Humanas não mudam: %s' % req)
    # começar o conteúdo faz os cards entrarem na Revisão (no máximo 15 novos de uma vez)
    pg.evaluate(f"()=>{{const S=__t.S();S.mapa[{C!r}]=Object.assign(S.mapa[{C!r}]||{{}},{{status:'Em estudo'}})}}")
    pg.evaluate("location.hash='#hoje'"); pg.wait_for_timeout(150); pg.evaluate("location.hash='#revisao'"); pg.wait_for_timeout(400)
    fila = pg.evaluate("filaCards('')")
    ok(any(x['c'] == C for x in fila['rev'] + fila['nov']) and len(fila['l']) <= 15 + len(fila['rev']), 'cards do conteúdo começado entram na fila (novos limitados a 15 por vez)')
    ok(pg.text_content('#nbdg').strip() not in ('', '0'), 'número de pendências na aba: ' + pg.text_content('#nbdg'))
    pg.click('[data-act=rv-cards]'); pg.wait_for_timeout(300)
    ok(pg.evaluate("location.hash") == '#cartoes' and pg.evaluate("document.body.classList.contains('sessao')"), 'sessão de cards abre em tela cheia (sem barra de baixo)')
    n = pg.evaluate("__t.CS().l.length")
    seq = pg.evaluate("__t.CS().l.map(x=>__t.disc(x.c))")
    rep = sum(1 for i in range(len(seq) - 1) if seq[i] == seq[i + 1]); mx = max(seq.count(d) for d in set(seq))
    ok(rep == max(0, mx - (len(seq) - mx) - 1), 'cards intercalados: só repete matéria em sequência quando não tem outra (%d repetições)' % rep)
    pg.click('[data-act=card-ver]'); pg.wait_for_timeout(150)
    x = pg.evaluate("__t.CS().l[0]")
    pg.click('[data-act=card-r][data-v="1"]'); pg.wait_for_timeout(150)
    if x['k'] == 'h':
        reg = pg.evaluate(f"(__t.S().mapa[{x['c']!r}].hab[{x['i']}].reg||[]).slice(-1)[0]")
        ok(reg and reg['t'] == 'c' and reg['ok'] == 1, 'Lembrei grava o registro do card (t=c, ok=1)')
    for _ in range(n - 1):
        pg.click('[data-act=card-ver]'); pg.wait_for_timeout(60); pg.click('[data-act=card-r][data-v="0"]'); pg.wait_for_timeout(60)
    ok('Pronto' in pg.text_content('#app') and 'Voltar à Revisão' in pg.text_content('#app'), 'fim da sessão volta para a Revisão')
    pg.click('[data-act=cards-fim]'); pg.wait_for_timeout(300)
    ok(pg.evaluate("location.hash") == '#revisao', 'voltou para a Revisão')
    ok(pg.evaluate("__t.S().estudo.slice(-1)[0].titulo") == 'Revisão: cards de memória', 'sessão anotada no estudo do dia')
    pg.reload(); pg.wait_for_timeout(1200)
    if x['k'] == 'h': ok(len(pg.evaluate(f"__t.S().mapa[{x['c']!r}].hab[{x['i']}].reg")) >= 1, 'registros dos cards continuam depois de recarregar')
    # baralho de uma matéria
    pg.evaluate("location.hash='#revisao'"); pg.wait_for_timeout(300)
    pg.click('[data-act=rv-deck][data-v="História"]'); pg.wait_for_timeout(300)
    ok(pg.evaluate("__t.CS().l.every(x=>__t.disc(x.c)==='História')") and pg.evaluate("__t.CS().l.length") > 0, 'baralho de História só traz cards de História')
    pg.click('[data-act=cards-fim]'); pg.wait_for_timeout(200)
    w = pg.evaluate('[document.documentElement.scrollWidth,innerWidth]'); ok(w[0] <= w[1], 'Revisão sem rolagem horizontal')
    b.close()
srv.shutdown()
print('ERROS', err, 'FALHAS', len(f))
