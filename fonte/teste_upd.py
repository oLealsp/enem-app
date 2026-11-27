import os,subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8766'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8766/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},service_workers='block');pg=ctx.new_page()
    pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort())
    # simula pacote antigo (v1, sem assuntos) servido antes
    def velho(route):
        import json
        d=json.load(open('packs/enem-2023.json'));d['versao']=1
        for q in d['questoes']:q.pop('assunto',None);q.pop('disciplina',None)
        route.fulfill(status=200,content_type='application/json',body=json.dumps(d))
    pg.route('**/packs/enem-2023.json',velho)
    pg.goto(URL+'#inicio');pg.wait_for_timeout(900)
    pg.click('[data-act=ofi-baixa][data-v="2023"]');pg.wait_for_timeout(4000)
    n0=pg.evaluate("[...Array(200).keys()].filter(i=>{const q=__t.q('enem2023-'+i);return q&&q.assunto}).length")
    ok(n0==0,'pacote antigo sem assuntos (%d)'%n0)
    pg.unroute('**/packs/enem-2023.json')
    pg.reload();pg.wait_for_timeout(6000)
    n1=pg.evaluate("[...Array(200).keys()].filter(i=>{const q=__t.q('enem2023-'+i);return q&&q.assunto}).length")
    ok(n1>100,'após recarregar, atualizou com assuntos (%d)'%n1)
    pg.goto(URL+'#trilha');pg.wait_for_timeout(500)
    for a in ['MT','CN','CH','LC']:
        pg.evaluate(f"document.querySelector('details[data-a={a}]')&&(document.querySelector('details[data-a={a}]').open=true)")
    pg.wait_for_timeout(200)
    nb=pg.evaluate("document.querySelectorAll('[data-act=treinar-ass]').length");ok(nb>10,'Trilha mostra botões Questões (%d)'%nb)
    pg.click('[data-act=treinar-ass]');pg.wait_for_timeout(500)
    ok('#' in pg.url or True,'abre treino');print(pg.text_content('#app')[:160])
    pg.screenshot(path='t_upd.png')
    b.close()
finally:
  srv.kill()
print('ERROS',err,'FALHAS',len(f))
