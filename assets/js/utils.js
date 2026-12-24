const $ = (s, r=document)=>r.querySelector(s);
const $$ = (s, r=document)=>[...r.querySelectorAll(s)];
const uid = (p='id')=>p+Math.random().toString(36).slice(2,9);
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function normAr(s){
  return String(s||'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ًٌٍَُِّْ]/g,'').toLowerCase();
}
function nowTime(){
  return new Date().toLocaleTimeString('ar-EG-u-nu-latn',{hour:'2-digit',minute:'2-digit'});
}
function todayShort(){
  return new Date().toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'});
}
function formatAnswer(text){
  let s = esc(text||'');
  s = s.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
  s = s.replace(/\n/g,'<br>');
  return s;
}
function toast(msg, type='info'){
  const c = $('#toast-container');
  const icons = {success:'check', info:'sparkles', warn:'alert', error:'x'};
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = `<span class="t-ic">${ic(icons[type]||'sparkles')}</span><span>${esc(msg)}</span>`;
  c.appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity .3s';setTimeout(()=>t.remove(),320);}, 2900);
}
function animateCount(el, to, suffix=''){
  if(!el) return;
  const from = parseInt(el.dataset.val||'0',10)||0;
  if(from === to){ el.textContent = to.toLocaleString('en-US') + suffix; return; }
  el.dataset.val = to;
  const dur = 550, start = performance.now();
  function tick(now){
    const p = Math.min(1,(now-start)/dur);
    const e = 1-Math.pow(1-p,3);
    el.textContent = Math.round(from + (to-from)*e).toLocaleString('en-US') + suffix;
    if(p<1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}