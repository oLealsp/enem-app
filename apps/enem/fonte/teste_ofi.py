import os,subprocess,time
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import abre, toca  # telas em etapas
srv=subprocess.Popen(['python3','-m','http.server','8765'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8765/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},device_scale_factor=2,service_workers='block');pg=(ctx.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}"),ctx.new_page())[1]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.goto(URL+'#trilha');pg.wait_for_timeout(500)
    t=pg.text_content('#app');ok('Trilha' in t and 'conteúdos finalizados' in t and 'Lacunas' in t,'Trilha com resumo, lacunas e diário')
    ok(pg.locator('[data-act=tr-area]').count()>=4,'abas de área')
    ok('Adição e subtração' in t,'Matemática aberta por padrão, começando pela Matemática básica')
    pg.click('[data-act=tr-area][data-v=CH]');pg.wait_for_timeout(100);pg.click('[data-act=tr-disc][data-v=Filosofia]');pg.wait_for_timeout(100)
    rows=pg.evaluate("[...document.querySelectorAll('.tr-lista .tr-row .tr-nome')].map(e=>e.textContent)");ok(rows and 'Antigos' in rows[0] and 'Existencialismo' in rows[-1],'Filosofia em ordem: '+rows[0][:25])
    pg.screenshot(path='t_trilha.png',full_page=False)
    pg.reload();pg.wait_for_timeout(400);ok('Platão' in pg.text_content('#app'),'área/disciplina lembradas após recarregar')
    toca(pg,'.tr-lista .tr-row >> nth=3');pg.wait_for_timeout(200);ok('Ler o texto' in pg.text_content('#app'),'linha inteira abre o conteúdo')
    c=pg.evaluate('__t.S().trSel');st=pg.evaluate(f'(__t.S().mapa["{c}"]||{{}}).status||"Não iniciado"')
    toca(pg,'[data-act=tr-st]');pg.wait_for_timeout(100);ok(pg.evaluate(f'__t.S().mapa["{c}"].status')!=st,'status muda dentro do conteúdo')
    pg.click('[data-act=cont-voltar]');pg.wait_for_timeout(200);ok('Filosofia' in pg.text_content('.tr-lista h3'),'voltar cai na disciplina certa')
    abre(pg,'#rg-t');pg.wait_for_timeout(100)
    abre(pg,'#rg-t').fill('#rg-t','Revisão de frações');abre(pg,'#rg-m').fill('#rg-m','20');toca(pg,'[data-act=reg]');pg.wait_for_timeout(100)
    ok(pg.evaluate('__t.S().estudo.slice(-1)[0].min')==20,'registrar estudo no diário')
    abre(pg,'#lc-t');pg.wait_for_timeout(100)
    abre(pg,'#lc-t').fill('#lc-t','Não entendi MMC');toca(pg,'[data-act=lac-add]');ok(pg.evaluate('__t.S().lac.length')==4,'nova lacuna')
    w=pg.evaluate('[document.documentElement.scrollWidth,innerWidth]');ok(w[0]<=w[1],'trilha sem rolagem horizontal')
    pg.goto(URL+'#inicio');pg.wait_for_timeout(800)
    ok('Provas oficiais' in pg.text_content('#app') and pg.query_selector('[data-act=ofi-baixa][data-v="2023"]') is not None,'lista de provas oficiais carrega')
    toca(pg,'[data-act=ofi-baixa][data-v="2023"]');pg.wait_for_selector('[data-act=ofi-dia][data-v="2023-1"]',state='attached',timeout=60000)
    ok(pg.evaluate('__t.idx()')>=180,'ENEM 2023 baixado e indexado')
    toca(pg,'[data-act=ofi-dia][data-v="2023-1"]');pg.wait_for_timeout(300)
    s=pg.evaluate('__t.ses()');ok(88<=len(s['ids'])<=90 and s['limite']==330*60000,f'Dia 1 = 90 questões e 5h30 ({len(s["ids"])})')
    ok(s['ids'][0].startswith('enem2023-1') and 'espanhol' not in ''.join(s['ids']),'começa na Q1 em inglês, sem espanhol')
    pg.screenshot(path='t_q1.png')
    # questão com imagem inline
    ids=s['ids'];k=next(i for i,x in enumerate(ids) if pg.evaluate(f'(__t.q("{x}").imagens||[]).length>0'))
    pg.evaluate(f'(()=>{{const s=__t.ses();s.i={k}}})()');pg.goto(URL+'#questao');pg.wait_for_timeout(300)
    ok(pg.evaluate('document.querySelectorAll("#app .base img, #app .enun img").length')>0,'imagem aparece no texto da questão')
    pg.screenshot(path='t_img.png')
    pg.reload();pg.wait_for_timeout(600);ok(pg.evaluate('__t.idx()')>=180,'pacote continua após recarregar')
    b.close()
finally: srv.terminate()
print('ERROS',err,'FALHAS',len(f))
