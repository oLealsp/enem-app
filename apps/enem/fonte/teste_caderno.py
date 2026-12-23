import os,subprocess,time,json,base64
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import abre, toca  # telas em etapas
srv=subprocess.Popen(['python3','-m','http.server','8778'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
U='http://localhost:8778/index.html';f=[];err=[]
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
# imagem de teste (página de caderno simulada)
from PIL import Image,ImageDraw
im=Image.new('RGB',(2400,3200),'white');d=ImageDraw.Draw(im)
for y in range(100,3200,80):d.line((0,y,2400,y),fill=(180,200,230),width=3)
d.text((200,200),'BIO 03  Ecologia',fill='blue');im.save('/tmp/pagina.jpg',quality=90)
C='Ecologia (cadeias, ciclos, impactos)'
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(viewport={'width':360,'height':800},service_workers='block');c.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    P=c.new_page();P.on('pageerror',lambda e:err.append(str(e)));P.route('**/fonts.g*/**',lambda r:r.abort());P.route('**/youtube*/**',lambda r:r.abort())
    P.goto(U+'#inicio');P.wait_for_timeout(900);toca(P,'[data-act=ofi-baixa][data-v="2023"]');P.wait_for_timeout(2500)
    P.evaluate(f"__t.S().trSel={json.dumps(C)}");P.evaluate('location.hash="#conteudo"');P.wait_for_timeout(200)
    abre(P,'details.sec[data-k=apoio]');P.wait_for_timeout(50)  # Natureza: resumo fica em Extras
    t=P.text_content('#app');ok('No caderno, escreva BIO' in t,'Opções mostra o código do caderno: '+t[t.find('No caderno, escreva'):][:26])
    P.set_input_files('#ft-in','/tmp/pagina.jpg');P.wait_for_timeout(1500)
    m=P.evaluate(f"__t.S().mapa[{json.dumps(C)}]");ok(len(m.get('fotos',[]))==1,'foto da página guardada')
    sz=P.evaluate(f"(async()=>{{const i=__t.S().mapa[{json.dumps(C)}].fotos[0].id;const r=await new Promise(res=>{{const q=indexedDB.open('enem-questoes');q.onsuccess=()=>{{const g=q.result.transaction('kv').objectStore('kv').get('foto:'+i);g.onsuccess=()=>res(g.result)}}}});return r?r.length:0}})()")
    ok(0<sz<450000,'foto comprimida (%d KB)'%(sz//1024))
    ok(P.evaluate("document.querySelector('img[data-foto]').src.startsWith('data:image/jpeg')"),'miniatura aparece')
    ok(P.locator('.etapa.op h4',has_text='resumo').text_content().startswith('✓'),'foto do caderno conclui o resumo')
    # perguntas
    for q,a in [('O que é eutrofização?','Excesso de nutrientes, algas, falta de O2, peixes morrem'),('Quanto da energia passa de um nível trófico ao outro?','Cerca de 10%')]:
        abre(P,'#pq-q').fill('#pq-q',q);abre(P,'#pq-a').fill('#pq-a',a);toca(P,'[data-act=pq-add]');P.wait_for_timeout(100)
    ok(len(P.evaluate(f"__t.S().mapa[{json.dumps(C)}].perg"))==2,'duas perguntas salvas')
    P.evaluate(f"__t.S().mapa[{json.dumps(C)}].perg.forEach(q=>q.due='2020-01-01')");P.evaluate('location.hash="#hoje"');P.wait_for_timeout(200)
    t=P.text_content('#app');ok('Suas perguntas' in t and '2 perguntas' in t,'Hoje chama a revisão das perguntas')
    P.click('.card.go [data-act=cards]');P.wait_for_timeout(200);ok(P.evaluate('location.hash')=='#cartoes','abre os flashcards')
    P.click('[data-act=card-ver]');P.wait_for_timeout(80);P.click('[data-act=card-r][data-v="1"]');P.wait_for_timeout(80)
    P.click('[data-act=card-ver]');P.wait_for_timeout(80);P.click('[data-act=card-r][data-v="0"]');P.wait_for_timeout(80)
    ok('lembrou de 1 de 2' in P.text_content('#app'),'resultado: 1 de 2')
    ds=P.evaluate(f"__t.S().mapa[{json.dumps(C)}].perg.map(q=>q.b)");ok(sorted(ds)==[0,1],'lembrada sobe de caixa, esquecida volta amanhã')
    P.click('[data-act=cards-fim]');P.wait_for_timeout(100);ok('Suas perguntas' not in P.text_content('.card.go') if P.locator('.card.go').count() else True,'sem revisão pendente depois')
    # por que errei
    P.evaluate('location.hash="#inicio"');P.wait_for_timeout(150);toca(P,'[data-act=treino]');P.wait_for_timeout(200)
    g=P.evaluate('__t.q(__t.ses().ids[0]).gabarito');w='B' if g!='B' else 'C'
    P.click(f'[data-act=pick][data-v={w}]');P.click('[data-act=conf][data-v=confiante]');P.wait_for_timeout(100)
    ok(P.locator('[data-act=mot]').count()==5,'errou: aparece "Por que errei?"')
    P.click('[data-act=mot][data-v=atencao]');P.wait_for_timeout(80);ok('releia o comando' in P.text_content('#app'),'dica para o tipo de erro')
    P.click('[data-act=sair]');P.wait_for_timeout(100);P.evaluate('location.hash="#desempenho"');P.wait_for_timeout(200)
    if P.locator('[data-act=prog-aba][data-v=eu]').count():P.click('[data-act=prog-aba][data-v=eu]');P.wait_for_timeout(150)
    t=P.text_content('#app');ok('Caderno de erros' in t and 'falta de atenção' in t,'Progresso mostra o caderno de erros e o erro mais comum')
    P.click('[data-act=ref-err]');P.wait_for_timeout(200);ok(P.evaluate('location.hash')=='#questao','refazer as erradas')
    P.evaluate(f"__t.S().trSel={json.dumps(C)}");P.evaluate('location.hash="#conteudo"');P.wait_for_timeout(300);P.screenshot(path='t_caderno.png',full_page=True)
    print('ERROS',err,'FALHAS',len(f))
finally: srv.terminate()
