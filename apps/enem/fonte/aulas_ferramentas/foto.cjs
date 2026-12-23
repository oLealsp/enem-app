// Fotos de cada parte das aulas em 360 px. Uso: FOTOS=/pasta node fonte/aulas_ferramentas/foto.cjs "Conteúdo A" "Conteúdo B"  (avisa ERRO e LARGURA)
const {chromium}=require('playwright');const path=require('path'),R=path.join(__dirname,'../../../../')+'/';const {servidor}=require(R+'shared/testes/apoio-navegador.js');const O=process.env.FOTOS+'/';
const J=require(R+'apps/enem/fonte/dados/aulas.json');const C=process.argv.slice(2).length?Object.keys(J).filter(c=>process.argv.slice(2).some(x=>c.includes(x))):Object.keys(J);
(async()=>{const {srv,base}=await servidor(),b=await chromium.launch();
await Promise.all(C.flatMap((c,ci)=>J[c].partes.map(async(_,i)=>{const x=await b.newContext({viewport:{width:360,height:760},serviceWorkers:'block'});await x.addInitScript(()=>{try{localStorage.quem='adm'}catch(e){}});await x.route(/youtube|ytimg/,r=>r.abort());
const p=await x.newPage();p.on('pageerror',e=>console.log(c,i,'ERRO',e.message));await p.goto(base+'apps/enem/index.html#conteudo');await p.waitForFunction(()=>window.__t);
await p.evaluate(([c,i])=>{const S=__t.S();S.trSel=c;location.hash='#conteudo';window.dispatchEvent(new Event('hashchange'));},[c,i]);await p.waitForTimeout(300);
await p.evaluate(()=>{const b=document.querySelector('[data-act="aula"]');b.click()});await p.waitForTimeout(300);
if(i){await p.click(`[data-act="au-ir"][data-v="${i}"]`);await p.waitForTimeout(300)}for(let k=0;k<6;k++){const q=await p.$('[data-act="au-abre"][aria-expanded="false"]');if(!q)break;await q.click();await p.waitForTimeout(80)}
await p.evaluate(()=>document.querySelectorAll('#app details').forEach(d=>d.open=true));await p.waitForTimeout(200);
const m=await p.evaluate(()=>({alt:document.documentElement.scrollHeight,larg:document.documentElement.scrollWidth}));if(m.larg>360)console.log(c,i,'LARGURA',m.larg);
await p.screenshot({path:O+'au_'+c.slice(0,60).replace(/\W/g,'')+'_'+i+'.png',fullPage:true});console.log(c.slice(0,20),i,m.alt);await x.close()})));
await b.close();srv.close()})().catch(e=>{console.log(e.message.slice(0,500));process.exit(1)})
