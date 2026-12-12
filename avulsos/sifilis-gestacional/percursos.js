"use strict";
(async () => {
  const db=window.CuidarDB;
  const status=document.getElementById("progress-storage");
  let enabled=false, records=[];
  try {records=await db.list();enabled=records.some(r=>r.key==="consent"&&r.value===true);}
  catch(_) {status.textContent="Armazenamento indisponível. Você ainda pode fazer os exercícios nesta sessão.";}
  function showState(){status.textContent=enabled?"Progresso local ativado. As respostas escolhidas não são armazenadas.":"Progresso apenas nesta sessão. Ative o armazenamento opcional em Meus recursos para guardar novas respostas.";}
  if(status.textContent==="Verificando armazenamento…")showState();
  let pending=Promise.resolve();
  function schedule(work){pending=pending.then(work).catch(()=>{status.textContent="Não foi possível atualizar o progresso salvo. As atividades continuam disponíveis nesta sessão.";});return pending;}
  function put(form,correct){if(!enabled)return;schedule(async()=>{if(!await db.put("progress:"+form.closest(".step").id,correct)){enabled=false;showState();}});}
  function remove(form){if(!enabled)return;schedule(()=>db.remove("progress:"+form.closest(".step").id));}
  for(const path of document.querySelectorAll(".pathway")){
    const forms=Array.from(path.querySelectorAll(".quiz"));
    const done=new Map();
    const panel=path.querySelector(".progress-panel"),progress=panel.querySelector("progress"),text=panel.querySelector(".progress-text");
    function render(){
      const correct=[...done.values()].filter(Boolean).length;
      progress.value=done.size;
      text.textContent=done.size+" de "+forms.length+" exercícios respondidos. "+correct+" corretos."+(done.size===forms.length?" Percurso concluído. Você pode revisar as respostas.":"");
    }
    function finish(form,correct,restored=false){
      done.set(form,correct);
      const feedback=form.querySelector(".feedback");
      feedback.textContent=(restored?"Resposta anterior registrada. ":"")+(correct?"Resposta correta. ":"Vamos revisar. ")+form.dataset.explanation;
      for(const input of form.querySelectorAll("input"))input.disabled=true;
      form.querySelector("button[type=submit]").disabled=true;
      form.querySelector(".retry").hidden=false;
      render();
      if(!restored)feedback.focus();
    }
    function reset(form){
      form.reset();done.delete(form);remove(form);
      form.querySelector(".feedback").textContent="";
      form.querySelector(".retry").hidden=true;
      form.querySelector("button[type=submit]").disabled=false;
      for(const input of form.querySelectorAll("input"))input.disabled=false;
    }
    panel.hidden=false;
    for(const form of forms){
      form.querySelector("fieldset").disabled=false;
      const prev=enabled&&records.find(r=>r.key==="progress:"+form.closest(".step").id&&typeof r.value==="boolean");
      if(prev)finish(form,prev.value,true);
      form.addEventListener("submit",event=>{
        event.preventDefault();if(done.has(form))return;
        const answer=form.querySelector("input:checked");if(!answer)return;
        const correct=answer.value===form.dataset.correct;
        finish(form,correct);put(form,correct);
      });
      form.querySelector(".retry").addEventListener("click",()=>{reset(form);render();form.querySelector("input").focus();});
    }
    panel.querySelector(".reset").addEventListener("click",()=>{for(const form of forms)reset(form);render();forms[0].querySelector("input").focus();});
    render();
  }
  window.addEventListener("focus",()=>schedule(async()=>{
    const current=await db.enabled();
    if(enabled!==current){
      enabled=current;showState();
      if(!enabled)status.textContent="O armazenamento foi desativado. Recarregue a página para remover da interface os resultados anteriormente exibidos.";
    }
  }));
})();