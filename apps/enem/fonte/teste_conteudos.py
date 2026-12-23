import os,subprocess,time,json
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8773'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8773/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
cont={**json.load(open('dados/conteudos-CN.json')),**json.load(open('dados/conteudos-LC.json')),**json.load(open('dados/conteudos-MT.json'))}
for c,v in json.load(open('dados/videos.json')).items():  # a sequência de aulas vale sobre o vídeo antigo, como no build.py
    if c in cont: cont[c].update(v)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':360,'height':800},service_workers='block');ctx.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    pg=ctx.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.route('**/fonts.g*/**',lambda r:r.abort());pg.route('**/youtube*/**',lambda r:r.abort())
    pg.goto(URL+'#trilha');pg.wait_for_timeout(900)
    ruins=[]
    for c,v in cont.items():
        pg.evaluate(f"__t.S().trSel={json.dumps(c)}");pg.evaluate('location.hash="#hoje"');pg.wait_for_timeout(20);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(60)
        src=pg.evaluate("(document.querySelector('.vid iframe')||{}).src||''");txt=pg.text_content('.txt-c') if pg.locator('.txt-c').count() else ''
        busca=pg.locator('a[href*="youtube.com/results"],a[href*="google.com/search"]').count()
        if v['videos'][0][0] not in src or len(txt)<800 or busca or '**' in txt: ruins.append((c,len(txt),busca,v['videos'][0][0] in src))
    ok(not ruins,f'{len(cont)} conteúdos com texto e vídeo dentro do app, sem busca externa {ruins[:3]}')
    pg.evaluate("__t.S().trSel='Gêneros literários: épico e narrativo'");pg.evaluate('location.hash="#hoje"');pg.wait_for_timeout(20);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(80)
    ok(pg.locator('.txt-c ul li').count()>=8,'listas renderizadas como itens')
    pg.screenshot(path='t_cont_lc.png',full_page=True)
    pg.evaluate("__t.S().trSel='Ecologia (cadeias, ciclos, impactos)'");pg.evaluate('location.hash="#hoje"');pg.wait_for_timeout(20);pg.evaluate('location.hash="#conteudo"');pg.wait_for_timeout(80);pg.screenshot(path='t_cont_cn.png',full_page=True)
    print('ERROS',err,'FALHAS',len(f))
finally: srv.terminate()
