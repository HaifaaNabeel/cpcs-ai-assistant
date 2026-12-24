/* USER UI */
function updateUserUI(){
  const name = state.user.name || 'مدير النظام';
  const role = state.user.role || 'مدير النظام';
  const letter = (name.replace('أ.','').trim()[0]) || 'م';
  const elSideName = $('#side-user-name');
  if(elSideName) elSideName.textContent = name;
  const elSideRole = $('#side-user-role');
  if(elSideRole) elSideRole.textContent = role;
  const elSideAvatar = $('#side-user-avatar');
  if(elSideAvatar) elSideAvatar.textContent = letter;
  const elMenuName = $('#menu-user-name');
  if(elMenuName) elMenuName.textContent = name;
  const elMenuRole = $('#menu-user-role');
  if(elMenuRole) elMenuRole.textContent = role;
  const elTopAvatar = $('#top-avatar');
  if(elTopAvatar) elTopAvatar.textContent = letter;
  const elGreetName = $('#greet-name');
  if(elGreetName) elGreetName.textContent = name;
}

/* LOGIN */
const ROLE_PROFILES = {
  'مدير النظام': { name:'أ. أحلام عبدالله', email:'admin@cpcs.ye' },
  'مشرفة الدعم': { name:'أ. محمد عبدالرحمن', email:'support@cpcs.ye' }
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
  if(!inp) return;
  inp.type = passVisible ? 'text' : 'password';
  const btn = $('#pass-toggle-btn');
  if(btn) btn.innerHTML = ic(passVisible ? 'eyeOff' : 'eye');
}
function forgotPass(){
  toast('يرجى التواصل مع مسؤول النظام لإعادة تعيين كلمة المرور','info');
}
function showLoginError(msg){
  const errText = $('#login-error-text');
  if(errText) errText.textContent = msg;
  const errBox = $('#login-error');
  if(errBox) errBox.classList.add('show');
  const card = $('#login-card');
  if(card){
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }
}
function handleLogin(e){
  e.preventDefault();
  const emailEl = $('#login-email');
  const passEl = $('#login-pass');
  const btn = $('#login-submit-btn');
  const errBox = $('#login-error');
  if(errBox) errBox.classList.remove('show');
  if(!emailEl || !passEl || !btn) return;

  const email = emailEl.value.trim();
  const pass = passEl.value;

  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    showLoginError('يرجى إدخال بريد إلكتروني صحيح.'); return;
  }
  if(!pass || pass.length < 4){
    showLoginError('كلمة المرور يجب أن تكون 4 أحرف على الأقل.'); return;
  }
  if(pass !== 'cpcs2025' && pass !== 'demo1234'){
    showLoginError('كلمة المرور غير صحيحة. جرّبي كلمة المرور التجريبية: cpcs2025'); return;
  }

  btn.classList.add('loading');
  btn.disabled = true;

  const profile = ROLE_PROFILES[selectedRole] || ROLE_PROFILES['مدير النظام'];
  state.user = { name: profile.name, role: selectedRole, email };

  try{ persist(); }catch(e){ console.warn('persist failed', e); }

  setTimeout(()=>{
    try{
      btn.classList.remove('loading');
      btn.disabled = false;
      sessionStorage.setItem('cpcs_session','1');
      enterApp(true);
    }catch(err){
      console.error('Login callback error:', err);
      btn.classList.remove('loading');
      btn.disabled = false;
      showLoginError('حدث خطأ أثناء تسجيل الدخول، يرجى المحاولة مرة أخرى.');
    }
  }, 650);
}
function fillDemo(){
  const emailEl = $('#login-email');
  const passEl = $('#login-pass');
  const btn = $('#login-submit-btn');
  if(!emailEl || !passEl || !btn) return;

  selectedRole = 'مدير النظام';
  $$('.role-opt').forEach((b,i)=>b.classList.toggle('active', i===0));
  emailEl.value = 'admin@cpcs.ye';
  passEl.value = 'cpcs2025';

  const errBox = $('#login-error');
  if(errBox) errBox.classList.remove('show');

  btn.classList.add('loading');
  btn.disabled = true;

  state.user = { name:'أ. أحلام عبدالله', role:'مدير النظام', email:'admin@cpcs.ye' };
  try{ persist(); }catch(e){ console.warn('persist failed', e); }

  setTimeout(()=>{
    try{
      btn.classList.remove('loading');
      btn.disabled = false;
      sessionStorage.setItem('cpcs_session','1');
      enterApp(true);
    }catch(err){
      console.error('fillDemo callback error:', err);
      btn.classList.remove('loading');
      btn.disabled = false;
    }
  }, 550);
}
function enterApp(animate){
  const loginView = $('#login-view');
  const appShell = $('#app-shell');
  if(!loginView || !appShell) return;

  try{
    loginView.style.display = 'none';
    appShell.style.display = 'flex';
    document.body.classList.add('app-ready');
    updateUserUI();
    applyBrandImages();
    hydrateIcons();
    renderAll();
    renderNotifs();
    renderHealth();
    startClock();
    const anonToggle = $('#anon-toggle');
    if(anonToggle) anonToggle.checked = state.anon;
    renderChat();
    navigate(currentView || 'home');
    if(animate){
      toast('مرحباً ' + state.user.name + ' — تم تسجيل الدخول بنجاح','success');
    }
    checkBotSeen();
  }catch(err){
    console.error('enterApp error:', err);
    toast('حدث خطأ أثناء تحميل اللوحة، يرجى تحديث الصفحة','error');
  }
}
function askLogout(){
  askConfirm('تسجيل الخروج','هل تريدين تسجيل الخروج من لوحة الإدارة؟ سيتم إغلاق الجلسة الحالية.', 'تسجيل الخروج', ()=>{
    try{
      sessionStorage.removeItem('cpcs_session');
      closeBot();
      const appShell = $('#app-shell');
      const loginView = $('#login-view');
      if(appShell) appShell.style.display = 'none';
      if(loginView) loginView.style.display = 'grid';
      document.body.classList.remove('app-ready');
      const passEl = $('#login-pass');
      if(passEl) passEl.value = '';
      toast('تم تسجيل الخروج بنجاح','info');
    }catch(err){
      console.error('logout error:', err);
      toast('حدث خطأ أثناء تسجيل الخروج','error');
    }
  }, true);
}

