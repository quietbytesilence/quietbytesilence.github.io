"use strict";
(()=>{
  const $=id=>document.getElementById(id);
  const panel=$("app-controls"),status=$("app-status"),install=$("install-app"),update=$("update-app"),check=$("check-update");
  if(!panel||!status||!install||!update||!check)return;
  panel.hidden=false;
  const network=$("network-status"),contrast=$("contrast-toggle"),font=$("font-toggle");
  const say=s=>{status.textContent=s;};
  const prefKey="cuidar-gestacao-a11y-v1";
  let prefs={contrast:false,large:false};
  try{const stored=JSON.parse(sessionStorage.getItem(prefKey)||"null");if(stored)prefs={contrast:stored.contrast===true,large:stored.large===true};}catch(_){}
  function apply(){
    document.documentElement.classList.toggle("high-contrast",prefs.contrast);
    document.documentElement.classList.toggle("large-text",prefs.large);
    contrast.setAttribute("aria-pressed",String(prefs.contrast));
    font.setAttribute("aria-pressed",String(prefs.large));
  }
  function toggle(key){prefs[key]=!prefs[key];apply();try{sessionStorage.setItem(prefKey,JSON.stringify(prefs));}catch(_){}}
  contrast.addEventListener("click",()=>toggle("contrast"));
  font.addEventListener("click",()=>toggle("large"));
  apply();
  function connection(){network.textContent=navigator.onLine?"Rede: conexão detectada (não garante acesso à internet).":"Rede: sem conexão detectada. Vídeos e fontes externas podem não funcionar.";}
  window.addEventListener("online",connection);window.addEventListener("offline",connection);connection();
  let prompt=null,registration=null,reloadRequested=false,hadController=Boolean(navigator.serviceWorker?.controller);
  window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();prompt=event;install.hidden=false;});
  window.addEventListener("appinstalled",()=>{prompt=null;install.hidden=true;say("Aplicativo instalado.");});
  install.addEventListener("click",async()=>{
    if(!prompt)return;const current=prompt;prompt=null;install.hidden=true;
    try{await current.prompt();const choice=await current.userChoice;say(choice.outcome==="accepted"?"Solicitação de instalação aceita.":"Instalação não concluída. Você pode usar o menu do navegador.");}catch(_){say("Instalação indisponível. Consulte o menu do navegador.");}
  });
  if(!("serviceWorker" in navigator)||!window.isSecureContext){say("Modo offline indisponível neste navegador ou endereço. Use HTTPS ou localhost.");return;}
  const appBase=new URL("./",location.href);
  function offer(){if(registration?.waiting){update.hidden=false;say("Atualização disponível. Salve alterações da agenda e conclua a atividade antes de atualizar.");}}
  function watch(worker){if(!worker)return;worker.addEventListener("statechange",()=>{
    if(worker.state==="installed"){if(navigator.serviceWorker.controller)offer();else say("Arquivos locais preparados. Aguarde a ativação.");}
    if(worker.state==="redundant")say("Não foi possível preparar esta versão. Verifique a conexão e tente novamente.");
  });}
  navigator.serviceWorker.addEventListener("controllerchange",()=>{
    if(reloadRequested){location.reload();return;}
    if(hadController){say("Nova versão ativada em outra aba. Recarregue após concluir suas atividades.");update.textContent="Recarregar página";update.hidden=false;}
    else {hadController=true;say("Cache local preparado; os conteúdos internos podem ser acessados offline.");}
  });
  update.addEventListener("click",()=>{
    if(!window.confirm("Atualizar agora? Respostas da sessão e campos ainda não salvos poderão ser perdidos."))return;
    if(registration?.waiting){reloadRequested=true;update.disabled=true;registration.waiting.postMessage({type:"ACTIVATE_UPDATE"});}
    else location.reload();
  });
  check.addEventListener("click",async()=>{
    if(!registration)return;
    if(registration.waiting){offer();return;}
    try{say("Verificando atualização…");await registration.update();if(registration.waiting)offer();else if(registration.installing){watch(registration.installing);say("Preparando atualização…");}else say("Nenhuma atualização pendente detectada.");}
    catch(_){say("Não foi possível consultar atualizações. Tente quando estiver online.");}
  });
  navigator.serviceWorker.register(new URL("sw.js",appBase),{scope:appBase.href,updateViaCache:"none"}).then(reg=>{
    registration=reg;check.hidden=false;
    reg.addEventListener("updatefound",()=>watch(reg.installing));
    if(reg.waiting)offer();else if(reg.installing){watch(reg.installing);say("Preparando arquivos para acesso offline…");}
    else if(reg.active&&navigator.serviceWorker.controller)say("Aplicativo com cache local ativo. Vídeos e links externos exigem internet.");
    else say("Aguardando ativação do acesso offline.");
  }).catch(()=>say("Não foi possível ativar o acesso offline. A navegação online permanece disponível."));
})();