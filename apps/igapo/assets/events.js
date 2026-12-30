'use strict';
function integer(id){
 let raw=$(id).value.trim()||'0';if(!/^\d{1,5}$/.test(raw))throw Error('Use números inteiros de 0 a 99.999.');
 return Number(raw)
}
function settings(){
 sheet('settings','Ajustes',`<div class="box">
 ${jump('json','Salvar backup','JSON com todo o bosque e a sessão atual','save')}
 ${jump('csv','Exportar planilha','CSV das sessões concluídas','graph')}
 ${jump('import','Restaurar backup','Escolher um arquivo JSON do Igapó','open')}</div>
 <label>Meta diária de questões · 0 desativa<input inputmode="numeric" id="goal" value="${db.goal}" maxlength="5"></label>
 ${toggle('hidden','Ocultar cronômetro','A árvore continua crescendo durante o foco.',db.hidden)}
 ${toggle('awake','Manter a tela ligada','Só durante o estudo na tela de foco.',db.awake)}
 ${toggle('still','Reduzir movimento','Desliga o movimento dos vaga-lumes.',db.still)}
 <p>Igapó 1.0.0 · Os dados ficam neste aparelho. Salve um backup antes de desinstalar ou trocar de celular.</p>
 ${btn('close','Concluir','primary')}`)
}
function choose(key){
 const items=key==='mode'?S.modes:key==='tree'?S.species:db.subjects;
 const a=active();
 const list=items.map((s,i)=>{
   let on=key==='subject'?a.subject===s:a[key]===i;
   return btn('pick:'+i,(key==='tree'?mark(i):'')+'<div class="grow"><b>'+esc(s)+'</b></div>'+(on?icon('check'):''),on?'row active':'row')
 }).join('');
 sheet(key,{subject:'Matéria',mode:'Atividade',tree:'Espécie'}[key],list+(key==='subject'?'<label>Nova matéria<input id="new" maxlength="60" placeholder="Ex. Raciocínio lógico"></label>'+btn('add',icon('plus')+'Adicionar matéria','secondary'):''))
}
function edit(r,fresh=false){
 let t=S.total(r,now()),past=!!r.end;
 const field=(id,s,n)=>`<label>${s}<input inputmode="numeric" id="${id}" maxlength="5" value="${n||''}" placeholder="0"></label>`;
 let size=`<div class="card"><div class="split"><b>${mark(r.tree)}${S.species[r.tree]}</b><span class="metric">${S.meters(t)}</span></div><small class="block">${esc(r.subject)} · ${S.modes[r.mode]} · ${S.clock(t)}</small></div>`;
 const opts=(arr,value)=>arr.map((s,i)=>`<option value="${i}" ${i===value?'selected':''}>${esc(s)}</option>`).join('');
 sheet('edit',fresh?'Árvore plantada!':past?'Editar sessão':'Anotar progresso',size+
 (past&&!fresh?`<div class="pair"><label>Matéria<select id="sub">${opts(db.subjects,db.subjects.indexOf(r.subject))}</select></label><label>Atividade<select id="act">${opts(S.modes,r.mode)}</select></label></div>`:'')+
 `<label>Assunto<input maxlength="150" id="topic" value="${esc(r.topic)}" placeholder="Ex. Probabilidade condicional"></label>
 <div class="pair">${field('questions','Questões feitas',r.questions)}${field('right','Acertos',r.right)}</div>
 <label>O que quero lembrar?<textarea id="note" maxlength="4000" rows="3" placeholder="Uma ideia ou o motivo de um erro…">${esc(r.note)}</textarea></label>
 ${r.source?'<p>Esta sessão está vinculada a uma revisão.</p>':toggle('review','Revisões espaçadas',r.review&&S.due(r)?'Próxima em '+S.dateText(S.due(r)):r.review?'Ciclo concluído.':'Nos dias 1, 3, 5, 9, 12 e seguintes.',r.review)}
 ${btn('save:'+(past?r.id:''),'Salvar detalhes','primary')}
 ${fresh?btn('visit:'+r.id,icon('grove')+'Salvar e ver no bosque','secondary'):''}`)
}
function saveDetails(r){
 let q=integer('questions'),right=integer('right');
 if(right>q)throw Error('Os acertos não podem passar do total de questões.');
 if($('sub')){r.subject=db.subjects[+$('sub').value];r.mode=+$('act').value}
 r.questions=q;r.right=right;r.topic=$('topic').value.trim();r.note=$('note').value.trim();
 if($('review')){r.review=$('review').checked;if(!r.review)r.step=0}
}
function detail(r){
 const n=S.total(r),due=S.due(r);
 sheet('detail','Sessão de estudo',`<h3>${esc(r.topic||r.subject)}</h3><p>${esc(r.subject)} · ${S.modes[r.mode]}<br>${niceDate(r.end)}</p>
 <div class="card"><div class="big">${S.clock(n)}</div>${mark(r.tree)}${S.species[r.tree]} · ${S.meters(n)} · Ilha ${Math.floor(r.slot/9)+1}
 <p>${r.questions?r.right+' acertos em '+r.questions+' questões':'Sem questões registradas'}${due?'<br>Revisão em '+S.dateText(due):''}</p></div>
 <div class="note">${esc(r.note)}</div>
 ${btn('edit:'+r.id,icon('note')+'Editar detalhes','secondary')}
 <div class="split">${btn('trim:'+r.id,'Corrigir tempo','plain')+btn('delete:'+r.id,'Excluir','plain red')}</div>`)
}
function recall(r){
 const due=S.due(r),ready=due<=S.day(Date.now());
 sheet('recall','Revisão '+(r.step+1)+' de '+S.intervals.length,`<h3>${esc(r.topic||r.subject)}</h3><p>${esc(r.subject)} · ${S.dateText(due)}</p><div class="card">Como você explicaria este assunto sem consultar o material?</div>
 <div class="note" id="answer" hidden>${esc(r.note||'Esta sessão ficou sem anotações.')}</div>
 ${btn('reveal','Mostrar anotação','secondary','id="reveal"')}
 ${ready?btn('review:'+r.id,icon('play')+'Estudar com cronômetro','primary')+btn('done:'+r.id,icon('check')+'Já revisei','secondary'):'<p>A revisão ficará disponível na data indicada.</p>'}
 ${btn('detail:'+r.id,'Ver estudo original','plain')}`)
}
function download(kind){
 const content=kind==='csv'?S.csv(db,now()):S.backup(db,now());
 if(native){native.exportFile(kind,content);return}
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([content],{type:kind==='csv'?'text/csv':'application/json'}));link.download='Igapo-'+S.day(Date.now())+'.'+kind;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000);
}
function receiveBackup(raw){
 try{
    let data=S.restore(raw);if(new Blob([JSON.stringify(data)]).size>8*1024*1024-4096)throw Error();
    closeSheet();candidate=data;
    sheet('import','Restaurar backup?',`<p>O arquivo contém ${data.sessions.length} sessões e ${data.subjects.length} matérias.${data.running?' Uma sessão voltará pausada.':''}</p><p>Isso substitui os dados atuais, inclusive qualquer sessão em andamento. Salve um backup antes de continuar.</p>${btn('replace','Substituir dados','danger')+btn('close','Cancelar','secondary')}`)
 }catch(e){notify('Não foi possível ler este backup do Igapó.')}
}
function search(all=false){
 const term=$('query').value.toLocaleLowerCase().trim();
 let rows=db.sessions.filter(r=>(r.subject+' '+r.topic+' '+r.note).toLocaleLowerCase().includes(term));
 $('results').innerHTML=history(rows,all?rows.length:50);
 if($('more'))$('more').hidden=all||rows.length<=50;
}
function action(value){
 const [a,k]=value.split(':'),c=now(),r=k?find(k):db.running;
 const commit=(top=false)=>{persist();closeSheet();render(top)};
 switch(a){
 case 'tab':tab=+k;if(tab===1)island=Math.floor((db.slot!=null?db.slot:db.sessions.length?db.sessions[0].slot:0)/9);render(true);break;
 case 'close':closeSheet();render();break;
 case 'settings':settings();break;
 case 'subject':case 'tree':case 'mode':choose(a);break;
 case 'pick':db[modal]=modal==='subject'?db.subjects[+k]:+k;active()[modal]=db[modal];commit();break;
 case 'add':{
   let value=$('new').value.trim();if(!value||value.length>60)throw Error('Digite o nome da matéria em até 60 caracteres.');
   if(!db.subjects.includes(value))db.subjects.push(value);db.subject=active().subject=value;commit();break}
 case 'start':S.start(db,c);commit();break;
 case 'pause':S.pause(r,c);commit();break;
 case 'resume':S.resume(r,c);commit();break;
 case 'plant':{let planted=S.plant(db,c);commit();edit(planted,true);break}
 case 'edit':edit(r);break;
 case 'detail':detail(r);break;
 case 'visit':case 'save':saveDetails(r);if(a==='visit'){tab=1;island=Math.floor(r.slot/9)}commit(a==='visit');notify('Detalhes salvos.');break;
 case 'discard':case 'delete':sheet('confirm',a==='discard'?'Descartar estudo?':'Excluir árvore?',`<p>O tempo e as anotações desta sessão serão perdidos. Esta ação não pode ser desfeita.</p>${btn(a==='discard'?'cancel':'erase:'+k,'Confirmar exclusão','danger')+btn('close','Voltar','secondary')}`);break;
 case 'cancel':db.running=null;commit();break;
 case 'erase':db.sessions=db.sessions.filter(s=>s.id!==k);if(db.running&&db.running.source===k)db.running.source='';island=Math.min(island,Math.floor(Math.max(0,S.nextSlot(db),...db.sessions.map(s=>s.slot))/9));commit();break;
 case 'trim':sheet('trim','Corrigir tempo',`<p>Se esqueceu o cronômetro ligado, encurte o final da sessão. A altura será recalculada.</p><label>Tempo líquido em horas, minutos e segundos<input id="length" value="${S.clock(S.total(r))}"></label>${btn('shorten:'+k,'Aplicar redução','primary')}`);break;
 case 'shorten':{
   let val=$('length').value.trim();if(!/^\d+:[0-5]\d:[0-5]\d$/.test(val))throw Error('Use o formato 00:20:00.');
   let [h,m,s]=val.split(':').map(Number);S.trim(r,(h*3600+m*60+s)*1000);commit();detail(r);break}
 case 'prev':island--;render(true);break;
 case 'next':island++;render(true);break;
 case 'slot':db.slot=island*9+(+k);commit();notify('Posição escolhida para a próxima árvore.');break;
 case 'day':{
   let from=dateAt(+k),to=dateAt(+k+1),v=S.stats(db,from,to,c),rows=db.sessions.filter(x=>x.end>=from&&x.end<to);
   let parts=[...v.by.entries()].sort((a,b)=>b[1]-a[1]).map(([name,ms])=>'<div class="row split"><div class="grow">'+esc(name)+'</div><b>'+S.duration(ms)+'</b></div>').join('');
   sheet('day',S.dateText(S.day(from)),'<div class="big">'+S.duration(v.ms)+'</div><p>'+v.questions+' questões · '+v.right+' acertos</p>'+parts+'<h3>Sessões concluídas</h3>'+history(rows,rows.length));break}
 case 'period':period=+k;render();break;
 case 'more':search(true);break;
 case 'recall':recall(r);break;
 case 'reveal':$('answer').hidden=false;$('reveal').hidden=true;break;
 case 'review':S.start(db,c,{subject:r.subject,mode:2,topic:r.topic,source:r.id});tab=0;commit(true);break;
 case 'done':if(db.running&&db.running.source===k)throw Error('Conclua a revisão que está em andamento.');S.advance(r,c);commit();notify('Revisão registrada.');break;
 case 'json':case 'csv':db.goal=integer('goal');persist();download(a);break;
 case 'import':if(native)native.importFile();else{let f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{if(f.files.length)receiveBackup(await f.files[0].text())};f.click()}break;
 case 'replace':if(candidate){db=candidate;tab=0;commit(true);notify('Backup restaurado.')}break;
 }
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-a]');
 try{if(e.target===$('shade'))action('close');else if(b&&(!modal||b.closest('#sheet')))action(b.dataset.a)}catch(error){notify(error.message)}
});
document.addEventListener('change',e=>{
 let id=e.target.id;
 try{
   if(modal==='settings'){
    if(['hidden','still','awake'].includes(id))db[id]=e.target.checked;
    if(id==='goal')db.goal=integer(id);
    persist();render()
   }
 }catch(error){if(id==='goal')e.target.value=db.goal;notify(error.message)}
});
document.addEventListener('input',e=>{if(e.target.id==='query')search()});
function appBack(){
 try{if(modal)action('close');else if(tab)action('tab:0');else return false}catch(e){notify(e.message)}
 return true
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')appBack()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshClock()});
render(true);
if(!storageOK)notify('Erro de leitura. O armazenamento está protegido contra gravação.');
setInterval(()=>{if(!document.hidden&&tab===0)refreshClock()},1000);
