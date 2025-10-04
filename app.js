async function init(){
  let lib = await idbGet('library','library');
  if(!lib || !lib.genres){ // fallback sample
    const sample = await fetch('data/tutorials_v3.json').then(r=>r.json());
    // build library structure
    lib = {id:'library', genres:{}};
    sample.forEach(t=>{
      const g = t.category || 'Smartphone'; const b='Sample'; const m='Sample Model';
      if(!lib.genres[g]) lib.genres[g]={brands:{}};
      if(!lib.genres[g].brands[b]) lib.genres[g].brands[b]={models:{}};
      if(!lib.genres[g].brands[b].models[m]) lib.genres[g].brands[b].models[m]={issues:{}};
      lib.genres[g].brands[b].models[m].issues[t.title] = t;
    });
    await idbPut('library', lib);
  }
  window.FIXMOS_LIB = lib;
  renderLibraryOverview();
  populateCategoryFilter();
}
function renderLibraryOverview(){
  const area = document.getElementById('publicArea'); area.innerHTML = '<h2>Available Tutorials</h2><div id="grid" class="tlist"></div>';
  const grid = document.getElementById('grid');
  const list = [];
  Object.entries(window.FIXMOS_LIB.genres||{}).forEach(([g,gv])=>{ Object.entries(gv.brands||{}).forEach(([b,bv])=>{ Object.entries(bv.models||{}).forEach(([m,mv])=>{ Object.entries(mv.issues||{}).forEach(([k,t])=> list.push({key:k, ...t}); }); }); });
  list.forEach((t, idx)=>{
    const d=document.createElement('div'); d.className='titem';
    const thumb = (t.images && t.images[0]) ? t.images[0] : 'https://via.placeholder.com/800x450?text=No+Image';
    d.innerHTML = `<img src="${thumb}" class="thumb"><h3>${t.title}</h3><div class="meta">${t.device} — ${t.category} • ${t.difficulty||'Medium'}</div><div style="margin-top:8px"><button class="btn" onclick="openTutorial('${encodeURIComponent(t.key||t.title)}')">Open</button></div>`;
    grid.appendChild(d);
  });
}
function populateCategoryFilter(){
  const sel = document.getElementById('categorySel'); sel.innerHTML='';
  const cats = new Set();
  Object.entries(window.FIXMOS_LIB.genres||{}).forEach(([g,gv])=>{ Object.entries(gv.brands||{}).forEach(([b,bv])=>{ Object.entries(bv.models||{}).forEach(([m,mv])=>{ Object.entries(mv.issues||{}).forEach(([k,t])=> cats.add(t.category||g)); }); }); });
  sel.appendChild(new Option('All','all'));
  Array.from(cats).forEach(c=> sel.appendChild(new Option(c,c)));
}
async function openTutorial(key){
  key = decodeURIComponent(key);
  let tut = null;
  Object.entries(window.FIXMOS_LIB.genres||{}).forEach(([g,gv])=>{ Object.entries(gv.brands||{}).forEach(([b,bv])=>{ Object.entries(bv.models||{}).forEach(([m,mv])=>{ if(mv.issues && mv.issues[key]) tut = mv.issues[key]; }); }); });
  if(!tut) return alert('Tutorial not found');
  // difficulty gating
  if(tut.difficulty && (tut.difficulty==='Expert' || tut.difficulty==='Advanced')){
    const ok = confirm('This tutorial is marked "'+tut.difficulty+'". It requires professional equipment and training. Do you acknowledge you are experienced or trained?');
    if(!ok) return;
  }
  const d = document.getElementById('detailArea'); d.classList.remove('hidden'); d.innerHTML = `<h2>${tut.title}</h2><p class="meta">${tut.device} • ${tut.category} • Difficulty: ${tut.difficulty||'Medium'}</p>`;
  if(tut.intro) d.innerHTML += `<p>${tut.intro}</p>`;
  if(tut.tools) d.innerHTML += `<div class="meta"><strong>Tools:</strong> ${tut.tools.join(', ')}</div>`;
  if(tut.safety) d.innerHTML += `<div class="meta"><strong>Safety:</strong> ${tut.safety.join(', ')}</div>`;
  if(tut.steps) d.innerHTML += '<h4>Steps</h4><ol>' + tut.steps.map(s=>`<li>${s}</li>`).join('') + '</ol>';
  if(tut.images) tut.images.forEach(src=> d.innerHTML += `<img src="${src}" class="detail-img">`);
  if(tut.simulation && tut.simulation.svg) d.innerHTML += '<h4>Interactive Diagram</h4><div id="simWrap">' + tut.simulation.svg + '</div>';
  if(tut.video) d.innerHTML += '<h4>Video</h4><div><iframe width="100%" height="360" src="'+tut.video+'" frameborder="0" allowfullscreen></iframe></div>';
  d.innerHTML += '<div style="margin-top:12px"><button class="btn" onclick="printTutorial(\''+encodeURIComponent(key)+'\')">Export PDF / Certificate</button></div>';
  // interactive simulation tooltips click to zoom
  setTimeout(()=>{
    const sim = document.getElementById('simWrap');
    if(sim){
      sim.querySelectorAll('[data-tip]').forEach(el=>{
        el.style.cursor='pointer';
        el.addEventListener('click', ()=>{
          const tip = el.getAttribute('data-tip') || 'info';
          alert('Part info: ' + tip);
        });
        el.addEventListener('mouseenter', ()=>{
          const tt = document.createElement('div'); tt.className='codebox'; tt.id='simTip'; tt.textContent = el.getAttribute('data-tip'); el.parentNode.insertBefore(tt, el.nextSibling);
        });
        el.addEventListener('mouseleave', ()=>{ const tt = document.getElementById('simTip'); if(tt) tt.remove(); });
      });
    }
  },200);
}
function printTutorial(key){
  key = decodeURIComponent(key);
  // open printable certificate + tutorial
  let tut = null;
  Object.entries(window.FIXMOS_LIB.genres||{}).forEach(([g,gv])=>{ Object.entries(gv.brands||{}).forEach(([b,bv])=>{ Object.entries(bv.models||{}).forEach(([m,mv])=>{ if(mv.issues && mv.issues[key]) tut = mv.issues[key]; }); }); });
  if(!tut) return alert('Not found');
  const html = `<html><head><title>${tut.title}</title><style>body{font-family:Arial;padding:20px}h1{color:#0b5cff}</style></head><body><h1>${tut.title}</h1><p>${tut.device} • ${tut.category}</p><h3>Steps</h3><ol>${tut.steps.map(s=>`<li>${s}</li>`).join('')}</ol><hr/><h2>Certificate of Completion</h2><p>This certifies that the holder has reviewed the tutorial: ${tut.title}</p><p>Date: ${new Date().toLocaleDateString()}</p></body></html>`;
  const w = window.open('', '_blank'); w.document.write(html); w.document.close(); setTimeout(()=> w.print(), 600);
}
document.getElementById('searchBtn').addEventListener('click', ()=>{
  const q = document.getElementById('searchBar').value.trim().toLowerCase(); const cat = document.getElementById('categorySel').value;
  const list = [];
  Object.entries(window.FIXMOS_LIB.genres||{}).forEach(([g,gv])=>{ Object.entries(gv.brands||{}).forEach(([b,bv])=>{ Object.entries(bv.models||{}).forEach(([m,mv])=>{ Object.entries(mv.issues||{}).forEach(([k,t])=> list.push({key:k,...t}); }); }); });
  let results = list.filter(t=> (t.title+t.device+t.issue+(t.steps||[]).join(' ')).toLowerCase().includes(q));
  if(cat && cat !== 'all') results = results.filter(r=> r.category === cat);
  // render results grid
  const grid = document.getElementById('grid'); grid.innerHTML='';
  results.forEach((t, idx)=>{ const d=document.createElement('div'); d.className='titem'; const thumb=(t.images && t.images[0])?t.images[0]:'https://via.placeholder.com/800x450?text=No+Image'; d.innerHTML=`<img src="${thumb}" class="thumb"><h3>${t.title}</h3><div class="meta">${t.device} • ${t.category}</div><div style="margin-top:8px"><button class="btn" onclick="openTutorial('${encodeURIComponent(t.key||t.title)}')">Open</button></div>`; grid.appendChild(d); });
});
window.addEventListener('DOMContentLoaded', init);
