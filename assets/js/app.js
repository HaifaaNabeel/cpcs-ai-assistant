/* BRAND IMAGES */
function applyBrandImages(root=document){
  $$('img[data-brand-img]', root).forEach(img=>{
    const key = img.dataset.brandImg;
    const wrap = img.closest('.brand-img-wrap') || img.parentElement;
    const fb = wrap ? wrap.querySelector('.brand-fallback') : null;
    const custom = localStorage.getItem('cpcs_img_'+key);
    const src = custom || img.dataset.default || (key==='logo'?'assets/images/logo.png':'assets/images/robot.png');
    img.onload = ()=>{ img.style.display='block'; if(fb) fb.style.display='none'; if(wrap) wrap.classList.remove('img-failed'); };
    img.onerror = ()=>{ img.style.display='none'; if(fb) fb.style.display='block'; if(wrap) wrap.classList.add('img-failed'); };
    img.style.display='block';
    if(fb) fb.style.display='none';
    if(wrap) wrap.classList.remove('img-failed');
    img.src = src;
  });
}
function updateImagePreviews(){
  const ls = $('#img-status-logo'), rs = $('#img-status-robot');
  if(ls) ls.textContent = localStorage.getItem('cpcs_img_logo') ? 'صورة مخصصة محفوظة' : 'الصورة الافتراضية (logo.png)';
  if(rs) rs.textContent = localStorage.getItem('cpcs_img_robot') ? 'صورة مخصصة محفوظة' : 'الصورة الافتراضية (robot.png)';
  applyBrandImages();
}
function handleImageFile(kind, input){
  const file = input.files && input.files[0];
  if(!file) return;
  if(!file.type.startsWith('image/')){ toast('يرجى اختيار ملف صورة صالح','warn'); return; }
  const reader = new FileReader();
  reader.onload = e=>{
    const img = new Image();
    img.onload = ()=>{
      const max = 600;
      let w = img.width, h = img.height;
      const scale = Math.min(1, max/Math.max(w,h));
      w = Math.round(w*scale); h = Math.round(h*scale);
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,w,h);
      ctx.drawImage(img,0,0,w,h);
      let dataUrl;
      try{ dataUrl = canvas.toDataURL('image/png'); }catch(err){ toast('تعذر معالجة الصورة','error'); return; }
      try{
        localStorage.setItem('cpcs_img_'+kind, dataUrl);
      }catch(err){
        toast('حجم الصورة كبير جداً، جربي صورة أصغر','error'); return;
      }
      applyBrandImages();
      updateImagePreviews();
      toast(kind==='logo' ? 'تم تحديث شعار CPCS بنجاح' : 'تم تحديث صورة المساعد بنجاح','success');
      addLog('تحديث ' + (kind==='logo'?'شعار المنظمة':'صورة المساعد'), 'info');
      input.value = '';
    };
    img.onerror = ()=>{ toast('تعذر قراءة الصورة','error'); input.value=''; };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
function resetBrandImage(kind){
  localStorage.removeItem('cpcs_img_'+kind);
  applyBrandImages();
  updateImagePreviews();
  toast(kind==='logo' ? 'تمت استعادة الشعار الافتراضي' : 'تمت استعادة صورة المساعد الافتراضية','info');
  addLog('استعادة الصورة الافتراضية: ' + (kind==='logo'?'الشعار':'المساعد'), 'info');
}

/* MODALS / CONFIRM */
function showModal({title, body, footer, wide=false}){
  $('#modal-title').textContent = title || '';
  $('#modal-body').innerHTML = body || '';
  $('#modal-foot').innerHTML = footer || '';
  $('#modal-box').className = 'modal' + (wide?' wide':'');
  $('#modal-backdrop').classList.add('open');
  hydrateIcons($('#modal-body'));
  applyBrandImages($('#modal-body'));
  setTimeout(()=>{
    const first = $('#modal-body input:not([readonly]), #modal-body textarea, #modal-body select');
    if(first) first.focus();
  }, 140);
}
function closeModal(){
  $('#modal-backdrop').classList.remove('open');
  pendingConfirm = null;
}
function runPendingConfirm(){
  const fn = pendingConfirm;
  pendingConfirm = null;
  closeModal();
  if(fn) fn();
}
function askConfirm(title, text, confirmLabel, fn, danger=true){
  pendingConfirm = fn;
  pendingConfirmDanger = danger;
  showModal({
    title,
    body:`<div class="confirm-body"><div class="confirm-icon ${danger?'danger':''}">${danger?'!':'?'}</div><p>${esc(text)}</p></div>`,
    footer:`<button class="btn btn-ghost" onclick="closeModal()">إلغاء</button><button class="btn ${danger?'btn-danger':'btn-primary'}" onclick="runPendingConfirm()">${esc(confirmLabel)}</button>`
  });
}
function openImageModal(){
  showModal({
    title:'صور الهوية البصرية من جهازك',
    wide:true,
    body:`
      <p style="font-size:12.5px;color:#475569;line-height:1.8;margin-bottom:14px;">اختاري صورة الشعار الرسمي وصورة الروبوت المرفقة من جهازك، وسيتم حفظهما تلقائياً داخل المتصفح واستخدامهما في صفحة الدخول وزر المساعد ونافذة المحادثة وكل الواجهات.</p>
      <div class="upload-grid">
        <div class="upload-box">
          <div class="upload-preview"><span class="brand-img-wrap"><img data-brand-img="logo" data-default="assets/images/logo.png" alt="شعار CPCS"><svg class="brand-fallback"><use href="#logo-fallback"/></svg></span></div>
          <strong>شعار المنظمة</strong>
          <span>logo.png</span>
          <div class="upload-actions">
            <button class="btn btn-primary btn-sm" onclick="document.getElementById('file-logo').click()">${ic('upload')} اختيار صورة</button>
            <button class="btn btn-ghost btn-sm" onclick="resetBrandImage('logo')">افتراضي</button>
          </div>
        </div>
        <div class="upload-box">
          <div class="upload-preview"><span class="brand-img-wrap"><img data-brand-img="robot" data-default="assets/images/robot.png" alt="مساعد CPCS"><svg class="brand-fallback"><use href="#robot-fallback"/></svg></span></div>
          <strong>صورة المساعد الذكي</strong>
          <span>robot.png</span>
          <div class="upload-actions">
            <button class="btn btn-primary btn-sm" onclick="document.getElementById('file-robot').click()">${ic('upload')} اختيار صورة</button>
            <button class="btn btn-ghost btn-sm" onclick="resetBrandImage('robot')">افتراضي</button>
          </div>
        </div>
      </div>
      <div class="img-note">بديل أسرع: ضعي الملفين <span class="mono">logo.png</span> و <span class="mono">robot.png</span> بجانب ملف النظام مباشرة.</div>
    `,
    footer:`<button class="btn btn-primary" onclick="closeModal()">تم</button>`
  });
}