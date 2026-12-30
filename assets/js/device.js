'use strict';

// IndexedDB stores a structured clone of a non-exportable key and the ciphertext.
// A script with access to this origin can still use the key. Trust only personal profiles.
function deviceConnection(repository) {
  const utf8 = new TextEncoder();
  const context = utf8.encode('flow:connection:v1:' + repository);
  const id = 'device:' + repository;
  let database;
  function open() {
    if (!database) database = new Promise((resolve,reject) => {
      const request = indexedDB.open('flow-github-device',1);
      request.onupgradeneeded = () => request.result.createObjectStore('connections');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(Error('blocked'));
    });
    return database;
  }

  async function transaction(mode,operation) {
    const db = await open();
    return new Promise((resolve,reject) => {
      const tx = db.transaction('connections',mode);
      const store = tx.objectStore('connections');
      const read = store.get(id);
      let result;
      read.onsuccess = () => { result = operation(store,read.result); };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error);
    });
  }
  async function remember(value) {
    const key = await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const bytes = await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:context},key,utf8.encode(value));
    const session = crypto.randomUUID();
    await transaction('readwrite',store=>{store.put({key,iv,bytes,session},id);});
    return session;
  }
  async function restore() {
    const item = await transaction('readonly',(_,row)=>row);
    if (!item) return null;
    const data = await crypto.subtle.decrypt({name:'AES-GCM',iv:item.iv,additionalData:context},item.key,item.bytes);
    return {token:new TextDecoder().decode(data),session:item.session,checkpoint:item.checkpoint};
  }
  async function digest(text) {
    const hash = await crypto.subtle.digest('SHA-256',utf8.encode(text));
    return btoa(String.fromCharCode(...new Uint8Array(hash)));
  }
  async function checkpoint(session,base) {
    const marker = {sha:base.sha,hash:await digest(base.text)};
    await transaction('readwrite',(store,row)=>{
      if (row?.session === session) store.put({...row,checkpoint:marker},id);
    });
  }
  async function forget(session) {
    await transaction('readwrite',(store,row)=>{
      if (!session || row?.session === session) store.delete(id);
    });
  }
  return {remember,restore,checkpoint,digest,forget};
}
