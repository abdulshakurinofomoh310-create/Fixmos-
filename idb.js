function openDB(name='fixmos-db', version=1){
  return new Promise((res, rej) => {
    const req = indexedDB.open(name, version);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if(!db.objectStoreNames.contains('library')) db.createObjectStore('library', {keyPath:'id'});
      if(!db.objectStoreNames.contains('images')) db.createObjectStore('images', {keyPath:'id', autoIncrement:true});
      if(!db.objectStoreNames.contains('quizzes')) db.createObjectStore('quizzes', {keyPath:'key'});
    };
    req.onsuccess = e => res(e.target.result);
    req.onerror = e => rej(e.target.error);
  });
}
async function idbGet(store='library', key='library'){
  const db = await openDB();
  return new Promise((res, rej)=>{ const tx=db.transaction(store,'readonly'); const st=tx.objectStore(store); const r=st.get(key); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
}
async function idbPut(store, obj){
  const db = await openDB();
  return new Promise((res, rej)=>{ const tx=db.transaction(store,'readwrite'); const st=tx.objectStore(store); const r=st.put(obj); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
}
async function idbAddImage(dataUrl){
  const db = await openDB();
  return new Promise((res, rej)=>{ const tx=db.transaction('images','readwrite'); const st=tx.objectStore('images'); const r=st.add({dataUrl,created:Date.now()}); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
}
async function idbGetAllImages(){ const db = await openDB(); return new Promise((res, rej)=>{ const tx=db.transaction('images','readonly'); const st=tx.objectStore('images'); const r=st.getAll(); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }