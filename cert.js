async function takeQuizFor(tutorialKey){
  const quiz = await idbGet('quizzes', tutorialKey);
  if(!quiz || !quiz.questions || !quiz.questions.length) return alert('No quiz for this tutorial');
  const area = document.getElementById('quizArea'); area.innerHTML=''; const qns = quiz.questions;
  const form = document.createElement('form');
  qns.forEach((q, idx)=>{
    const div = document.createElement('div'); div.className='card'; div.innerHTML = `<p><strong>Q${idx+1}:</strong> ${q.q}</p>`;
    q.options.forEach((opt,i)=>{
      const id = 'q'+idx+'o'+i;
      div.innerHTML += `<label><input type="radio" name="q${idx}" value="${i}" /> ${opt}</label><br/>`;
    });
    form.appendChild(div);
  });
  const submit = document.createElement('button'); submit.textContent='Submit'; submit.className='btn'; form.appendChild(submit);
  form.addEventListener('submit', (e)=>{ e.preventDefault(); let score=0; qns.forEach((q,idx)=>{ const v = form['q'+idx].value; if(String(q.answer) === String(v)) score++; }); const pass = (score / qns.length) >= 0.7; area.innerHTML = `<h3>Score: ${score} / ${qns.length} — ${pass ? 'PASS' : 'FAIL'}</h3>`; if(pass){ const certHtml = `<html><body><h1>Fixmos Certificate</h1><p>Tutorial: ${tutorialKey}</p><p>Date: ${new Date().toLocaleDateString()}</p></body></html>`; const w = window.open('','_blank'); w.document.write(certHtml); w.document.close(); setTimeout(()=>w.print(),400); } });
  area.appendChild(form);
}

document.addEventListener('click', (e)=>{ if(e.target && e.target.matches('[data-take-quiz]')){ const key = e.target.getAttribute('data-take-quiz'); takeQuizFor(key); } });