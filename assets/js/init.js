/* USER UI */
function updateUserUI(){
  const name = state.user.name || 'مدير النظام';
  const role = state.user.role || 'مدير النظام';
  const letter = (name.replace('أ.','').trim()[0]) || 'م';
  if($('#side-user-name')) $('#side-user-name').textContent = name;
  if($('#side-user-role')) $('#side-user-role').textContent = role;
  if($('#side-user-avatar')) $('#side-user-avatar').textContent = letter;
  if($('#menu-user-name')) $('#menu-user-name').textContent = name;
  if($('#menu-user-role')) $('#menu-user-role').textContent = role;
  if($('#top-avatar')) $('#top-avatar').textContent = letter;
  if($('#greet-name')) $('#greet-name').textContent = name;
}

/* LOGIN */
const ROLE_PROFILES = {
  'مدير النظام': { name:'أ. سمية الحكيمي', email:'admin@cpcs.ye' },
  'مشرفة الدعم': { name:'أ. أمل الشرعبي', email:'support@cpcs.ye' }
};
function selectRole(role, btn){
  selectedRole = role;
  $$('.role-opt').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  const emailEl = $('#login-email');
  if(emailEl && ROLE_PROFILES[role]) emailEl.value = ROLE_PROFILES[role].email;
}
function togglePass(){
  passVisible = !passVisible;
  const inp = $('#login-pass');
  inp.type = passVisible ? 'text' : 'password';
  const btn = $('#pass-toggle-btn');
  btn.innerHTML = ic(passVisible ? 'eyeOff' : 'eye');
}
function forgotPass(){
  toast('يرجى التواصل مع مسؤول النظام لإعادة تعيين كلمة المرور','info');
}
function showLoginError(msg){
  $('#login-error-text').textContent = msg;
  $('#login-error').classList.add('show');
  const card = $('#login-card');
  card.classList.remove('shake');
  void card.offsetWidth;
  card.classList.add('shake');
}
function handleLogin(e){
  e.preventDefault();
  const email = $('#login-email').value.trim();
  const pass = $('#login-pass').value;
  $('#login-error').classList.remove('show');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    showLoginError('يرجى إدخال بريد إلكتروني صحيح.'); return;
  }
  if(!pass || pass.length < 4){
    showLoginError('كلمة المرور يجب أن تكون 4 أحرف على الأقل.'); return;
  }
  if(pass !== 'cpcs2025' && pass !== 'demo1234'){
    showLoginError('كلمة المرور غير صحيحة. جرّبي كلمة المرور التجريبية: cpcs2025'); return;
  }
  const btn = $('#login-submit-btn');
  btn.classList.add('loading'); btn.disabled = true;
  const profile = ROLE_PROFILES[selectedRole] || ROLE_PROFILES['مدير النظام'];
  state.user = { name: profile.name, role: selectedRole, email };
  persist();
  setTimeout(()=>{
    btn.classList.remove('loading'); btn.disabled = false;
    sessionStorage.setItem('cpcs_session','1');
    enterApp(true);
  }, 650);
}
function fillDemo(){
  selectedRole = 'مدير النظام';
  $$('.role-opt').forEach((b,i)=>b.classList.toggle('active', i===0));
  $('#login-email').value = 'admin@cpcs.ye';
  $('#login-pass').value = 'cpcs2025';
  $('#login-error').classList.remove('show');
  const btn = $('#login-submit-btn');
  btn.classList.add('loading'); btn.disabled = true;
  state.user = { name:'أ. سمية الحكيمي', role:'مدير النظام', email:'admin@cpcs.ye' };
  persist();
  setTimeout(()=>{
    btn.classList.remove('loading'); btn.disabled = false;
    sessionStorage.setItem('cpcs_session','1');
    enterApp(true);
  }, 550);
}
function enterApp(animate){
  $('#login-view').style.display = 'none';
  $('#app-shell').style.display = 'flex';
  document.body.classList.add('app-ready');
  updateUserUI();
  applyBrandImages();
  hydrateIcons();
  renderAll();
  renderNotifs();
  renderHealth();
  startClock();
  if($('#anon-toggle')) $('#anon-toggle').checked = state.anon;
  renderChat();
  navigate(currentView || 'home');
  if(animate) toast('مرحباً ' + state.user.name + ' — تم تسجيل الدخول بنجاح','success');
  checkBotSeen();
}
function askLogout(){
  askConfirm('تسجيل الخروج','هل تريدين تسجيل الخروج من لوحة الإدارة؟ سيتم إغلاق الجلسة الحالية.', 'تسجيل الخروج', ()=>{
    sessionStorage.removeItem('cpcs_session');
    closeBot();
    $('#app-shell').style.display = 'none';
    $('#login-view').style.display = 'grid';
    document.body.classList.remove('app-ready');
    $('#login-pass').value = '';
    toast('تم تسجيل الخروج بنجاح','info');
  }, true);
}

/* GLOBAL EVENTS */
document.addEventListener('click', (e)=>{
  if(!e.target.closest('.notif-wrap')) $('#notif-panel')?.classList.remove('open');
  if(!e.target.closest('.user-wrap')) $('#user-menu')?.classList.remove('open');
});
document.addEventListener('keydown', (e)=>{
  if((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k'){
    e.preventDefault();
    if(sessionStorage.getItem('cpcs_session')) openCmdk();
    return;
  }
  if(e.key==='Escape'){
    if($('#cmdk-backdrop')?.classList.contains('open')){ closeCmdk(); return; }
    if($('#modal-backdrop')?.classList.contains('open')){ closeModal(); return; }
    if($('#case-drawer')?.classList.contains('open')){ closeCaseDrawer(); return; }
    if($('#notif-panel')?.classList.contains('open') || $('#user-menu')?.classList.contains('open')){ closeMenus(); return; }
    if($('#bot-widget')?.classList.contains('open')){ closeBot(); return; }
  }
  if($('#cmdk-backdrop')?.classList.contains('open')){
    if(e.key==='ArrowDown'){ e.preventDefault(); cmdkIndex = Math.min(cmdkFiltered.length-1, cmdkIndex+1); setCmdkIndex(cmdkIndex); const el=$(`.cmdk-item[data-idx="${cmdkIndex}"]`); if(el) el.scrollIntoView({block:'nearest'}); }
    if(e.key==='ArrowUp'){ e.preventDefault(); cmdkIndex = Math.max(0, cmdkIndex-1); setCmdkIndex(cmdkIndex); const el=$(`.cmdk-item[data-idx="${cmdkIndex}"]`); if(el) el.scrollIntoView({block:'nearest'}); }
    if(e.key==='Enter'){ e.preventDefault(); runCmdkSelected(); }
  }
});

/* INIT */
function initApp(){
  hydrateIcons();
  loadState();
  applyBrandImages();
  updateImagePreviews();
  updateUserUI();
  renderChat();
  if($('#anon-toggle')) $('#anon-toggle').checked = state.anon;
  checkBotSeen();

  syncAiForm();
  renderDialectChips();

  if(sessionStorage.getItem('cpcs_session')==='1'){
    enterApp(false);
  } else {
    $('#login-view').style.display = 'grid';
    $('#app-shell').style.display = 'none';
    document.body.classList.remove('app-ready');
  }
}
document.addEventListener('DOMContentLoaded', initApp);