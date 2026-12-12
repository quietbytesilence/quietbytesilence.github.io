"use strict";
// Testa a interface original do checkout. Não envia dados reais.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const http=require("node:http");
const fs=require("node:fs/promises");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const prefix="/avulsos/sifilis-gestacional/";
const mime={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".webmanifest":"application/manifest+json"};
const server=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,"http://localhost");
  if(u.pathname==="/fora.html"){res.writeHead(200,{"Content-Type":"text/html"});res.end("<h1>Fora do escopo</h1>");return;}
  if(!u.pathname.startsWith(prefix)){res.writeHead(404);res.end();return;}
  const file=path.resolve(root,decodeURIComponent(u.pathname.slice(prefix.length)||"index.html"));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  const content=await fs.readFile(file);res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"});res.end(content);
 }catch(_){res.writeHead(404);res.end();}
});
const results=[];
async function test(id,desc,fn){
 try{await fn();results.push({id,desc,status:"pass"});}
 catch(e){results.push({id,desc,status:"fail",detail:String(e).slice(0,700)});}
 console.log(JSON.stringify(results.at(-1)));
}
(async()=>{
 let browser;
 try{
  await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});
  const base="http://127.0.0.1:"+server.address().port+prefix;
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  const context=await browser.newContext();
  const page=await context.newPage();page.setDefaultTimeout(10000);
  const errors=[];page.on("pageerror",e=>errors.push(String(e)));
  const go=async file=>{const r=await page.goto(base+file);assert(r?.ok());};
  const db=expr=>page.evaluate(expr);
  async function openResources(){await go("recursos.html");await page.waitForFunction(()=>!document.getElementById("enable").disabled||!document.querySelector("#agenda-form fieldset").disabled);}
  async function waitRecord(key,expected){await page.waitForFunction(({key,expected})=>CuidarDB.list().then(r=>r.some(x=>x.key===key&&x.value===expected)),{key,expected});}
  await test("E01","Sete páginas originais acessíveis e sem erro JavaScript",async()=>{
   for(const file of ["index.html","biblioteca.html","percursos.html","recursos.html","multimidia.html","folhetos.html","offline.html"]){await go(file);assert(await page.locator("main").count());}
   assert.equal(errors.length,0);
  });
  await test("E02","Consentimento inicial e formulários desabilitados",async()=>{
   await openResources();assert.equal(await db("CuidarDB.enabled()"),false);assert.equal(await page.locator("#nickname").isDisabled(),true);assert.equal(await db('CuidarDB.put("profile",{nickname:"Teste"})'),false);
  });
  await test("E03","Ativar armazenamento e salvar apelido fictício",async()=>{
   await openResources();if(await page.locator("#enable").isEnabled())await page.locator("#enable").click();
   await page.locator("#nickname").fill("Teste");await page.locator("#profile-form button[type=submit]").click();
   await page.waitForFunction(()=>CuidarDB.list().then(r=>r.some(x=>x.key==="profile"&&x.value.nickname==="Teste")));
   await page.reload();await page.waitForFunction(()=>document.getElementById("nickname").value==="Teste");
  });
  await test("E04","Agenda: criação, edição e exclusão via interface",async()=>{
   await openResources();await page.locator("#kind").selectOption("consulta");await page.locator("#date").fill("2027-01-02");await page.locator("#time").fill("09:00");await page.locator("#agenda-submit").click();
   await page.locator("#appointments li").filter({hasText:"02/01/2027"}).waitFor();
   const row=page.locator("#appointments li").filter({hasText:"02/01/2027"});
   await row.getByRole("button",{name:"Editar"}).click();await page.locator("#time").fill("10:00");await page.locator("#agenda-submit").click();await page.locator("#appointments li").filter({hasText:"10:00"}).waitFor();
   assert.equal(await db('CuidarDB.list().then(r=>r.filter(x=>x.key.startsWith("agenda:")).length)'),1);
   await page.locator("#appointments li").filter({hasText:"10:00"}).getByRole("button",{name:"Apagar"}).click();
   await page.waitForFunction(()=>CuidarDB.list().then(r=>!r.some(x=>x.key.startsWith("agenda:"))));
  });
  await test("E05","Questionários: 15 questões, feedback, progresso persistente",async()=>{
   await go("percursos.html");assert.equal(await page.locator(".quiz").count(),15);
   const step=page.locator("#gestantes-step-1");const form=step.locator("form");
   await page.waitForFunction(()=>!document.querySelector("#gestantes-step-1 fieldset").disabled);
   const correct=await form.getAttribute("data-correct");await form.locator('input[value="'+correct+'"]').check();await form.locator("button[type=submit]").click();
   assert.match(await form.locator(".feedback").innerText(),/Resposta correta/);
   await waitRecord("progress:gestantes-step-1",true);
   await page.reload();await page.waitForFunction(()=>document.querySelector("#gestantes progress").value===1);
   assert.match(await page.locator("#gestantes-step-1 .feedback").innerText(),/Resposta anterior/);
   await page.locator("#gestantes-step-1 .retry").click();await page.waitForFunction(()=>CuidarDB.list().then(r=>!r.some(x=>x.key==="progress:gestantes-step-1")));
  });
  await test("E06","Exclusão total e bloqueio de novas gravações",async()=>{
   await openResources();page.once("dialog",d=>d.accept());await page.locator("#clear").click();
   await page.waitForFunction(()=>CuidarDB.list().then(r=>r.length===0));
   assert.equal(await db("CuidarDB.enabled()"),false);assert.equal(await db('CuidarDB.put("profile",{nickname:"Teste"})'),false);
  });
  await test("E07","Controle de contraste e texto maior",async()=>{
   await go("index.html");await page.locator("#app-controls summary").click();await page.locator("#font-toggle").click();await page.locator("#contrast-toggle").click();
   assert(await page.locator("html").evaluate(el=>el.classList.contains("large-text")&&el.classList.contains("high-contrast")));
   await page.locator("#font-toggle").click();await page.locator("#contrast-toggle").click();
  });
  await test("E08","Responsividade: largura sem overflow em 360, 768 e 1280 px",async()=>{
   for(const width of [360,768,1280]){await page.setViewportSize({width,height:900});for(const file of ["index.html","biblioteca.html","percursos.html","recursos.html","multimidia.html","folhetos.html"]){await go(file);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),file+" "+width);}}
  });
  await test("E09","Imagens SVG carregadas, folhetos e ausência inicial de iframe",async()=>{
   await go("multimidia.html");assert.equal(await page.locator("iframe").count(),0);
   for(const img of await page.locator("img").all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());assert(await img.evaluate(el=>el.naturalWidth>0));}
   await go("folhetos.html");assert.equal(await page.locator(".print-sheet").count(),3);
  });
  await test("E10","Service worker ativo e 24 recursos em cache",async()=>{
   await go("index.html");await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
   assert.equal(await db("navigator.serviceWorker.ready.then(r=>r.scope)"),base);
   const count=await db('caches.keys().then(async keys=>{const k=keys.find(x=>x.startsWith("cuidar-gestacao-avulsos-shell-"));return k?(await (await caches.open(k)).keys()).length:0;})');assert.equal(count,24);
  });
  await test("E11","Páginas originais acessíveis offline e fallback",async()=>{
   await context.setOffline(true);
   try{for(const file of ["index.html","biblioteca.html","percursos.html","recursos.html","multimidia.html","folhetos.html"])await go(file);
   await go("desconhecido");assert(page.url().endsWith("offline.html"));
   assert.equal(await db('fetch("/fora.html").then(()=>true,()=>false)'),false);
   }finally{await context.setOffline(false);}
  });
  await test("E12","Navegação por teclado e destino de salto",async()=>{
   await go("index.html");await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.getAttribute("href")),"#conteudo");
   await page.keyboard.press("Enter");assert.equal(await page.evaluate(()=>document.activeElement.id),"conteudo");
  });
  const report={method:"Playwright / Chromium; interface original em servidor HTTP local",browser:browser.version(),results,pass:results.filter(x=>x.status==="pass").length,fail:results.filter(x=>x.status==="fail").length};
  await fs.writeFile(path.join(__dirname,"resultado-navegador.json"),JSON.stringify(report,null,2)+"\n");if(report.fail)process.exitCode=1;
 }catch(e){console.error("Execução interrompida:",e);process.exitCode=1;}
 finally{if(browser)await browser.close();server.close();}
})();