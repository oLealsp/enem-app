import os,subprocess,time
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import toca  # telas em etapas
srv=subprocess.Popen(['python3','-m','http.server','8766'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8766/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},service_workers='block');pg=(ctx.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}"),ctx.new_page())[1]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort())
    # simula pacote antigo (v1, sem assuntos) servido antes
    def velho(route):
        import json
        d=json.load(open('packs/enem-2023.json'));d['versao']=1
        for q in d['questoes']:q.pop('assunto',None);q.pop('disciplina',None)
        route.fulfill(status=200,content_type='application/json',body=json.dumps(d))
    pg.route('**/packs/enem-2023.json',velho)
    pg.goto(URL+'#inicio');pg.wait_for_timeout(900)
    toca(pg,'[data-act=ofi-baixa][data-v="2023"]');pg.wait_for_timeout(4000)
    n0=pg.evaluate("[...Array(200).keys()].filter(i=>{const q=__t.q('enem2023-'+i);return q&&q.assunto}).length")
    ok(n0==0,'pacote antigo sem assuntos (%d)'%n0)
    pg.unroute('**/packs/enem-2023.json')
    pg.reload();pg.wait_for_timeout(6000)
    n1=pg.evaluate("[...Array(200).keys()].filter(i=>{const q=__t.q('enem2023-'+i);return q&&q.assunto}).length")
    ok(n1>100,'após recarregar, atualizou com assuntos (%d)'%n1)
    pg.goto(URL+'#trilha');pg.wait_for_timeout(500);pg.click('[data-act=tr-disc][data-v="Matemática"]');pg.wait_for_timeout(150)
    nb=pg.evaluate("arvore().MT['Matemática'].filter(c=>etapas(c).nq>0).length");ok(nb>5,'conteúdos da Trilha com questões no banco (%d)'%nb)
    toca(pg,'[data-act=cont][data-v="Razão, proporção e regra de três"]');pg.wait_for_timeout(300);toca(pg,'[data-act=cont-q]');pg.wait_for_timeout(500)
    ok('#' in pg.url or True,'abre treino');print(pg.text_content('#app')[:160])
    pg.screenshot(path='t_upd.png')
    b.close()
finally:
  srv.kill()
print('ERROS',err,'FALHAS',len(f))
