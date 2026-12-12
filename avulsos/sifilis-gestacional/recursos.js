"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const db=window.CuidarDB;
  const types={consulta:"Consulta",exame:"Exame",retorno:"Retorno",outro:"Outro compromisso"};
  const paths={gestantes:"Gestantes",parceiros:"Parceiros e parceiras",apoio:"Rede de apoio"};
  let active=false, editKey=null, busy=false;
  const message=s=>{$("message").textContent=s;};
  const pad=n=>String(n).padStart(2,"0");
  const dateString=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const validDate=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T12:00:00");return !Number.isNaN(d.getTime())&&dateString(d)===s;};
  const fmt=s=>s.split("-").reverse().join("/");
  const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
  function button(label,handler,cls="secondary"){const b=make("button",label,cls);b.type="button";b.addEventListener("click",()=>perform(handler));return b;}
  function cancelEdit(){editKey=null;$("agenda-form").reset();$("agenda-submit").textContent="Adicionar compromisso";$("cancel-edit").hidden=true;}
  function edit(record){editKey=record.key;$("kind").value=record.value.kind;$("date").value=record.value.date;$("time").value=record.value.time;$("agenda-submit").textContent="Salvar alterações";$("cancel-edit").hidden=false;$("date").focus();}
  function state(isActive,available=true){
    active=isActive;
    $("storage-state").textContent=!available?"Armazenamento indisponível. A biblioteca continua acessível.":isActive?"Armazenamento ativo neste navegador.":"Armazenamento desativado.";
    $("enable").disabled=!available||isActive;
    $("clear").disabled=!available;
    $("profile-form").querySelector("fieldset").disabled=!isActive;
    $("agenda-form").querySelector("fieldset").disabled=!isActive;
  }
  function listRecords(records) {
    const profile=records.find(r=>r.key==="profile");
    $("nickname").value=profile?.value?.nickname||"";
    const rows=records.filter(r=>r.key.startsWith("agenda:")&&r.value&&Object.hasOwn(types,r.value.kind)&&validDate(r.value.date)&&typeof r.value.time==="string"&&(!r.value.time||/^([01]\d|2[0-3]):[0-5]\d$/.test(r.value.time))).sort((a,b)=>(a.value.date+a.value.time).localeCompare(b.value.date+b.value.time));
    const today=new Date(), end=new Date(today);end.setDate(end.getDate()+6);
    const start=dateString(today), last=dateString(end);
    $("appointments").replaceChildren();$("reminders").replaceChildren();
    for(const row of rows){
      const a=row.value, label=types[a.kind]+" — "+fmt(a.date)+(a.time?" às "+a.time:"");
      const li=make("li");li.append(make("strong",label));
      if(a.date<start)li.append(make("p","Data anterior a hoje (não indica realização)."));
      const actions=make("div",undefined,"actions");
      actions.append(button("Editar",()=>edit(row)),button("Apagar",async()=>{await db.remove(row.key);if(editKey===row.key)cancelEdit();await refresh();message("Compromisso apagado.");},"danger"));
      li.append(actions);$("appointments").append(li);
      if(a.date>=start&&a.date<=last)$("reminders").append(make("li",(a.date===start?"Hoje: ":"")+label));
    }
    if(!rows.length)$("appointments").append(make("li","Nenhum compromisso registrado."));
    if(!$("reminders").children.length)$("reminders").append(make("li","Nenhum compromisso nos próximos 7 dias."));
    $("learning").replaceChildren();
    for(const [id,title] of Object.entries(paths)){
      const completed=records.filter(r=>new RegExp("^progress:"+id+"-step-[1-5]$").test(r.key)&&typeof r.value==="boolean");
      const row=make("div",undefined,"learning-row"), progress=make("progress");
      progress.max=5;progress.value=completed.length;progress.setAttribute("aria-label","Progresso: "+title);
      row.append(make("strong",title),progress,make("p",completed.length+" de 5 exercícios registrados."));
      $("learning").append(row);
    }
  }
  async function refresh(){const rows=await db.list();const enabled=rows.some(r=>r.key==="consent"&&r.value===true);state(enabled);listRecords(enabled?rows:[]);if(!enabled)cancelEdit();}
  async function perform(action){
    if(busy)return;busy=true;
    try{await action();}catch(error){message("Não foi possível concluir a operação. Verifique o armazenamento do navegador e tente novamente.");}finally{busy=false;}
  }
  async function save(key,value){if(!await db.put(key,value))throw new Error("Armazenamento desativado");}
  $("enable").addEventListener("click",()=>perform(async()=>{await db.enable();await refresh();message("Armazenamento ativado.");}));
  $("clear").addEventListener("click",()=>perform(async()=>{if(!window.confirm("Apagar todos os registros desta aplicação e desativar o armazenamento?"))return;await db.clear();cancelEdit();await refresh();message("Registros da aplicação apagados e armazenamento desativado.");}));
  $("profile-form").addEventListener("submit",e=>{e.preventDefault();perform(async()=>{if(!active)return;const nickname=$("nickname").value.trim().slice(0,30);if(nickname)await save("profile",{nickname});else await db.remove("profile");await refresh();message(nickname?"Apelido salvo.":"Apelido apagado.");});});
  $("remove-profile").addEventListener("click",()=>perform(async()=>{await db.remove("profile");await refresh();message("Apelido apagado.");}));
  $("cancel-edit").addEventListener("click",cancelEdit);
  $("agenda-form").addEventListener("submit",e=>{e.preventDefault();perform(async()=>{
    if(!active)return;const kind=$("kind").value,date=$("date").value,time=$("time").value;
    if(!Object.hasOwn(types,kind)||!validDate(date)||(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))){message("Confira a data e o horário.");return;}
    const key=editKey||"agenda:"+crypto.randomUUID();
    await save(key,{kind,date,time});cancelEdit();await refresh();message("Compromisso salvo.");
  });});
  window.addEventListener("focus",()=>{if(!busy)perform(refresh);});
  refresh().catch(()=>{state(false,false);listRecords([]);message("O navegador não disponibilizou o banco de dados.");});
})();