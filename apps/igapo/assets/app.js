'use strict';
const $=id=>document.getElementById(id), S=Study, native=window.Igapo;
const paths={
 leaf:'M12 22v-7C12 7 16 4 22 3c0 8-4 11-10 11M12 18C5 18 2 14 2 8c7 0 10 4 10 10',
 time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 focus:'M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0M9 2h6M12 2v3M18 7l2-2M12 13l3-3',
 grove:'M8 3 2 12h3l-4 6h14l-4-6h3L8 3ZM8 18v4M15 6l2-3 5 9h-3l4 6h-6M18 18v4',
 repeat:'M20 10a8 8 0 0 0-14-4L3 9m0-6v6h6M4 14a8 8 0 0 0 14 4l3-3m0 6v-6h-6',
 graph:'M4 20v-6M12 20V4M20 20V9',
 settings:'M10 2h4l.5 2.3 2.1 1.2 2.3-.7L21 8.3l-1.8 1.8v3.8l1.8 1.8-2.1 3.5-2.3-.7-2.1 1.2L14 22h-4l-.5-2.3-2.1-1.2-2.3.7L3 15.7l1.8-1.8v-3.8L3 8.3l2.1-3.5 2.3.7 2.1-1.2ZM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0',
 down:'M6 9l6 6 6-6',next:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6',
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
 layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 play:'M6 4a1 1 0 0 1 1.6-.8l13 8a1 1 0 0 1 0 1.6l-13 8A1 1 0 0 1 6 20Z',
 pause:'M6 4h3v16H6zM15 4h3v16h-3z',x:'M6 6l12 12M18 6 6 18',check:'M4 12l5 5L20 6',plus:'M12 5v14M5 12h14',
 note:'M13 4H4v16h16v-9M9 15l4-1 9-9-3-3-9 9-1 4Z',
 save:'M12 2v13M7 10l5 5 5-5M3 15v6h18v-6',open:'M12 16V3M7 8l5-5 5 5M3 15v6h18v-6',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1'
};
function icon(k,color='currentColor'){return `<svg style="color:${color}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}" fill="${['play','pause'].includes(k)?'currentColor':'none'}"/></svg>`}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function btn(action,label,cls='',opts=''){return `<button class="${cls}" data-a="${action}" ${opts}>${label}</button>`}
function round(a,k,title){return btn(a,icon(k),'round',`aria-label="${title}"`)}
const jump=(a,b,h,k='')=>btn(a,(k?icon(k):'')+`<div class="grow"><b>${b}</b><small>${h}</small></div>`+icon('next'),'row');
const mark=k=>`<i class="swatch" style="background:${ForestArt.palettes[k][4]}"></i>`;
const checked=x=>x?' checked':'';
const toggle=(k,title,info,v)=>`<label class="row"><div class="grow">${title}<small>${info}</small></div><input type="checkbox" id="${k}"${checked(v)}></label>`;
const now=()=>({wall:Date.now(),boot:native?native.bootId():0,mono:native?native.elapsed():Date.now()});
const find=id=>db.sessions.find(r=>r.id===id);
const active=()=>db.running||db;
const dateAt=(n=0)=>{let d=new Date(Date.now());d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return +d};
const niceDate=t=>new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
let db,tab=0,period=7,island=0,modal='',candidate=null,lastDraw='',toastId,lastDate='',storageOK=true;
let persisted='';
try{persisted=native?native.load():localStorage.getItem('igapo');db=persisted?JSON.parse(persisted):S.initial()}
catch(e){storageOK=false;db=S.initial()}
function notify(t){clearTimeout(toastId);$('toast').textContent=t;toastId=setTimeout(()=>$('toast').textContent='',3400)}
function persist(){
 try{
  let json=JSON.stringify(db);
  if(!storageOK||new Blob([json]).size>8*1024*1024-4096)throw Error();
  if(native){if(!native.save(json))throw Error()}else localStorage.setItem('igapo',json);
  persisted=json;
 }catch(e){
  if(storageOK)db=persisted?JSON.parse(persisted):S.initial();
  throw Error('Não consegui salvar. Exporte o backup e confira o armazenamento.')
 }
}
function closeSheet(){
 if(modal==='settings'&&$('goal')){db.goal=integer('goal');persist()}
 modal='';candidate=null;$('shade').hidden=true;$('sheet').innerHTML='';$('root').removeAttribute('aria-hidden');
}
function sheet(name,title,html){
 modal=name;$('shade').hidden=false;$('sheet').innerHTML=`<header><h2 id="title">${title}</h2>${round('close','x','Fechar')}</header>`+html;
 $('sheet').scrollTop=0;$('root').setAttribute('aria-hidden','true')
}
const topbar=title=>`<header>${title?'<h1>'+title+'</h1>':'<div class="brand">'+icon('leaf')+'Igapó</div>'}${round('settings','settings','Ajustes')}</header>`;
function stage(){
 let lights=[[22,58],[33,55],[29,65],[62,56],[68,61],[77,60],[42,53],[61,63],[44,66],[73,52]];
 return '<canvas width="1122" height="1402" id="land"></canvas>'+(db.still?'':lights.map(([x,y],i)=>`<i class="fire" style="left:${x}%;top:${y}%;animation-delay:-${i*1.71}s"></i>`).join(''))
}
function focus(){
 const r=db.running,a=active(),k=a.tree,pause=r&&!r.anchor;
 const picker=(key,l,v,ic)=>btn(key,icon(ic)+`<div><small>${l}</small><b>${esc(v)}</b></div>`+icon('down'));
 return `<div class="focus"><div class="stage">${stage()}${topbar('')}
 <div class="readout"><div class="status ${pause?'paused':''}">${!r?'Foco livre':pause?'Em pausa':'Estudando'}</div><div id="clock" role="timer"></div></div>
 <div class="species">${btn('tree',icon('leaf',ForestArt.palettes[k][4])+S.species[k]+(r?'<span id="height"></span>':'')+icon('down'),'chip')}</div></div>
 <section class="controls"><div class="pickers">${picker('subject','Matéria',a.subject,'book')}${picker('mode','Atividade',S.modes[a.mode],'layers')}</div>
 ${r?'<div class="pair">'+btn(pause?'resume':'pause',icon(pause?'play':'pause')+(pause?'Retomar':'Pausar'),'secondary')+btn('plant',icon('leaf')+'Parar e plantar','primary')+'</div>':btn('start',icon('play')+'Começar estudo','primary')}
 ${r?'<div class="split">'+btn('edit',icon('note')+'Anotar progresso','plain')+btn('discard','Descartar','plain red')+'</div>':btn('tab:3','','total','id="today"')}</section></div>`
}
function refreshClock(){
 if(tab!==0||!$('clock'))return;
 const c=now(),r=db.running,ms=r?S.total(r,c):0,t=$('clock'),a=active();
 if(!r&&lastDraw&&lastDate===S.day(c.wall))return;
 if(r&&db.hidden&&r.anchor){t.className='quiet';t.textContent='Tempo oculto'}
 else{t.className='';t.innerHTML=S.clock(ms).split('').map(x=>x===':'?'<em>:</em>':'<span>'+x+'</span>').join('')}
 if(r)$('height').textContent=S.meters(ms);
 let id=(r?r.id:'')+'-'+a.tree+'-'+Math.floor(ms/(ms<180000?1000:10000));
 if(lastDraw!==id){ForestArt.paint($('land'),r,ms,a.tree);lastDraw=id}
 if(!r&&lastDate!==S.day(c.wall)){
  let v=S.stats(db,dateAt(),dateAt(1),c);lastDate=S.day(c.wall);
  $('today').innerHTML=icon('time')+'Hoje <b>'+S.duration(v.ms)+'</b><i></i>'+icon('grove')+'<b>'+v.count+'</b>'+(v.count===1?'árvore':'árvores');
 }
}
function islandData(){
 const items=[];for(const r of db.sessions)if(Math.floor(r.slot/9)===island)items[r.slot%9]=r;
 return items
}
function history(items,limit=100){
 if(!items.length)return '<p>Ainda não há sessões aqui.</p>';
 return '<div class="box">'+items.slice(0,limit).map(r=>btn('detail:'+r.id,mark(r.tree)+`<div class="grow"><div class="cut">${esc(r.topic||r.subject)}</div><small class="cut">${niceDate(r.end)} · ${r.topic?esc(r.subject):S.modes[r.mode]}</small></div><span class="metric">${S.duration(S.total(r))}</span>`,'row')).join('')+'</div>'
}
function grove(){
 const max=Math.floor(Math.max(0,S.nextSlot(db),...db.sessions.map(r=>r.slot))/9),a=islandData();
 let picks=ForestArt.places.map(([x,y],i)=>btn(a[i]?'detail:'+a[i].id:'slot:'+i,'','plot',`style="left:${100*x/1122}%;top:${100*y/1402}%" aria-label="${a[i]?esc(a[i].subject):'Plantar na posição '+(i+1)}"`)).join('');
 return `<div class="stage grove">${stage()}${topbar('Bosque')}<div class="split island">${btn('prev',icon('prev'),'round','aria-label="Ilha anterior" '+(!island?'disabled':''))}<b>Ilha ${island+1} de ${max+1}</b>${btn('next',icon('next'),'round','aria-label="Próxima ilha" '+(island>=max?'disabled':''))}</div>${picks}
 <div class="legend">${btn('tab:0',icon('leaf')+(db.running?'Voltar ao foco':'Cultivar árvore'),'chip')}</div></div>
 <div class="content" style="padding-top:0"><p>Toque numa árvore para ver a sessão ou em + para escolher onde plantar a próxima.</p>
 <div class="split"><h2>Nesta ilha</h2><span class="metric">${a.filter(Boolean).length} / 9</span></div><br>${history(a.filter(Boolean).sort((a,b)=>b.end-a.end))}</div>`
}
function reviews(){
 const d=S.day(Date.now()),all=db.sessions.filter(r=>S.due(r)).sort((a,b)=>S.due(a).localeCompare(S.due(b)));
 const list=arr=>'<div class="box">'+arr.map(r=>jump('recall:'+r.id,esc(r.topic||r.subject),S.dateText(S.due(r))+' · '+(r.topic?esc(r.subject):S.modes[r.mode]),'repeat')).join('')+'</div>';
 const ready=all.filter(r=>S.due(r)<=d),later=all.slice(ready.length);
 return `<div class="content">${topbar('Revisões')}<p>Antes de abrir a anotação, tente lembrar o que estudou.</p>
 ${ready.length?'<h3>Para revisar agora · '+ready.length+'</h3>'+list(ready):'<div class="empty">'+icon('check')+'<h3>Revisões em dia</h3><p>Ao plantar uma árvore, ative as revisões para acompanhar o assunto aqui.</p></div>'}
 ${later.length?'<h3>Próximas revisões</h3>'+list(later):''}
 <div class="card"><b>Calendário de revisão</b><p>As datas são contadas a partir do estudo original. Uma revisão em atraso avança até a próxima data futura.</p><span class="green">${S.intervals.join(' · ')} dias</span></div></div>`
}
function track(p){return `<div class="track"><i style="width:${Math.min(100,p)}%"></i></div>`}
function rhythm(){
 const c=now(),today=S.stats(db,dateAt(),dateAt(1),c),s=S.stats(db,dateAt(1-period),dateAt(1),c);
 let days=[];for(let i=1-period;i<=0;i++)days.push(S.stats(db,dateAt(i),dateAt(i+1),c).ms);
 const max=Math.max(1,...days),chart=days.map((v,i)=>`<button data-a="day:${i+1-period}" class="bar" aria-label="${S.day(dateAt(i+1-period))} ${S.duration(v)}"><i style="height:${v/max*78}%"></i>${period<10?'DSTQQSS'[new Date(dateAt(i+1-period)).getDay()]:''}</button>`).join('');
 const subjects=[...s.by].sort((a,b)=>b[1]-a[1]).map(([name,v])=>`<div style="margin:14px 0"><div class="split"><div class="grow cut">${esc(name)}</div><b>${S.duration(v)}</b></div>${track(100*v/s.ms)}</div>`).join('');
 return `<div class="content">${topbar('Meu ritmo')}<div class="card"><div class="split"><b>Hoje</b><span class="metric">${S.duration(today.ms)}</span></div>
 <p style="margin-bottom:0">${today.questions}${db.goal?' de '+db.goal:''} questões · ${today.right} acertos</p>${db.goal?track(today.questions/db.goal*100):''}</div>
 <div class="pills">${[7,30].map(n=>btn('period:'+n,'Últimos '+n+' dias',period===n?'active':'')).join('')}</div>
 <div class="card"><div class="split"><div class="big">${S.duration(s.ms)}</div><small>${s.count} ${s.count===1?'árvore':'árvores'}</small></div><div class="chart">${chart}</div>${period===30?'<div class="split"><small>'+S.dateText(S.day(dateAt(-29))).slice(0,5)+'</small><small>Hoje</small></div>':''}
 <div class="split" style="margin-top:12px"><small>${s.questions} questões</small><b>${s.questions?Math.round(100*s.right/s.questions)+'% de acertos':'Sem respostas'}</b></div></div>
 ${subjects?'<h3>Tempo por matéria</h3>'+subjects:''}
 <h3>Histórico completo</h3><input type="search" id="query" placeholder="Buscar matéria, assunto ou nota" aria-label="Pesquisar histórico"><br><br><div id="results">${history(db.sessions,50)}</div>
 ${db.sessions.length>50?btn('more','Mostrar todas as sessões','secondary','id="more"'):''}</div>`
}
function render(reset=false){
 let pos=reset?0:$('view').scrollTop;
 $('view').innerHTML=[focus,grove,reviews,rhythm][tab]();
 $('tabs').innerHTML=['Foco','Bosque','Revisões','Ritmo'].map((name,i)=>btn('tab:'+i,icon(['focus','grove','repeat','graph'][i])+name+(i===2&&db.sessions.some(r=>S.due(r)&&S.due(r)<=S.day(Date.now()))?'<i></i>':''),i===tab?'current':'',i===tab?'aria-current="page"':'')).join('');
 lastDraw='';lastDate='';refreshClock();
 if(tab===1)ForestArt.grove($('land'),islandData(),Math.floor(S.nextSlot(db)/9)===island?S.nextSlot(db)%9:-1);
 if(native)native.keepScreen(!!(db.awake&&db.running&&db.running.anchor&&tab===0));
 $('view').scrollTop=pos
}
