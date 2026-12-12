// Testes de lógica com APIs simuladas; executar: node tests/logica.mjs
import {readFileSync} from "node:fs";
const run = async function run(dbSource,swSource){
 const results=[];
 async function check(id,desc,fn){try{if(!await fn())throw Error("assertion false");results.push({id,desc,status:"pass"});}catch(e){results.push({id,desc,status:"fail",detail:String(e)});}}
 const later=fn=>Promise.resolve().then(fn);
 function mockIDB(){
  let data=new Map(),created=false;
  const database={objectStoreNames:{contains:()=>created},createObjectStore(){created=true;},close(){},transaction(name,mode){
   const working=new Map(data);let pending=0,aborted=false,scheduled=false;
   const tx={error:null,abort(){aborted=true;later(()=>tx.onabort?.());},objectStore(){return store;}};
   function done(){if(!pending&&!scheduled&&!aborted){scheduled=true;later(()=>{scheduled=false;if(!pending&&!aborted){if(mode==="readwrite")data=working;tx.oncomplete?.();}});}}
   function request(fn){pending++;const r={};later(()=>{if(aborted)return;try{r.result=fn();r.onsuccess?.();}catch(e){tx.error=e;tx.abort();}finally{pending--;done();}});return r;}
   const store={get:k=>request(()=>working.get(k)),getAll:()=>request(()=>[...working.values()]),put:v=>request(()=>working.set(v.key,v)),delete:k=>request(()=>working.delete(k)),clear:()=>request(()=>working.clear())};
   done();return tx;
  }};
  return {open(){const req={result:database};later(()=>{if(!created)req.onupgradeneeded?.();req.onsuccess?.();});return req;}};
 }
 const idb=mockIDB(),win={};new Function("globalThis","indexedDB","window",dbSource)({indexedDB:idb},idb,win);const api=win.CuidarDB;
 await check("DB01","Estado inicial sem consentimento",async()=>!(await api.enabled())&&(await api.list()).length===0);
 await check("DB02","Bloqueio de escrita antes da ativação",async()=>!(await api.put("profile",{nickname:"Teste"}))&&(await api.list()).length===0);
 await check("DB03","Ativação explícita",async()=>await api.enable()&&await api.enabled());
 await check("DB04","Gravação e recuperação de perfil",async()=>await api.put("profile",{nickname:"Teste"})&&(await api.list()).some(r=>r.key==="profile"&&r.value.nickname==="Teste"));
 await check("DB05","Chave fora da lista rejeitada",async()=>{try{await api.put("external",{});return false;}catch(_){return true;}});
 await check("DB06","Criação de compromisso",async()=>await api.put("agenda:1234567890",{kind:"consulta",date:"2027-01-01",time:"09:00"}));
 await check("DB07","Atualização mantém uma única chave",async()=>await api.put("agenda:1234567890",{kind:"retorno",date:"2027-01-02",time:"10:00"})&&(await api.list()).filter(r=>r.key.startsWith("agenda:")).length===1&&(await api.list()).find(r=>r.key.startsWith("agenda:")).value.time==="10:00");
 await check("DB08","Registro de progresso booleano",async()=>await api.put("progress:gestantes-step-1",false)&&(await api.list()).some(r=>r.key==="progress:gestantes-step-1"&&r.value===false));
 await check("DB09","Exclusão individual preserva outros registros",async()=>await api.remove("agenda:1234567890")&&(await api.list()).some(r=>r.key==="profile")&&!(await api.list()).some(r=>r.key.startsWith("agenda:")));
 await check("DB10","Exclusão total desativa armazenamento",async()=>await api.clear()&&!(await api.enabled())&&(await api.list()).length===0);
 await check("DB11","Após exclusão, gravação continua bloqueada",async()=>!(await api.put("profile",{nickname:"Teste"})));
 const unavailable={};new Function("globalThis","indexedDB","window",dbSource)({},undefined,unavailable);
 await check("DB12","API sem IndexedDB rejeita operação",async()=>{try{await unavailable.CuidarDB.list();return false;}catch(_){return true;}});
 const base="https://example.test/avulsos/sifilis-gestacional/";
 class U{constructor(input,relative){let s=String(input);if(!s.startsWith("https://"))s=s.startsWith("/")?String(relative).match(/^https:\/\/[^/]+/)[0]+s:String(relative).replace(/[^/]*$/,"")+s;const m=s.match(/^(https:\/\/[^/]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/);if(!m)throw Error("URL");this.href=s;this.origin=m[1];this.pathname=m[2]||"/";this.search=m[3]||"";}toString(){return this.href;}}
 class Req{constructor(url,opts={}){this.url=String(url);this.method=opts.method||"GET";this.mode=opts.mode||"cors";this.headers={has:k=>opts.range&&k==="range"};this.cache=opts.cache;this.redirect=opts.redirect;}}
 class Resp{constructor(body,opts={}){this.body=body;this.status=opts.status||200;}static redirect(url,status){return {redirect:String(url),status};}}
 function worker(source){
  const handlers={},stores=new Map(),state={claimed:0,skipped:0,network:0,offline:false,failInstall:false};
  function getStore(key){if(!stores.has(key))stores.set(key,new Map());return stores.get(key);}
  const caches={keys:async()=>[...stores.keys()],delete:async key=>stores.delete(key),open:async key=>({addAll:async reqs=>{if(state.failInstall)throw Error("install failure");for(const r of reqs)getStore(key).set(r.url,{body:r.url,cache:true});},match:async url=>getStore(key).get(String(url))})};
  const self={registration:{scope:base},clients:{claim:async()=>{state.claimed++;}},skipWaiting:async()=>{state.skipped++;},addEventListener:(name,fn)=>handlers[name]=fn};
  const fetch=async r=>{state.network++;if(state.offline)throw Error("offline");return {network:true,url:r.url};};
  new Function("self","URL","Request","Response","caches","fetch",source)(self,U,Req,Resp,caches,fetch);
  function event(name,extra={}){let promise,intercepted=false;handlers[name]({...extra,waitUntil:p=>{promise=p;},respondWith:p=>{intercepted=true;promise=p;}});return {promise,intercepted};}
  return {state,stores,event,getStore};
 }
 const w=worker(swSource),cacheName="cuidar-gestacao-avulsos-shell-0.6.0-r2";
 w.getStore("outro-projeto");w.getStore("cuidar-gestacao-avulsos-shell-old");
 await check("SW01","Instalação prepara 24 recursos",async()=>{await w.event("install").promise;return w.stores.get(cacheName)?.size===24;});
 await check("SW02","Ativação exclui só cache antigo do projeto",async()=>{await w.event("activate").promise;return !w.stores.has("cuidar-gestacao-avulsos-shell-old")&&w.stores.has("outro-projeto")&&w.state.claimed===1;});
 await check("SW03","Navegação inicial responde do cache",async()=>{const r=await w.event("fetch",{request:new Req(base,{mode:"navigate"})}).promise;return r.cache&&r.body===base+"index.html";});
 w.state.offline=true;
 await check("SW04","Biblioteca em modo de rede simuladamente indisponível",async()=>{const r=await w.event("fetch",{request:new Req(base+"biblioteca.html",{mode:"navigate"})}).promise;return r.cache===true;});
 await check("SW05","Recurso estático responde do cache",async()=>{const r=await w.event("fetch",{request:new Req(base+"db.js")}).promise;return r.cache===true;});
 await check("SW06","Caminho desconhecido redireciona ao fallback",async()=>{const r=await w.event("fetch",{request:new Req(base+"desconhecido",{mode:"navigate"})}).promise;return r.redirect===base+"offline.html"&&r.status===302;});
 await check("SW07","Outra origem não interceptada",()=>!w.event("fetch",{request:new Req("https://other.test/video")}).intercepted);
 await check("SW08","Outra pasta da mesma origem não interceptada",()=>!w.event("fetch",{request:new Req("https://example.test/outro/index.html")}).intercepted);
 await check("SW09","POST não interceptado",()=>!w.event("fetch",{request:new Req(base+"index.html",{method:"POST"})}).intercepted);
 await check("SW10","Requisição Range não interceptada",()=>!w.event("fetch",{request:new Req(base+"index.html",{range:true})}).intercepted);
 await check("SW11","Asset com query não interceptado",()=>!w.event("fetch",{request:new Req(base+"db.js?v=1")}).intercepted);
 await check("SW12","Mensagem de atualização de fora do escopo ignorada",async()=>{await w.event("message",{data:{type:"ACTIVATE_UPDATE"},source:{url:"https://example.test/outro/"}}).promise;return w.state.skipped===0;});
 await check("SW13","Mensagem de atualização interna aceita",async()=>{await w.event("message",{data:{type:"ACTIVATE_UPDATE"},source:{url:base+"index.html"}}).promise;return w.state.skipped===1;});
 await check("SW14","Falha na instalação descarta cache parcial",async()=>{const bad=worker(swSource);bad.state.failInstall=true;try{await bad.event("install").promise;return false;}catch(_){return !bad.stores.has(cacheName);}});
 return results;
};
const read=n=>readFileSync(new URL("../"+n,import.meta.url),"utf8");
const results=await run(read("db.js"),read("sw.js"));
console.log(JSON.stringify({results,passed:results.filter(x=>x.status==="pass").length,failed:results.filter(x=>x.status==="fail").length},null,2));
if(results.some(x=>x.status==="fail"))process.exitCode=1;
