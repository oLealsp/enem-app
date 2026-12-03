# Envio automático do progresso da Fátima (GitHub simulado). Rodar de apps/enem/: python3 fonte/teste_fatima_sync.py
# Precisa de servidor http (os scripts ../../shared/ ficam fora de apps/enem): sobe um na raiz do repositório.
import os, json, base64, subprocess, time
from playwright.sync_api import sync_playwright
RAIZ=os.path.abspath(os.path.join(os.getcwd(),'..','..'))
srv=subprocess.Popen(['python3','-m','http.server','8767'],cwd=RAIZ,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL='http://localhost:8767/apps/enem/index.html';f=[];err=[]
TK='github_pat_'+'f'*40
GH={'txt':None,'sha':0,'puts':0}
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
def github(route):
    r=route.request;u=r.url
    if u.endswith('/contents/atlas/fatima.json'):
        if r.method=='GET':
            if GH['txt'] is None: return route.fulfill(status=404,body='{}')
            return route.fulfill(status=200,content_type='application/json',body=json.dumps({'sha':'s%d'%GH['sha'],'content':base64.b64encode(GH['txt'].encode()).decode()}))
        if r.method=='PUT':
            b=json.loads(r.post_data)
            if (b.get('sha') or None)!=('s%d'%GH['sha'] if GH['txt'] is not None else None): return route.fulfill(status=409,body='{}')
            GH['txt']=base64.b64decode(b['content']).decode();GH['sha']+=1;GH['puts']+=1
            return route.fulfill(status=201,content_type='application/json',body=json.dumps({'content':{'sha':'s%d'%GH['sha']}}))
    if '/repos/' in u and '/contents/' not in u: return route.fulfill(status=200,body='{}')
    return route.fulfill(status=404,body='{}')
F={'v':2,'criado':'2026-11-20','itens':{'ler:ca':{'b':2,'ok':3,'er':1,'ult':'2026-12-02'}},'lic':{'ler:l1':{'n':1,'ult':'2026-12-02','ok':8,'tot':9}},
   'sess':[{'d':'2026-12-02','ini':100,'min':8,'mat':'ler','lic':'l1','ok':8,'tot':9,'h':0,'completa':True}],'voz':False,'letra':21,'ultEnvio':None}
PUT_F="v=>new Promise(r=>{const q=indexedDB.open('enem-questoes',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>{const t=q.result.transaction('kv','readwrite');t.objectStore('kv').put(v,'fatima');t.oncomplete=()=>r(1)}})"
GET_F="new Promise(r=>{const q=indexedDB.open('enem-questoes',1);q.onsuccess=()=>{const g=q.result.transaction('kv').objectStore('kv').get('fatima');g.onsuccess=()=>r(g.result||null)}})"
def contexto(b,quem,tk=None):
    c=b.new_context(viewport={'width':390,'height':844},service_workers='block')
    js="try{localStorage.setItem('quem','%s')}catch(e){}"%quem
    if tk: js+="try{localStorage.setItem('sync-token','%s')}catch(e){}"%tk
    c.add_init_script(js);c.route('https://api.github.com/**',github);c.route('**/fonts.g*/**',lambda r:r.abort())
    p=c.new_page();p.on('pageerror',lambda e:err.append(str(e)));return p
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    # 1. celular dela: progresso guardado, Everton cola a chave nos Ajustes de leitura
    fat=contexto(b,'fatima');fat.goto(URL);fat.wait_for_timeout(500);fat.evaluate(PUT_F,F);fat.reload();fat.wait_for_timeout(600)
    ok(GH['puts']==0 and not fat.is_visible('#fs-st'),'sem chave: nada é enviado e ela não vê aviso de envio')
    fat.click('#fat [data-f=ajustes]');fat.wait_for_timeout(200)
    fat.fill('#fs-tk','senha');fat.click('#fat [data-f=fs-ligar]');fat.wait_for_timeout(200)
    ok('não parece a chave' in fat.text_content('#fs-msg'),'recusa o que não é chave')
    fat.fill('#fs-tk',TK);fat.click('#fat [data-f=fs-ligar]');fat.wait_for_timeout(1200)
    rem=json.loads(GH['txt']) if GH['txt'] else {}
    ok(rem.get('tipo')=='fatima' and len(rem['estado']['sess'])==1 and rem['resumo']['l']['ler:l1'][0]==1,'liga e envia o progresso completo para atlas/fatima.json')
    ok(TK not in (GH['txt'] or ''),'a chave não vai para o arquivo')
    fat.click('#fat [data-f=casa]');fat.wait_for_timeout(300)
    ok('enviado ao Everton' in (fat.text_content('#fs-st') or ''),'ela vê "Progresso enviado ao Everton às …"')
    # 2. celular do Everton: a aba Fátima recebe sozinha
    ev=contexto(b,'adm',TK);ev.goto(URL+'#desempenho');ev.wait_for_timeout(600)
    ev.click('[data-act=prog-aba][data-v=fatima]');ev.wait_for_timeout(1200)
    t=ev.text_content('#app')
    ok('Recebido automaticamente' in t and 'lições concluídas' in t,'a aba Fátima do Everton recebe o progresso sozinha')
    ok(json.loads(ev.evaluate("localStorage.getItem('fatima-rel')"))['l']['ler:l1'][0]==1,'relatório guardado no aparelho dele')
    # 3. celular novo dela (vazio), com a chave: recupera tudo e não apaga nada do repositório
    novo=contexto(b,'fatima');novo.add_init_script("try{localStorage.setItem('atlas:sync-token','%s')}catch(e){}"%TK)
    novo.goto(URL);novo.wait_for_timeout(1500)
    st=novo.evaluate(GET_F)
    ok(st and len(st['sess'])==1 and st['lic']['ler:l1']['n']==1,'celular novo recupera o progresso dela do repositório')
    ok(len(json.loads(GH['txt'])['estado']['sess'])==1,'o repositório continua com tudo')
    b.close()
finally: srv.terminate()
print('ERROS',err,'FALHAS',len(f))
