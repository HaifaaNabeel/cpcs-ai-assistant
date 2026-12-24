/* CHAT / BOT */
function checkBotSeen(){
  const seen = localStorage.getItem('cpcs_bot_seen');
  const badge = $('#fab-badge');
  if(badge) badge.style.display = seen ? 'none' : 'flex';
}
function markBotSeen(){
  localStorage.setItem('cpcs_bot_seen','1');
  const badge = $('#fab-badge');
  if(badge) badge.style.display = 'none';
}
function toggleBot(){
  const w = $('#bot-widget'), f = $('#bot-fab');
  if(!w) return;
  const willOpen = !w.classList.contains('open');
  w.classList.toggle('open', willOpen);
  if(willOpen){
    markBotSeen();
    scrollChat();
    setTimeout(()=>{ const inp=$('#chat-input'); if(inp) inp.focus(); }, 220);
  }
}
function openBot(){
  const w = $('#bot-widget');
  if(w && !w.classList.contains('open')) toggleBot();
}
function closeBot(){
  const w = $('#bot-widget');
  if(w) w.classList.remove('open');
}
function scrollChat(){
  const c = $('#chat-messages');
  if(c) c.scrollTop = c.scrollHeight;
}
function toggleAnon(on){
  state.anon = on;
  persist();
  toast(on?'تم تفعيل الوضع المجهول (إخفاء الهوية)':'تم إيقاف الوضع المجهول — ستظهر الرسائل كمستخدمة مسجلة', on?'success':'info');
}
function chatWelcomeHTML(){
  return `<div class="bot-welcome">
    <span class="welcome-robot brand-img-wrap"><img data-brand-img="robot" data-default="assets/images/robot.png" alt="مساعد CPCS"><svg class="brand-fallback"><use href="#robot-fallback"/></svg></span>
    <strong>مساعد مناصرة 2 الرقمي</strong>
    <p>مرحباً بكِ، أنا هنا لتقديم إرشادات أولية ودعم تقني ونفسي وقانوني بسرية تامة. يمكنكِ اختيار موضوع من الأسفل أو كتابة استفسارك بالعربية أو اللهجة اليمنية.</p>
    <div class="welcome-tags">
      <span>${ic('shield')} مجهول الهوية</span>
      <span>${ic('message')} عربي + يمني</span>
      <span>${ic('bot')} رد فوري</span>
    </div>
  </div>`;
}
function msgEl(m){
  const div = document.createElement('div');
  div.className = 'msg ' + (m.role==='user'?'user':'bot');
  if(m.role==='user'){
    div.innerHTML = `<div>${esc(m.text||'')}</div><span class="msg-meta">${esc(m.meta||'')}</span>`;
    return div;
  }
  let content = m.rawHtml ? m.rawHtml : formatAnswer(m.text||'');
  let html = `<div>${content}</div><span class="msg-meta">${esc(m.meta||'إرشاد أولي • CPCS')}</span>`;
  if(!m.noFeedback){
    html += `<div class="msg-actions">
      <button class="fb-btn ${m.feedback==='up'?'active':''}" onclick="setChatFeedback('${m.id}','up',this)" title="مفيد">👍</button>
      <button class="fb-btn ${m.feedback==='down'?'active':''}" onclick="setChatFeedback('${m.id}','down',this)" title="غير مفيد">👎</button>
      ${m.supportBtn && !m.supportRequested ? `<button class="fb-link" onclick="requestSupport('${m.id}',this)">${ic('headset')} تحويل لفريق الدعم</button>`:''}
      ${m.supportRequested ? `<span class="fb-link done">${ic('check')} تم تحويل الطلب لفريق الدعم</span>`:''}
    </div>`;
  }
  div.innerHTML = html;
  hydrateIcons(div);
  return div;
}
function renderChat(){
  const box = $('#chat-messages');
  if(!box) return;
  box.innerHTML = chatWelcomeHTML();
  state.chat.forEach(m=>box.appendChild(msgEl(m)));
  applyBrandImages(box);
  scrollChat();
}
function appendChatMessage(m){
  const box = $('#chat-messages');
  if(!box) return;
  box.appendChild(msgEl(m));
  scrollChat();
}
function appendTyping(){
  const box = $('#chat-messages');
  const d = document.createElement('div');
  d.className = 'msg bot';
  d.innerHTML = `<div class="typing"><span></span><span></span><span></span></div>`;
  box.appendChild(d);
  scrollChat();
  return d;
}
function pushUserMsg(text){
  const meta = state.anon ? 'مجهول الهوية 🔒' : 'مستخدمة مسجلة';
  const m = {id:uid('u'), role:'user', text, meta};
  state.chat.push(m);
  persist();
  appendChatMessage(m);
}
function pushBotMsg(m){
  state.chat.push(m);
  persist();
  appendChatMessage(m);
}
function bumpChat(){
  state.dynamicChats++;
  persist();
  const rd = RANGE_DATA[state.range];
  const el = $('#kpi-chats-val');
  if(el){
    const total = rd.chats + state.dynamicChats;
    el.textContent = total.toLocaleString('en-US');
    el.dataset.val = total;
  }
}
function sendQuick(text){
  const inp = $('#chat-input');
  if(inp) inp.value = text;
  sendMessage();
}
function sendMessage(){
  const input = $('#chat-input');
  if(!input) return;
  const text = input.value.trim();
  if(!text) return;
  input.value = '';
  pushUserMsg(text);
  bumpChat();
  if(chatFlow){
    handleFlowText(text);
    return;
  }
  const typing = appendTyping();
  setTimeout(()=>{
    typing.remove();
    const match = matchKbText(text);
    let msg;
    if(match){
      match.entry.hits = (match.entry.hits||0) + 1;
      persist();
      msg = { id:uid('b'), role:'bot', text: match.entry.answer, meta:`إرشاد أولي • ${match.entry.cat} • ${match.entry.id}`, cat:match.entry.cat, supportBtn:true, feedback:null };
      addRecentChat({
        subject: match.entry.cat, channel:'المساعد الذكي', time: nowTime(), status:'إرشاد أولي', tone:'green', anon: state.anon
      });
    } else {
      msg = { id:uid('b'), role:'bot', text: DEFAULT_BOT_REPLY, meta:'المساعد الذكي • CPCS', cat:'استفسار عام', supportBtn:true, feedback:null };
      addRecentChat({ subject:'استفسار عام', channel:'المساعد الذكي', time: nowTime(), status:'رد افتراضي', tone:'gray', anon: state.anon });
    }
    pushBotMsg(msg);
    if(currentView==='knowledge') renderKbTable();
  }, 650);
}
function setChatFeedback(msgId, type, btn){
  const m = state.chat.find(x=>x.id===msgId);
  if(!m) return;
  m.feedback = (m.feedback===type) ? null : type;
  persist();
  const actions = btn.closest('.msg-actions');
  if(actions) actions.querySelectorAll('.fb-btn').forEach(b=>b.classList.remove('active'));
  if(m.feedback) btn.classList.add('active');
  toast(m.feedback ? 'شكراً لتقييمك — يساعدنا في تحسين الإرشادات' : 'تم إلغاء التقييم', 'info');
}
function requestSupport(msgId, btn){
  const m = state.chat.find(x=>x.id===msgId);
  if(!m) return;
  m.supportRequested = true;
  persist();
  if(btn){
    btn.classList.add('done');
    btn.disabled = true;
    btn.innerHTML = `${ic('check')} تم إرسال الطلب لفريق الدعم`;
    hydrateIcons(btn);
  }
  pushBotMsg({
    id: uid('b'), role:'bot', noFeedback:true,
    text:'تم تسجيل طلب تواصل من فريق الدعم الفني والقانوني بسرية تامة. ستتواصل معكِ المشرفة المختصة في أقرب وقت عبر القناة التي اخترتِها دون كشف هويتك إن رغبتِ.',
    meta:'فريق الدعم • مناصرة 2'
  });
  addRecentChat({ subject:'طلب تحويل لفريق الدعم', channel:'المساعد الذكي', time: nowTime(), status:'قيد التواصل', tone:'amber', anon: state.anon });
  pushActivity('🎧','amber','طلب دعم من المساعد الذكي','تحويل لفريق الدعم • بسرية');
  pushNotif({ic:'headset', tone:'amber', title:'طلب دعم جديد من المساعد', sub:'تحويل لفريق الدعم الفني/القانوني', view:'cases'});
  addLog('طلب تحويل لفريق الدعم من المساعد الذكي', 'info');
  toast('تم تحويل الطلب إلى فريق الدعم','success');
}

