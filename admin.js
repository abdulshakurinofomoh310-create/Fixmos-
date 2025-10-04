// Admin logic for Fixmos v4
document.getElementById('adminBtn').addEventListener('click', async ()=>{
  const pwd = prompt('Admin password:');
  if(pwd === localStorage.getItem('fixmos_admin_pass') || (!localStorage.getItem('fixmos_admin_pass') && pwd==='admin123')){
    document.getElementById('adminArea').classList.remove('hidden');
    document.getElementById('publicArea').classList.add('hidden');
  } else {
    alert('Wrong password');
  }
});

document.getElementById('adminLogout').addEventListener('click', ()=>{
  document.getElementById('adminArea').classList.add('hidden'); document.getElementById('publicArea').classList.remove('hidden');
});

// handle image uploads and compression, store in IndexedDB images store and return data URLs
document.getElementById('admFiles').addEventListener('change', async (e)=>{
  const files = Array.from(e.target.files || []); const preview = document.getElementById('admPreview'); preview.innerHTML='';
  for(const f of files){
    if(!f.type.startsWith('image/')) continue;
    const data = await fileToDataURL(f);
    const compressed = await compressDataURL(data, 1200, 0.7);
    // save to idb images store and also collect dataURL
    const id = await idbAddImage(compressed);
    const img = document.createElement('img'); img.src = compressed; img.className='thumb'; preview.appendChild(img);
  }
});

document.getElementById('admSave').addEventListener('click', async ()=>{
  const cat = document.getElementById('admCategory').value; const device = document.getElementById('admDevice').value.trim();
  const title = document.getElementById('admTitle').value.trim(); if(!title) return alert('Enter title');
  const difficulty = document.getElementById('admDifficulty').value;
  const intro = document.getElementById('admIntro').value;
  const tools = (document.getElementById('admTools').value||'').split(',').map(s=>s.trim()).filter(Boolean);
  const safety = (document.getElementById('admSafety').value||'').split(',').map(s=>s.trim()).filter(Boolean);
  const steps = (document.getElementById('admSteps').value||'').split('\n').map(s=>s.trim()).filter(Boolean);
  const imageUrls = (document.getElementById('admImageUrls').value||'').split('\\n').map(s=>s.trim()).filter(Boolean);
  // gather images from IndexedDB latest entries
  const imgs = (await idbGetAllImages()).map(i=>i.dataUrl).concat(imageUrls);
  const video = document.getElementById('admVideo').value.trim();
  const svg = document.getElementById('admSVG').value.trim();
  const tut = { title, device, category:cat, difficulty, intro, tools, safety, steps, images:imgs, video, simulation: svg ? { svg: svg } : null };
  // save into library under a sample path
  let lib = await idbGet('library','library'); if(!lib) lib={id:'library', genres:{}};
  if(!lib.genres[cat]) lib.genres[cat]={brands:{}};
  if(!lib.genres[cat].brands['Local']) lib.genres[cat].brands['Local']={models:{}};
  if(!lib.genres[cat].brands['Local'].models['LocalModel']) lib.genres[cat].brands['Local'].models['LocalModel']={issues:{}};
  lib.genres[cat].brands['Local'].models['LocalModel'].issues[title] = tut;
  await idbPut('library', lib);
  alert('Tutorial saved locally. You can Export Library to backup.');
  // refresh public view
  document.getElementById('adminArea').classList.add('hidden'); document.getElementById('publicArea').classList.remove('hidden');
  window.location.reload();
});

document.getElementById('saveQuiz').addEventListener('click', async ()=>{
  const key = document.getElementById('quizKey').value.trim();
  if(!key) return alert('Enter tutorial key/title to associate quiz');
  try{
    const q = JSON.parse(document.getElementById('quizJson').value || '[]');
    await idbPut('quizzes', {key, questions: q});
    alert('Quiz saved for '+key);
  }catch(e){ alert('Invalid JSON: ' + e.message); }
});

document.getElementById('admExport').addEventListener('click', async ()=>{
  const lib = await idbGet('library','library'); const blob = new Blob([JSON.stringify(lib, null, 2)], {type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='fixmos-library.json'; a.click();
});
