# Gabarito corrigido pelo INEP (13/12/2026): resposta antiga passa a contar pelo gabarito novo, sem perder a resposta marcada.
# Rodar de apps/enem/: python3 fonte/teste_gabarito_inep.py
import os, subprocess, time
from playwright.sync_api import sync_playwright
from teste_apoio import toca  # telas em etapas
srv = subprocess.Popen(['python3', '-m', 'http.server', '8771'], cwd=os.getcwd(), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
URL = 'http://localhost:8771/index.html'; f = []; err = []
def ok(c, m):
    print(('OK   ' if c else 'FALHA ') + m)
    if not c: f.append(m)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
        ctx.add_init_script("try{localStorage.setItem('quem','adm')}catch(e){}")
        pg = ctx.new_page(); pg.on('pageerror', lambda e: err.append(str(e))); pg.route('**/youtube*/**', lambda r: r.abort())
        pg.goto(URL + '#inicio'); pg.wait_for_timeout(600)
        toca(pg,'[data-act=ofi-baixa][data-v="2010"]')
        for i in range(60):
            pg.wait_for_timeout(500)
            if pg.evaluate("!!__t.q('enem2010-139')"): break
        q = pg.evaluate("__t.q('enem2010-139')")
        ok(q and q['gabarito'] == 'B' and q.get('gabaritoTranscrito') == 'A', '2010 q139 com o gabarito do INEP (B)')
        ok(pg.evaluate("__t.q('enem2010-139').conferencia.status").startswith('gabarito conferido com o INEP'), 'questão marcada como conferida com o INEP')
        # respostas antigas, gravadas com o gabarito errado da transcrição
        pg.evaluate("""(async()=>{const S=__t.S();S.tent.push({q:'enem2010-139',d:'2026-12-01',ts:1,r:'A',ok:true,c:'',t:30,m:'treino'},{q:'enem2010-139',d:'2026-12-02',ts:2,r:'B',ok:false,c:'',t:30,m:'treino'});await __t.flush()})()""")
        pg.wait_for_timeout(400); pg.reload(); pg.wait_for_timeout(1200)
        t = pg.evaluate("__t.S().tent.filter(x=>x.q==='enem2010-139').map(x=>[x.r,x.ok])")
        ok(t == [['A', False], ['B', True]], 'acerto recalculado e resposta marcada preservada: ' + str(t))
        ok(pg.evaluate("__t.q('enem2010-139').assunto") == 'Geometria espacial: volumes e sólidos', 'questão ligada ao conteúdo da Trilha')
        b.close()
finally:
    srv.terminate()
print('ERROS', err, 'FALHAS', len(f))