/* REPORT FLOW IN CHAT */
function flowButtons(options){
  return `<div class="flow-choices">${options.map(o=>`<button class="flow-chip" onclick="flowChoose('${esc(o)}')">${esc(o)}</button>`).join('')}</div>`;
}
function startReportFlow(){
  openBot();
  setTimeout(()=>{
    pushUserMsg('أرغب بتسجيل بلاغ مجهول');
    bumpChat();
    chatFlow = { step:'type', data:{ channel:'المساعد الذكي', anonymous:true } };
    pushBotMsg({
      id: uid('b'), role:'bot', noFeedback:true,
      rawHtml:`تمام، سنسجّل بلاغاً <strong>مجهول الهوية</strong> بسرية تامة ولا نطلب أي بيانات شخصية.<br>أولاً، ما نوع الانتهاك الذي تعرضتِ له؟${flowButtons(['تشهير وتحريض','تهديد وابتزاز','اختراق حسابات','تحرش رقمي','أخرى'])}`,
      meta:'إجراء آمن • تسجيل بلاغ'
    });
  }, 180);
}
function flowChoose(val){
  pushUserMsg(val);
  bumpChat();
  advanceFlow(val);
}
function handleFlowText(text){
  if(!chatFlow) return;
  if(chatFlow.step==='type'){
    const opts = ['تشهير وتحريض','تهديد وابتزاز','اختراق حسابات','تحرش رقمي','أخرى'];
    const norm = normAr(text);
    const found = opts.find(o=>normAr(o)===norm || norm.includes(normAr(o)));
    if(found){ advanceFlow(found); }
    else {
      pushBotMsg({id:uid('b'), role:'bot', noFeedback:true, rawHtml:`يرجى اختيار نوع الانتهاك من الأزرار التالية:${flowButtons(opts)}`, meta:'إجراء آمن • تسجيل بلاغ'});
    }
    return;
  }
  if(chatFlow.step==='district'){
    const opts = ['صالة','المدينة','التربة','المعافر','موزع','أخرى'];
    const norm = normAr(text);
    const found = opts.find(o=>normAr(o)===norm || norm.includes(normAr(o)));
    if(found){ advanceFlow(found); }
    else {
      pushBotMsg({id:uid('b'), role:'bot', noFeedback:true, rawHtml:`يرجى اختيار المديرية من الأزرار التالية:${flowButtons(opts)}`, meta:'إجراء آمن • تسجيل بلاغ'});
    }
    return;
  }
  if(chatFlow.step==='desc'){
    if(text.length < 4){
      pushBotMsg({id:uid('b'), role:'bot', noFeedback:true, text:'يرجى كتابة وصف مختصر للحالة (4 أحرف على الأقل) دون أي بيانات شخصية.', meta:'إجراء آمن • تسجيل بلاغ'});
      return;
    }
    const data = chatFlow.data;
    const severity = data.type==='تهديد وابتزاز' || data.type==='اختراق حسابات' ? 'high' : (data.type==='تشهير وتحريض' ? 'medium' : 'medium');
    const c = createCase({
      type: data.type, district: data.district, channel:'المساعد الذكي',
      anonymous:true, severity, desc:text, source:'bot'
    });
    chatFlow = null;
    pushBotMsg({
      id: uid('b'), role:'bot', noFeedback:true,
      rawHtml:`تم تسجيل بلاغكِ بنجاح برقم <strong style="color:var(--green-700);">${c.id}</strong> وبسرية تامة.<br>سيتولى فريق الحماية مراجعة الحالة وتقديم الإرشاد المناسب، ويمكنكِ متابعة التفاصيل من لوحة البلاغات.<br><button class="chat-inline-link" onclick="viewCaseFromChat('${c.id}')">${ic('external')} عرض البلاغ في لوحة الإدارة</button>`,
      meta:'تم التسجيل • CPCS'
    });
    toast(`تم تسجيل البلاغ ${c.id} بنجاح`,'success');
  }
}
function advanceFlow(val){
  if(!chatFlow) return;
  if(chatFlow.step==='type'){
    chatFlow.data.type = val;
    chatFlow.step = 'district';
    pushBotMsg({
      id: uid('b'), role:'bot', noFeedback:true,
      rawHtml:`شكراً لكِ. في أي مديرية بمحافظة تعز حدث ذلك؟${flowButtons(['صالة','المدينة','التربة','المعافر','موزع','أخرى'])}`,
      meta:'إجراء آمن • تسجيل بلاغ'
    });
    return;
  }
  if(chatFlow.step==='district'){
    chatFlow.data.district = val;
    chatFlow.step = 'desc';
    pushBotMsg({
      id: uid('b'), role:'bot', noFeedback:true,
      text:'أخيراً، اكتبي وصفاً مختصراً لما حدث (بدون أسماء أو أرقام هوية إن أردتِ). سيتم حفظه بشكل مشفر ولا يظهر إلا لفريق الحماية.',
      meta:'إجراء آمن • تسجيل بلاغ'
    });
    return;
  }
}
function viewCaseFromChat(id){
  closeBot();
  casesFilter.q=''; casesFilter.status='all'; casesFilter.type='all'; casesFilter.district='all';
  navigate('cases');
  setTimeout(()=>openCaseDrawer(id), 220);
}
function clearChatAsk(){
  askConfirm('بدء محادثة جديدة','هل تريدين مسح سجل المحادثة الحالية والبدء من جديد؟', 'مسح المحادثة', ()=>{
    state.chat = [];
    chatFlow = null;
    persist();
    renderChat();
    toast('تم بدء محادثة جديدة','success');
  }, true);
}

/* RECENT CHATS HELPER */
function addRecentChat({subject, channel, time, status, tone, anon}){
  const ref = '#CH-' + (state.nextChatRef++);
  state.recentChats.unshift({ref, subject, channel, time: time||nowTime(), status, tone:tone||'green', anon: !!anon});
  if(state.recentChats.length>12) state.recentChats.length=12;
  persist();
  if(currentView==='home') renderRecentChats();
}