"use strict";
(() => {
  const NAME = "cuidar-na-gestacao-v1";
  const STORE = "records";
  let connection;
  function open() {
    if (!globalThis.indexedDB) return Promise.reject(new Error("IndexedDB indisponível"));
    if (!connection) connection = new Promise((resolve,reject) => {
      const req = indexedDB.open(NAME,1);
      let abandoned = false;
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE,{keyPath:"key"});
      };
      req.onsuccess = () => {
        if (abandoned) { req.result.close(); return; }
        req.result.onversionchange = () => { req.result.close(); connection = null; };
        resolve(req.result);
      };
      req.onerror = () => reject(req.error);
      req.onblocked = () => { abandoned = true; reject(new Error("Feche outras abas e tente novamente")); };
    }).catch(error => { connection = null; throw error; });
    return connection;
  }
  async function run(mode, work) {
    const database = await open();
    return new Promise((resolve,reject) => {
      const tx = database.transaction(STORE,mode);
      const store = tx.objectStore(STORE);
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error || new Error("Operação interrompida"));
      tx.onerror = () => {};
      try { work(store, v => { result = v; }, tx); }
      catch(error) { try { tx.abort(); } catch(_) {} reject(error); }
    });
  }
  const validKey = k => k === "profile" || /^agenda:[a-z0-9-]{10,80}$/.test(k) || /^progress:(gestantes|parceiros|apoio)-step-[1-5]$/.test(k);
  const api = {
    async list() { return run("readonly",(s,set) => {const r=s.getAll(); r.onsuccess=()=>set(r.result);}); },
    async enabled() { return run("readonly",(s,set) => {const r=s.get("consent");r.onsuccess=()=>set(r.result?.value===true);}); },
    async enable() { return run("readwrite",(s,set)=>{s.put({key:"consent",value:true});set(true);}); },
    async put(key,value) {
      if (!validKey(key)) throw new Error("Chave inválida");
      return run("readwrite",(s,set,tx)=>{const r=s.get("consent");r.onsuccess=()=>{if(r.result?.value!==true){set(false);return;}try{s.put({key,value});set(true);}catch(_){tx.abort();}};});
    },
    async remove(key) {
      if (!validKey(key)) throw new Error("Chave inválida");
      return run("readwrite",(s,set)=>{s.delete(key);set(true);});
    },
    async clear() { return run("readwrite",(s,set)=>{s.clear();set(true);}); }
  };
  window.CuidarDB=Object.freeze(api);
})();