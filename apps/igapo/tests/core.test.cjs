const {test}=require('node:test');
const assert=require('node:assert/strict');
const S=require('../assets/core');
const base=+new Date(2026,11,30,23,50);
const minute=60000, day=86400000;
const t=(n,boot=2)=>({wall:base+n,mono:1000+n,boot});
function plant(db,start,length){S.start(db,t(start));return S.plant(db,t(start+length))}
test('Cronômetro livre inclui 1 segundo, 20 minutos e 3 horas',()=>{
 const db=S.initial();
 for(let ms of [1000,20*minute,180*minute])assert.equal(S.total(plant(db,0,ms)),ms);
 assert.equal(S.meters(20*minute),'7,52 m');
 assert.equal(S.meters(180*minute),'18,94 m');
 assert.equal(S.clock(100*3600000),'100:00:00');
});
test('Após reabrir, usa relógio monotônico, exclui pausas e evita contagem dupla',()=>{
 let db=S.initial();S.start(db,t(0));assert.throws(()=>S.start(db,t(5)));
 let r=JSON.parse(JSON.stringify(db)).running;
 S.pause(r,{...t(minute),wall:base+10000000});S.pause(r,t(2*minute));S.resume(r,t(3*minute));S.resume(r,t(4*minute));
 assert.equal(S.total(r,t(5*minute)),3*minute);
 assert.equal(S.total(r,{...t(5*minute,3),mono:2}),3*minute);
});
test('Meia-noite divide o tempo, e reduzir o final respeita as pausas',()=>{
 let db=S.initial();S.start(db,t(0));S.pause(db.running,t(5*minute));S.resume(db.running,t(9*minute));
 let r=S.plant(db,t(15*minute));r.questions=10;r.right=8;
 let midnight=base+10*minute,s1=S.stats(db,base,midnight,t(15*minute)),s2=S.stats(db,midnight,midnight+day,t(15*minute));
 assert.equal(s1.ms,6*minute);assert.equal(s2.ms,5*minute);assert.equal(s1.count,0);assert.equal(s2.count,1);assert.equal(s2.questions,10);
 S.trim(r,8*minute);assert.deepEqual(r.segments,[[base,5*minute],[base+9*minute,3*minute]]);
 assert.throws(()=>S.trim(r,9*minute));assert.throws(()=>S.trim(r,0));
});
test('Posição escolhida, preenchimento e novo terreno',()=>{
 const db=S.initial();db.slot=4;assert.equal(plant(db,0,800).slot,4);
 for(let j=0;j<8;j++)plant(db,j*1000,900);
 assert.equal(S.nextSlot(db),9);db.sessions.splice(1,1);assert.equal(S.nextSlot(db),7);
});
test('Revisões seguem o dia original e recuperam atrasos',()=>{
 const db=S.initial(),r=plant(db,0,minute);r.review=true;
 assert.equal(S.due(r),'2026-12-31');S.start(db,t(day),{source:r.id});S.plant(db,t(day+minute));
 assert.equal(S.due(r),'2027-01-02');S.advance(r,t(9*day));assert.equal(S.due(r),'2027-01-11');
 S.advance(r,t(261*day));assert.equal(S.due(r),'');
});
test('Backup completo, cronômetro em pausa ao importar, rejeição de adulterações',()=>{
 const db=S.initial();let r=plant(db,0,minute);r.note='Olá, α 😀';S.start(db,t(2*minute));
 const data=S.backup(db,t(4*minute));let other=S.restore(data);
 assert.deepEqual(other.sessions,db.sessions);assert.equal(other.running.anchor,null);assert.equal(S.total(other.running),2*minute);
 assert.ok(db.running.anchor);assert.throws(()=>S.restore('{}'));
 for(let field of [{tree:4},{questions:2,right:3},{segments:[[-1,4]]},{id:'"><button'},{note:'A'.repeat(4100)}]){
  const d=JSON.parse(data);Object.assign(d.data.sessions[0],field);assert.throws(()=>S.restore(JSON.stringify(d)))
 }
});
test('CSV com BOM, acentos, aspas e proteção contra fórmulas',()=>{
 const db=S.initial(),r=plant(db,0,minute);r.topic='=SOMA(1;1)';r.note='nota "um"\nlinha 2';
 let csv=S.csv(db,t(minute));
 assert.ok(csv.startsWith('\uFEFF'));assert.ok(csv.includes('"\'=SOMA(1;1)"'));assert.ok(csv.includes('"nota ""um""\nlinha 2"'));assert.ok(csv.includes('"Matemática"'))
});
