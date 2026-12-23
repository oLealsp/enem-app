import os,subprocess,time,json,base64,hashlib,re
SEED_JS='window.__SEED_TESTE='+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'teste_seed.json'),encoding='utf-8').read()+';'  # dados fictícios
from playwright.sync_api import sync_playwright
from teste_apoio import abre, toca  # telas em etapas
srv=subprocess.Popen(['python3','-m','http.server','8776'],cwd=os.getcwd(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
U='http://localhost:8776/index.html';f=[];err=[]
TOK='github_pat_'+'A'*40
REPO={};CONFLITO=[False]  # CONFLITO[0]=True: todo envio responde 409, como se outro aparelho gravasse sempre antes
def ok(c,m):
    print(('OK   ' if c else 'FALHA ')+m)
    if not c:f.append(m)
def gh(route):
    req=route.request;path=re.sub(r'^.*/contents/','',req.url.split('?')[0])
    if req.headers.get('authorization')!='Bearer '+TOK:return route.fulfill(status=401,body='{"message":"Bad credentials"}',headers={'Access-Control-Allow-Origin':'*'})
    h={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'}
    if req.method=='OPTIONS':return route.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,PUT'})
    if req.method=='GET':
        if path not in REPO:return route.fulfill(status=404,body='{}',headers=h)
        c,sha=REPO[path]
        if 'raw' in (req.headers.get('accept') or ''):return route.fulfill(status=200,body=base64.b64decode(c),headers=h)
        return route.fulfill(status=200,body=json.dumps({'sha':sha,'content':c,'encoding':'base64'}),headers=h)
    if req.method=='PUT':
        b=json.loads(req.post_data);cur=REPO.get(path)
        if CONFLITO[0] or (cur and b.get('sha')!=cur[1]):return route.fulfill(status=409,body='{}',headers=h)
        sha=hashlib.sha1((b['content']+str(time.time())).encode()).hexdigest();REPO[path]=(b['content'],sha)
        return route.fulfill(status=201 if not cur else 200,body=json.dumps({'content':{'sha':sha}}),headers=h)
def novo(b):
    c=b.new_context(viewport={'width':390,'height':800},service_workers='block');c.add_init_script(SEED_JS+"try{localStorage.getItem('quem')||localStorage.setItem('quem','adm')}catch(e){}")
    p=c.new_page();p.on('pageerror',lambda e:err.append(str(e)));p.route('**/fonts.g*/**',lambda r:r.abort());p.route('**/youtube*/**',lambda r:r.abort());p.route('https://api.github.com/**',gh);return c,p
def liga(P,tok=TOK):
    P.evaluate('location.hash="#dados"');P.wait_for_timeout(200);abre(P,'#sy-tk').fill('#sy-tk',tok);toca(P,'[data-act=sy-ligar]');P.wait_for_timeout(2500)
def sync(P):P.evaluate('location.hash="#dados"');P.wait_for_timeout(150);toca(P,'[data-act=sy-agora]');P.wait_for_timeout(2500)
def responde(P,n,alt):
    P.evaluate('location.hash="#inicio"');P.wait_for_timeout(150);toca(P,'[data-act=treino]');P.wait_for_timeout(200)
    for k in range(n):P.click(f'[data-act=pick][data-v={alt}]');P.click('[data-act=conf][data-v=confiante]');P.click('[data-act=next]');P.wait_for_timeout(60)
    P.click('[data-act=sair]');P.wait_for_timeout(150)
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch()
    ca,A=novo(b);A.goto(U+'#inicio');A.wait_for_timeout(900);toca(A,'[data-act=ofi-baixa][data-v="2023"]');A.wait_for_timeout(2500)
    responde(A,3,'A');A.evaluate("__t.S().mapa['Probabilidade']={area:'Matemática',disciplina:'Matemática',status:'Em estudo',etapas:{texto:true}};__t.flush()")
    liga(A,'github_pat_'+'B'*40);ok(not A.evaluate("localStorage.getItem('sync-token')") and 'acesso' in A.text_content('#sy-st'),'chave errada: avisa e não guarda')
    liga(A);ok('progresso.json' in REPO,'celular envia o progresso ao repositório')
    cb,B=novo(b);B.goto(U+'#hoje');B.wait_for_timeout(1000);ok(B.evaluate('__t.S().tent.length')==0,'notebook começa vazio')
    liga(B);B.wait_for_timeout(2500)
    ok(B.evaluate('__t.S().tent.length')==3,'notebook recebe as 3 respostas')
    ok(B.evaluate("(__t.S().mapa['Probabilidade']||{}).status")=='Em estudo','notebook recebe a trilha')
    ok(B.evaluate("__t.idx()")>150,'notebook baixa sozinho a prova que o celular tinha (%d questões)'%B.evaluate("__t.idx()"))
    # os dois estudam separados
    responde(A,1,'B');responde(B,2,'C');B.evaluate("__t.S().mapa['Probabilidade'].etapas.video=true;__t.S().estudo.push({ts:Date.now(),data:'2026-11-29',titulo:'Sessão no notebook',min:40});__t.flush()")
    sync(A);sync(B);sync(A)
    na,nb=A.evaluate('__t.S().tent.length'),B.evaluate('__t.S().tent.length')
    ok(na==6 and nb==6,f'os dois ficam com tudo, nada se perde (celular {na}, notebook {nb})')
    ok(A.evaluate("JSON.stringify(__t.S().mapa['Probabilidade'].etapas)")=='{"texto":true,"video":true}','etapas dos dois aparelhos se somam')
    ok(A.evaluate("__t.S().estudo.some(e=>e.titulo==='Sessão no notebook')"),'sessão de estudo do notebook aparece no celular')
    # automática: mudança gera sync sozinho (agendado) e ao esconder a página
    responde(B,1,'D');B.evaluate("document.dispatchEvent(new Event('visibilitychange'))") 
    B.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))");B.wait_for_timeout(2500)
    rem=json.loads(base64.b64decode(REPO['progresso.json'][0]).decode());ok(len(rem['tent'])==7,'ao sair do app ele envia sozinho (%d no repositório)'%len(rem['tent']))
    ok('sync-token' not in json.dumps(rem) and TOK not in json.dumps(rem),'a chave não vai para o arquivo')
    # foto do caderno viaja
    A.evaluate("__t.S().trSel='Probabilidade'");A.evaluate('location.hash="#conteudo"');A.wait_for_timeout(200)
    from PIL import Image;Image.new('RGB',(800,1000),'white').save('/tmp/pg2.jpg')
    A.set_input_files('#ft-in','/tmp/pg2.jpg');A.wait_for_timeout(1200);sync(A)
    ok(any(k.startswith('fotos/') for k in REPO),'foto do caderno enviada ao repositório')
    sync(B);B.evaluate("__t.S().trSel='Probabilidade'");B.evaluate('location.hash="#conteudo"');B.wait_for_timeout(1500)
    ok(B.evaluate("(document.querySelector('img[data-foto]')||{}).src||''").startswith('data:image/jpeg'),'foto aparece no notebook')
    # bug de 07/12/2026: três conflitos seguidos deixavam "Sincronizando…" parado na tela, sem aviso
    antes=REPO['progresso.json'];CONFLITO[0]=True;sync(A);CONFLITO[0]=False
    st=A.text_content('#sy-st');ok('Sincronizando' not in st and 'outro aparelho' in st,'conflito seguido: avisa em vez de ficar parado ('+st+')')
    ok(REPO['progresso.json']==antes,'conflito seguido: nada é gravado por cima')
    sync(A);ok('Última sincronização' in A.text_content('#sy-st'),'tocar de novo sincroniza')
    print('ERROS',err,'FALHAS',len(f))
finally: srv.terminate()
