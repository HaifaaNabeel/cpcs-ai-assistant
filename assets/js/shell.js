/* SHELL NAVIGATION */
const PAGE_META = {
  home:['الرئيسية','لوحة الرصد والمؤشرات — مشروع مناصرة 2'],
  cases:['البلاغات والحالات','إدارة بلاغات العنف الرقمي ومتابعة الإحالات'],
  assistants:['إدارة المساعدين','تهيئة شخصيات المساعدين وتخصصاتهم وقنواتهم'],
  knowledge:['قاعدة المعرفة','إدارة الإرشادات القانونية والنفسية والتقنية للمساعد'],
  integrations:['الربط والتكامل','ربط القنوات ومزودي الذكاء الاصطناعي ومفاتيح API'],
  settings:['الإعدادات','الهوية البصرية، الملف الشخصي، الخصوصية والإشعارات']
};
function navigate(view){
  if(!PAGE_META[view]) view = 'home';
  currentView = view;
  $$('.view-section, .view').forEach(v=>v.classList.remove('active'));
  const el = $('#view-'+view);
  if(el) el.classList.add('active');
  $$('.nav-item').forEach(b=>b.classList.toggle('active', b.dataset.view===view));
  $('#page-title').textContent = PAGE_META[view][0];
  $('#page-sub').textContent = PAGE_META[view][1];
  $('#sidebar').classList.remove('mobile-open');
  const overlay = $('#sidebar-overlay');
  if(overlay) overlay.classList.remove('open');
  renderView(view);
  window.scrollTo({top:0, behavior:'smooth'});
}
function renderView(view){
  if(view==='home') renderHome();
  else if(view==='cases') renderCasesPage();
  else if(view==='assistants') renderAssistants();
  else if(view==='knowledge') renderKnowledge();
  else if(view==='integrations') renderIntegrations();
  else if(view==='settings') renderSettings();
  hydrateIcons();
  applyBrandImages();
}
function toggleSidebar(){
  const shell = $('#app-shell');
  shell.classList.toggle('collapsed');
}
function toggleMobileSidebar(){
  const sidebar = $('#sidebar');
  const overlay = $('#sidebar-overlay');
  const isOpen = sidebar.classList.toggle('mobile-open');
  if(overlay){
    if(isOpen) overlay.classList.add('open');
    else overlay.classList.remove('open');
  }
}
function closeMenus(){
  $('#notif-panel').classList.remove('open');
  $('#user-menu').classList.remove('open');
}
function toggleNotifs(e){
  e.stopPropagation();
  $('#user-menu').classList.remove('open');
  $('#notif-panel').classList.toggle('open');
}
function toggleUserMenu(e){
  e.stopPropagation();
  $('#notif-panel').classList.remove('open');
  $('#user-menu').classList.toggle('open');
}
function startClock(){
  function update(){
    const d = new Date();
    const time = d.toLocaleTimeString('ar-EG-u-nu-latn',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
    const date = d.toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long', day:'numeric', month:'long', year:'numeric'});
    const clk = $('#live-clock');
    if(clk) clk.textContent = time;
    const gd = $('#greeting-date');
    if(gd) gd.textContent = date;
  }
  update();
  if(window.__clockTimer) clearInterval(window.__clockTimer);
  window.__clockTimer = setInterval(update, 1000);
}
function renderHealth(){
  const connected = ['whatsapp','facebook','web'].filter(k=>state.channels[k] && state.channels[k].connected).length;
  const hp = $('#health-pill'), ht = $('#health-text'), sp = $('#side-health');
  if(hp && ht){
    hp.className = 'health-pill' + (connected===3?'':(connected>=1?' warn':' danger'));
    ht.textContent = connected===3 ? 'جميع الأنظمة تعمل' : (connected>=1 ? 'بعض القنوات غير متصلة' : 'القنوات غير متصلة');
  }
  if(sp){
    sp.style.background = connected===3?'#22c55e':(connected>=1?'#f59e0b':'#ef4444');
  }
  if($('#kpi-channels-val')){
    const rd = RANGE_DATA[state.range];
    $('#kpi-channels-val').textContent = connected + ' / 3';
  }
}
function updateNavCounts(){
  if($('#nav-cases-count')) $('#nav-cases-count').textContent = state.cases.length;
  if($('#nav-kb-count')) $('#nav-kb-count').textContent = state.kb.length;
  if($('#nav-asst-count')) $('#nav-asst-count').textContent = state.assistants.length;
}
function renderAll(){
  updateNavCounts();
  renderHealth();
  renderNotifs();
  renderActivityFeed();
  renderLogs();
}