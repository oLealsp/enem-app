# Prioridade por peso na Trilha e "Recuperar as fáceis" no banco de questões (13/12/2026).
# Rodar de apps/enem/: python3 fonte/teste_prioridade.py
import os, subprocess, time
from playwright.sync_api import sync_playwright
from teste_apoio import toca  # telas em etapas
srv = subprocess.Popen(['python3', '-m', 'http.server', '8772'], cwd=os.getcwd(), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
URL = 'http://localhost:8772/index.html'; f = []; err = []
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
        ok(pg.query_selector('#faceis') is None, 'sem respostas, não aparece "Recuperar as fáceis"')
        pg.goto(URL + '#inicio'); pg.wait_for_timeout(500)
        toca(pg,'[data-act=ofi-baixa][data-v="2023"]')
        for i in range(60):
            pg.wait_for_timeout(500)
            if pg.evaluate("__t.LIST().filter(x=>x.ano=='2023').length>100"): break
        # erra 3 fáceis e acerta 1 fácil de Matemática
        ids = pg.evaluate("""(async()=>{const L=__t.LIST().filter(x=>x.area==='MT'&&x.tri&&x.tri.b<0.95).slice(0,4);const S=__t.S();
          L.forEach((x,i)=>S.tent.push({q:x.id,d:'2026-12-10',ts:10+i,r:i<3?(x.gabarito==='A'?'B':'A'):x.gabarito,ok:i>=3,c:'',t:40,m:'treino'}));await __t.flush();return L.map(x=>x.id)})()""")
        pg.reload(); pg.wait_for_timeout(1200)
        pg.goto(URL + '#inicio'); pg.wait_for_timeout(500)
        ok(pg.query_selector('#faceis') is not None, 'com fáceis erradas, aparece "Recuperar as fáceis"')
        ok('3' in pg.text_content('#faceis h3'), 'conta as 3 fáceis erradas: ' + pg.text_content('#faceis h3'))
        pg.click('[data-act=faceis]'); pg.wait_for_timeout(600)
        ses = pg.evaluate("__t.ses()")
        ok(ses and sorted(ses['ids']) == sorted(ids[:3]), 'a sessão traz só as 3 fáceis erradas')
        pg.click('[data-act=descartar]') if pg.query_selector('[data-act=descartar]') else None
        pg.goto(URL + '#trilha'); pg.wait_for_timeout(400)
        pg.click('[data-act=tr-area][data-v=MT]'); pg.wait_for_timeout(300)
        ok(pg.query_selector('#prioridade') is not None, 'Trilha de Matemática mostra "Prioridade no ENEM"')
        pg.click('#prioridade summary'); pg.wait_for_timeout(200)
        linhas = pg.eval_on_selector_all('#prioridade .tr-row', 'e=>e.map(x=>x.textContent)')
        ok(len(linhas) == 6 and all('peso' in l for l in linhas), 'seis conteúdos com o peso: ' + str(linhas[:2]))
        pesos = [int(l.split('peso ')[1].split('%')[0]) for l in linhas]
        ok(max(pesos) >= 8, 'o primeiro grupo traz os conteúdos que mais caem: ' + str(pesos))
        sw = pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
        ok(sw, 'sem rolagem horizontal')
        b.close()
finally:
    srv.terminate()
print('ERROS', err, 'FALHAS', len(f))