/* GLOBAL EVENTS */
document.addEventListener('click', (e)=>{
  try{
    if(!e.target.closest('.notif-wrap')) $('#notif-panel')?.classList.remove('open');
    if(!e.target.closest('.user-wrap')) $('#user-menu')?.classList.remove('open');
  }catch(err){ console.warn(err); }
});
document.addEventListener('keydown', (e)=>{
  try{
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
  }catch(err){ console.warn(err); }
});

/* INIT */
function initApp(){
  try{
    hydrateIcons();
    loadState();
    applyBrandImages();
    updateImagePreviews();
    updateUserUI();
    renderChat();
    const anonToggle = $('#anon-toggle');
    if(anonToggle) anonToggle.checked = state.anon;
    checkBotSeen();

    syncAiForm();
    renderDialectChips();

    if(sessionStorage.getItem('cpcs_session')==='1'){
      enterApp(false);
    } else {
      const loginView = $('#login-view');
      const appShell = $('#app-shell');
      if(loginView) loginView.style.display = 'grid';
      if(appShell) appShell.style.display = 'none';
      document.body.classList.remove('app-ready');
    }
  }catch(err){
    console.error('initApp error:', err);
    const loginView = $('#login-view');
    const appShell = $('#app-shell');
    if(loginView) loginView.style.display = 'grid';
    if(appShell) appShell.style.display = 'none';
  }
}
document.addEventListener('DOMContentLoaded', initApp);