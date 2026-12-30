'use strict';
const Study=(()=>{
 const intervals=[1,3,5,9,12,18,24,45,60,80,100,140,200,260];
 const species=['Ipê-amarelo','Jacarandá','Sumaúma','Flamboyant'];
 const modes=['Teoria','Questões','Revisão','Prática','Leitura'];
 const initial=()=>({version:1,subjects:['Matemática','Computação','Português','Direito Administrativo','Economia','Estatística','Estudo livre'],subject:'Matemática',mode:0,tree:0,goal:60,still:false,awake:false,hidden:false,sessions:[],running:null,slot:null});
 const pad=x=>String(x).padStart(2,'0');
 function day(time,offset=0){
   const d=new Date(time);d.setHours(12,0,0,0);d.setDate(d.getDate()+offset);
   return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 }
 function dateText(d){return d.split('-').reverse().join('/')}
 function clock(ms){const s=Math.floor(ms/1000);return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(pad).join(':')}
 function duration(ms){
   const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60;
   return m>=60?Math.floor(m/60)+' h'+(m%60?' '+pad(m%60)+' min':''):m?m+' min':s?s+' s':ms?'< 1 s':'0 min';
 }
 const height=ms=>6*Math.log1p(ms/480000);
 function meters(ms){let h=height(ms);return h<1?Math.max(0,Math.round(h*100))+' cm':h.toFixed(2).replace('.',',')+' m'}
 function start(db,c,options={}){
    if(db.running)throw Error('Já existe uma sessão em andamento.');
    db.running={id:'i'+c.wall.toString(36)+Math.random().toString(36).slice(2,9),start:c.wall,
      subject:options.subject||db.subject,mode:options.mode==null?db.mode:options.mode,tree:db.tree,
      topic:options.topic||'',note:'',questions:0,right:0,segments:[],anchor:c,review:false,step:0,source:options.source||''};
 }
 function delta(r,c){return !r.anchor?0:Math.max(0,c.boot===r.anchor.boot&&c.mono>=r.anchor.mono?c.mono-r.anchor.mono:c.wall-r.anchor.wall)}
 function total(r,c){return r.segments.reduce((n,p)=>n+p[1],0)+(r.anchor&&c?delta(r,c):0)}
 function pause(r,c){
   if(!r.anchor)return;
   const n=delta(r,c);if(n)r.segments.push([r.anchor.wall,n]);r.anchor=null;
 }
 function resume(r,c){if(!r.anchor)r.anchor=c}
 function nextSlot(db){
    const used=new Set(db.sessions.map(r=>r.slot));if(db.slot!=null&&!used.has(db.slot))return db.slot;
    let index=0;while(used.has(index))index++;return index
 }
 function advance(r,c){
   if(!r.review||r.step>=intervals.length)return;
   r.step++;while(r.step<intervals.length&&due(r)<=day(c.wall))r.step++;
 }
 function plant(db,c){
   let r=db.running;if(!r)throw Error('Sem sessão.');
   pause(r,c);if(!total(r)){r.segments.push([r.start,1])}
   r.end=c.wall;r.slot=nextSlot(db);db.slot=null;
   if(r.source){const origin=db.sessions.find(s=>s.id===r.source);if(origin)advance(origin,c)}
   db.sessions.unshift(r);db.running=null;return r
 }
 function trim(r,ms){
   if(!Number.isSafeInteger(ms)||ms<=0||ms>total(r))throw Error('Tempo inválido.');
   let left=ms;r.segments=r.segments.map(([start,n])=>{const take=Math.min(n,left);left-=take;return [start,take]}).filter(p=>p[1]>0)
 }
 const due=r=>r.review&&r.step<intervals.length?day(r.end,intervals[r.step]):'';
 function stats(db,from,to,c){
    let ms=0,questions=0,right=0,count=0;const by=new Map();
    const items=db.running?[db.running,...db.sessions]:db.sessions;
    for(const r of items){
      let elapsed=0;
      for(const [start,len] of r.segments.concat(r.anchor?[[r.anchor.wall,delta(r,c)]]:[])){
        elapsed+=Math.max(0,Math.min(start+len,to)-Math.max(start,from));
      }
      if(elapsed){ms+=elapsed;by.set(r.subject,(by.get(r.subject)||0)+elapsed)}
      let end=r.end||c.wall;
      if(end>=from&&end<to){questions+=r.questions;right+=r.right;if(r.end)count++}
    }
    return {ms,questions,right,count,by}
 }
 function csv(db,c){
   function quote(s){s=String(s);if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
   const rows=[['Início UTC','Fim UTC','Matéria','Atividade','Assunto','Tempo líquido','Segundos','Altura (m)','Espécie','Ilha','Posição','Questões','Acertos','Anotação','Próxima revisão']];
   for(const r of db.sessions){const t=total(r);rows.push([new Date(r.start).toISOString(),new Date(r.end).toISOString(),r.subject,modes[r.mode],r.topic,clock(t),Math.floor(t/1000),height(t).toFixed(3).replace('.',','),species[r.tree],1+Math.floor(r.slot/9),1+r.slot%9,r.questions,r.right,r.note,due(r)])}
   return '\ufeff'+rows.map(row=>row.map(quote).join(';')).join('\r\n')
 }
 function backup(db,c){
   const copy=JSON.parse(JSON.stringify(db));if(copy.running)pause(copy.running,c);
   return JSON.stringify({app:'igapo',savedAt:c.wall,data:copy})
 }
 function restore(json){
   const raw=JSON.parse(json.replace(/^\uFEFF/,'')),d=raw.data;
   function ok(v){if(!v)throw Error('Backup do Igapó inválido ou incompatível.')}
   const str=(s,n)=>typeof s==='string'&&s.length<=n;
   const number=(n,max=99999)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
   const date=n=>number(n,86400000000000)&&n>=1;
   ok(raw&&raw.app==='igapo'&&d&&d.version===1&&Array.isArray(d.sessions)&&Array.isArray(d.subjects)&&d.subjects.length>0);
   ok(d.subjects.every(s=>str(s,60)&&s.trim())&&d.subjects.includes(d.subject)&&new Set(d.subjects).size===d.subjects.length);
   ok(number(d.mode,4)&&number(d.tree,3)&&number(d.goal)&&['awake','still','hidden'].every(k=>typeof d[k]==='boolean'));
   const slots=new Set(),ids=new Set();
   function session(r,running){
     ok(r&&typeof r.id==='string'&&/^i[a-z0-9]{1,50}$/.test(r.id)&&!ids.has(r.id));ids.add(r.id);
     ok(date(r.start)&&r.anchor===null&&d.subjects.includes(r.subject)&&number(r.mode,4)&&number(r.tree,3)&&str(r.topic,150)&&str(r.note,4000));
     ok(typeof r.review==='boolean'&&number(r.step,intervals.length)&&number(r.questions)&&number(r.right,r.questions)&&str(r.source,60));
     ok(Array.isArray(r.segments)&&r.segments.every(p=>Array.isArray(p)&&p.length===2&&date(p[0])&&number(p[1],86400000000000)));
     if(!running){ok(date(r.end)&&number(r.slot,999999)&&!slots.has(r.slot)&&total(r)>0);slots.add(r.slot)}
     else ok(!r.end&&r.slot==null);
   }
   for(const r of d.sessions)session(r,false);if(d.running)session(d.running,true);
   ok(d.slot===null||number(d.slot,999999)&&!slots.has(d.slot));
   ok(d.running===null||typeof d.running==='object');return d
 }
 return {intervals,species,modes,initial,pad,day,dateText,clock,duration,height,meters,start,delta,total,pause,resume,nextSlot,advance,plant,trim,due,stats,csv,backup,restore};
})();
if(typeof module!=='undefined')module.exports=Study;
