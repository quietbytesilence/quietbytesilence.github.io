// Executar com Playwright e Chromium disponíveis.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../assets/index.html')).href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-dev-shm-usage','--disable-gpu']});
 try{
 const p=await b.newPage({viewport:{width:360,height:718},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(5000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
   let time=0;
   const base=new Date(2026,9,3,10).getTime();
   Date.now=()=>base+time;
   window.skip=ms=>{time+=ms;window.refreshClock()};
   window.Igapo={
    load:()=>localStorage.getItem('native'),
    save:s=>{localStorage.setItem('native',s);return true},
    elapsed:()=>time,bootId:()=>3,keepScreen:()=>{},
    exportFile:(k,s)=>window[k]=s,
    importFile:()=>setTimeout(()=>window.receiveBackup(window.json),100)
   }
 });
 await p.goto(url);
 const click=k=>p.click('[data-a="'+k+'"]'),skip=n=>p.evaluate(n=>window.skip(n),n);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('native')));
 await click('tree');await click('pick:3');await click('subject');await p.fill('#new','Álgebra <vetores>');await click('add');
 await click('mode');await click('pick:1');await click('start');await skip(60000);await click('pause');
 await skip(600000);await click('resume');await skip(1140000);await click('plant');
 await p.fill('#topic','Matrizes');await p.fill('#questions','18');await p.fill('#right','19');await p.check('#review');
 await p.click('button[data-a^="save:"]');assert.equal(await p.isVisible('#sheet'),true);await p.fill('#right','16');
 await p.fill('#note','Dois <dois> & "2"');await p.click('button[data-a^="visit:"]');
 let r=(await read()).sessions[0];assert.deepEqual(r.segments.map(s=>s[1]),[60000,1140000]);
 assert.equal(r.right,16);assert.equal(r.review,true);assert.equal(r.tree,3);
 await click('slot:5');await click('tab:0');await click('start');await skip(30);await click('plant');await click('close');
 assert.equal((await read()).sessions[0].slot,5);
 await click('settings');await click('csv');assert.ok((await p.evaluate(()=>window.csv)).includes('Matrizes'));
 await click('json');await click('close');
 await click('tab:3');await click('day:0');assert.ok((await p.textContent('#sheet')).includes('18 questões'));await click('close');await p.fill('#query','Matrizes');await click('detail:'+r.id);await click('delete:'+r.id);await click('erase:'+r.id);
 assert.equal((await read()).sessions.length,1);
 await click('settings');await click('import');await click('replace');assert.equal((await read()).sessions.length,2);
 await skip(86400000);await click('tab:2');await click('recall:'+r.id);await click('reveal');
 assert.equal(await p.textContent('#answer'),r.note);await click('review:'+r.id);await skip(3600000*3);await click('plant');await click('close');
 assert.equal((await read()).sessions[2].step,1);
 await p.reload();await click('tab:1');assert.equal((await read()).sessions.length,3);
 for(const [width,height] of [[320,580],[412,858],[720,375],[900,1280]]){
   await p.setViewportSize({width,height});
   for(let i=0;i<4;i++){
    await click('tab:'+i);
    assert.ok(await p.evaluate(()=>document.getElementById('view').scrollWidth<=document.getElementById('view').clientWidth+1),'overflow '+[width,height,i])
   }
 }
 assert.deepEqual(errors,[]);console.log('Fluxo completo verificado em quatro tamanhos de tela.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
