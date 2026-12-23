# Correções da revisão de 13/12/2026: tabela da Fátima vazava a tela; na resolução de questões o título ficava cortado.
# Rodar a partir de apps/enem/: python3 fonte/teste_tela_dez.py
import os, threading, http.server
from playwright.sync_api import sync_playwright
from teste_apoio import toca  # telas em etapas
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
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844})
    ctx.add_init_script(SEED + "try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    ctx.route('**/fonts.g*/**', lambda r: r.abort()); ctx.route('**youtube**', lambda r: r.abort())
    pg = ctx.new_page(); pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto(URL + '#desempenho'); pg.wait_for_timeout(1200)
    pg.click('[data-act=prog-aba][data-v=fatima]'); pg.wait_for_timeout(500)
    w = pg.evaluate('[document.documentElement.scrollWidth,innerWidth]')
    ok(w[0] <= w[1], 'Progresso › Fátima sem rolagem horizontal da tela (%d/%d)' % tuple(w))
    ok(pg.query_selector('.tab-rola table') is not None, 'tabela por matéria rola dentro do cartão')
    pg.click('[data-act=prog-aba][data-v=eu]'); pg.wait_for_timeout(200)
    # sessão de questões: o cabeçalho sai, a barra da sessão fica no topo sem cobrir nada
    pg.goto(URL + '#inicio'); pg.wait_for_timeout(500)
    toca(pg,'[data-act=treino]'); pg.wait_for_timeout(400)
    ok(pg.evaluate("location.hash") == '#questao', 'sessão de questões abriu')
    ok(pg.evaluate("getComputedStyle(document.querySelector('header')).display") == 'none', 'na resolução o cabeçalho some')
    top = pg.evaluate("document.querySelector('.qbar').getBoundingClientRect().top")
    ok(top >= -1, 'barra da sessão no topo, visível (top=%s)' % top)
    pg.click('[data-act=sair]') if pg.query_selector('[data-act=sair]') else None
    pg.goto(URL + '#hoje'); pg.wait_for_timeout(400)
    ok(pg.evaluate("getComputedStyle(document.querySelector('header')).display") != 'none', 'fora da sessão o cabeçalho volta')
    b.close()
srv.shutdown()
print('ERROS', err, 'FALHAS', len(f))
