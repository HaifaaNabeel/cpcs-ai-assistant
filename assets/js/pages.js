/* RANGE & HOME DATA */
const RANGE_DATA = {
  today: {
    label:'اليوم',
    cases:24, chats:61, anon:44,
    deltas:{ cases:'▲ +12% عن أمس', chats:'دقة اللهجة اليمنية 91%', anon:'🔒 خصوصية 100%' },
    series:[{l:'6ص',v:1},{l:'9ص',v:4},{l:'12م',v:6},{l:'3م',v:5},{l:'6م',v:4},{l:'9م',v:4}]
  },
  '7d': {
    label:'7 أيام',
    cases:142, chats:384, anon:268,
    deltas:{ cases:'▲ +18% هذا الأسبوع', chats:'دقة اللهجة اليمنية 91%', anon:'🔒 حماية خصوصية 100%' },
    series:[{l:'الخميس',v:12},{l:'الجمعة',v:18},{l:'السبت',v:15},{l:'الأحد',v:22},{l:'الإثنين',v:28},{l:'الثلاثاء',v:25},{l:'الأربعاء',v:22}]
  },
  '30d': {
    label:'30 يوماً',
    cases:518, chats:1420, anon:960,
    deltas:{ cases:'▲ +24% عن الشهر الماضي', chats:'نمو 31%', anon:'🔒 96% بلاغات مجهولة' },
    series:[{l:'1',v:28},{l:'4',v:35},{l:'7',v:30},{l:'10',v:44},{l:'13',v:52},{l:'16',v:48},{l:'19',v:60},{l:'22',v:55},{l:'25',v:68},{l:'28',v:70}]
  }
};
function setRange(r){
  if(!RANGE_DATA[r]) return;
  state.range = r;
  $$('#range-switch button').forEach(b=>b.classList.toggle('active', b.dataset.range===r));
  const label = r==='today'?'اليوم':(r==='7d'?'آخر 7 أيام':'آخر 30 يوماً');
  const rl = $('#range-label-top'); if(rl) rl.textContent = label;
  renderHome();
}
function renderSpark(id, data, color){
  const el = document.getElementById(id);
  if(!el) return;
  const w=100,h=32,pad=4;
  const max = Math.max(...data,1), min = Math.min(...data,0);
  const range = Math.max(max-min,1);
  const pts = data.map((v,i)=>{
    const x = pad + (i*(w-pad*2))/Math.max(data.length-1,1);
    const y = h-pad - ((v-min)/range)*(h-pad*2);
    return [x,y];
  });
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for(let i=1;i<pts.length;i++) d += ` L ${pts[i][0]} ${pts[i][1]}`;
  const area = d + ` L ${pts[pts.length-1][0]} ${h-pad} L ${pts[0][0]} ${h-pad} Z`;
  el.innerHTML = `
    <defs><linearGradient id="sg-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    <path d="${area}" fill="url(#sg-${id})"/>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${pts[pts.length-1][0]}" cy="${pts[pts.length-1][1]}" r="2.8" fill="${color}"/>
  `;
}
function smoothPath(pts){
  if(pts.length<3) return 'M '+pts.map(p=>p.join(' ')).join(' L ');
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for(let i=0;i<pts.length-1;i++){
    const p0 = pts[i-1]||pts[i], p1 = pts[i], p2 = pts[i+1], p3 = pts[i+2]||p2;
    const c1x = p1[0]+(p2[0]-p0[0])/6, c1y = p1[1]+(p2[1]-p0[1])/6;
    const c2x = p2[0]-(p3[0]-p1[0])/6, c2y = p2[1]-(p3[1]-p1[1])/6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}
function renderAreaChart(series, label){
  const svg = $('#area-chart');
  if(!svg) return;
  const w=580,h=200,pl=42,pr=16,pt=18,pb=32;
  const maxRaw = Math.max(...series.map(s=>s.v),1);
  const max = Math.ceil(maxRaw*1.18/5)*5 || 5;
  const stepX = (w-pl-pr)/Math.max(series.length-1,1);
  const pts = series.map((s,i)=>[pl+i*stepX, h-pb-(s.v/max)*(h-pt-pb)]);
  let grid='';
  for(let i=0;i<=4;i++){
    const y = pt + i*(h-pt-pb)/4;
    const val = Math.round(max - i*max/4);
    grid += `<line x1="${pl}" y1="${y}" x2="${w-pr}" y2="${y}" stroke="#e7eeea" stroke-width="1" stroke-dasharray="3 4"/>`;
    grid += `<text x="${pl-9}" y="${y+4}" font-size="10" fill="#94a3b8" text-anchor="end" font-family="IBM Plex Sans Arabic, sans-serif">${val}</text>`;
  }
  const line = smoothPath(pts);
  const baseY = h-pb;
  const area = line + ` L ${pts[pts.length-1][0]} ${baseY} L ${pts[0][0]} ${baseY} Z`;
  let pointsHtml='';
  pts.forEach((p,i)=>{
    const showLabel = series.length<=8 || i%2===0;
    if(showLabel){
      pointsHtml += `<text x="${p[0]}" y="${h-8}" font-size="${series.length>8?9:10}" fill="#64748b" text-anchor="middle" font-family="IBM Plex Sans Arabic, sans-serif" font-weight="700">${esc(series[i].l)}</text>`;
    }
    pointsHtml += `<g class="pt-group" data-i="${i}">
      <circle class="pt-hit" cx="${p[0]}" cy="${p[1]}" r="16" fill="transparent" style="cursor:pointer"/>
      <circle class="pt-dot" cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff" stroke="#009640" stroke-width="3"/>
    </g>`;
  });
  svg.innerHTML = `
    <defs>
      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#22c55e" stop-opacity=".32"/>
        <stop offset="100%" stop-color="#22c55e" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${grid}
    <line id="chart-guide" x1="0" y1="${pt}" x2="0" y2="${baseY}" stroke="#009640" stroke-width="1.5" stroke-dasharray="4 4" opacity="0"/>
    <path d="${area}" fill="url(#areaGrad)"/>
    <path id="area-line" d="${line}" fill="none" stroke="#009640" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${pointsHtml}
  `;
  const lineEl = $('#area-line');
  if(lineEl && lineEl.getTotalLength){
    const len = lineEl.getTotalLength();
    lineEl.style.strokeDasharray = len;
    lineEl.style.strokeDashoffset = len;
    requestAnimationFrame(()=>{
      lineEl.style.transition = 'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)';
      lineEl.style.strokeDashoffset = 0;
    });
  }
  const tooltip = $('#chart-tooltip');
  const guide = $('#chart-guide');
  svg.querySelectorAll('.pt-group').forEach(g=>{
    const i = parseInt(g.dataset.i,10);
    const p = pts[i];
    const enter = ()=>{
      g.querySelector('.pt-dot').setAttribute('r','7');
      if(guide){ guide.setAttribute('x1',p[0]); guide.setAttribute('x2',p[0]); guide.setAttribute('opacity','1'); }
      if(tooltip){
        const leftPct = (p[0]/w)*100;
        const topPct = (p[1]/h)*100;
        tooltip.style.left = leftPct + '%';
        tooltip.style.top = topPct + '%';
        tooltip.innerHTML = `${esc(series[i].l)}<br><b>${series[i].v} حالة</b>`;
        tooltip.classList.add('show');
      }
    };
    const leave = ()=>{
      g.querySelector('.pt-dot').setAttribute('r','5');
      if(guide) guide.setAttribute('opacity','0');
      if(tooltip) tooltip.classList.remove('show');
    };
    g.addEventListener('mouseenter', enter);
    g.addEventListener('mouseleave', leave);
    g.addEventListener('click', ()=>{ enter(); setTimeout(leave, 1400); });
  });
}
function getDonutSegments(total){
  const defs = [
    {cat:'تشهير وتحريض', pct:40, color:'#009640'},
    {cat:'تهديد وابتزاز', pct:25, color:'#0ea5e9'},
    {cat:'اختراق حسابات', pct:20, color:'#f59e0b'},
    {cat:'أخرى', pct:15, color:'#94a3b8'}
  ];
  let sum = 0;
  return defs.map((d,i)=>{
    let count = i===defs.length-1 ? total - sum : Math.round(total*d.pct/100);
    sum += count;
    return {...d, count};
  });
}
function renderDonut(total){
  const wrap = $('#donut-layout');
  if(!wrap) return;
  donutSegments = getDonutSegments(total);
  const r=62, cx=84, cy=84, sw=20, circ=2*Math.PI*r;
  let offset=0, segs='';
  donutSegments.forEach((s,i)=>{
    const len = (s.pct/100)*circ;
    segs += `<circle class="donut-seg" data-i="${i}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${sw}" stroke-dasharray="${Math.max(len-3,1)} ${circ-len+3}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" stroke-linecap="round"/>`;
    offset += len;
  });
  wrap.innerHTML = `
    <svg class="donut-svg" viewBox="0 0 168 168">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eef2ef" stroke-width="${sw}"/>
      ${segs}
      <text id="donut-val" x="${cx}" y="${cy-2}" text-anchor="middle" font-size="24" font-weight="900" fill="#13221a" font-family="Tajawal, sans-serif">${total}</text>
      <text id="donut-lbl" x="${cx}" y="${cy+15}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#64748b" font-family="IBM Plex Sans Arabic, sans-serif">إجمالي الحالات</text>
    </svg>
    <div class="donut-legend" id="donut-legend">
      ${donutSegments.map((s,i)=>`
        <div class="dl-item" data-i="${i}">
          <span class="dl-dot" style="background:${s.color}"></span>
          <span class="dl-label">${s.cat}</span>
          <span class="dl-val">${s.count} <span style="color:#94a3b8;font-weight:600;font-size:10.5px;">(${s.pct}%)</span></span>
        </div>`).join('')}
    </div>
  `;
  wrap.querySelectorAll('.donut-seg').forEach(el=>{
    const i = parseInt(el.dataset.i,10);
    el.addEventListener('mouseenter', ()=>highlightDonut(i));
    el.addEventListener('mouseleave', ()=>resetDonut());
    el.addEventListener('click', ()=>filterCasesByType(donutSegments[i].cat));
  });
  wrap.querySelectorAll('.dl-item').forEach(el=>{
    const i = parseInt(el.dataset.i,10);
    el.addEventListener('mouseenter', ()=>highlightDonut(i));
    el.addEventListener('mouseleave', ()=>resetDonut());
    el.addEventListener('click', ()=>filterCasesByType(donutSegments[i].cat));
  });
  activeDonut = -1;
}
function highlightDonut(i){
  activeDonut = i;
  const s = donutSegments[i];
  if(!s) return;
  const segs = $$('.donut-seg');
  segs.forEach((el,idx)=>{
    el.setAttribute('stroke-width', idx===i ? 26 : 20);
    el.style.opacity = idx===i ? 1 : .35;
  });
  $$('.dl-item').forEach((el,idx)=>el.classList.toggle('active', idx===i));
  const val = $('#donut-val'), lbl = $('#donut-lbl');
  if(val && lbl){
    val.textContent = s.count;
    val.setAttribute('font-size','22');
    lbl.textContent = s.cat;
  }
}
function resetDonut(){
  activeDonut = -1;
  const total = RANGE_DATA[state.range].cases + state.dynamicCases;
  $$('.donut-seg').forEach(el=>{ el.setAttribute('stroke-width',20); el.style.opacity=1; });
  $$('.dl-item').forEach(el=>el.classList.remove('active'));
  const val = $('#donut-val'), lbl = $('#donut-lbl');
  if(val && lbl){ val.textContent = total; lbl.textContent = 'إجمالي الحالات'; }
}
function renderHomeChannels(){
  const wrap = $('#home-channels');
  if(!wrap) return;
  const CH_META = {
    whatsapp:{ title:'WhatsApp Cloud API', icon:'whatsapp' },
    facebook:{ title:'Facebook Messenger', icon:'facebook' },
    web:{ title:'الموقع الإلكتروني (Widget)', icon:'globe' }
  };
  wrap.innerHTML = ['whatsapp','facebook','web'].map(key=>{
    const c = state.channels[key];
    const meta = CH_META[key];
    return `<div class="mini-channel" onclick="goChannel('${key}')">
      <div class="ch-icon ${key}">${ic(meta.icon)}</div>
      <div class="mini-ch-info">
        <strong>${meta.title}</strong>
        <span class="${c.connected?'on':'off'}">${c.connected?'● متصل':'● غير متصل'} • ${c.latency}ms</span>
      </div>
      <label class="switch" onclick="event.stopPropagation()">
        <input type="checkbox" ${c.connected?'checked':''} onchange="toggleChannel('${key}', this.checked)">
        <span class="slider"></span>
      </label>
    </div>`;
  }).join('');
}
function renderDistricts(total){
  const wrap = $('#districts-list');
  if(!wrap) return;
  const base = [{d:'صالة',v:42},{d:'المدينة',v:38},{d:'التربة',v:27},{d:'المعافر',v:19},{d:'موزع',v:16}];
  const sumBase = base.reduce((a,b)=>a+b.v,0);
  const ratio = total/sumBase;
  let running = 0;
  const maxVal = Math.max(...base.map(b=>Math.round(b.v*ratio)),1);
  wrap.innerHTML = base.map((b,idx)=>{
    let val = idx===base.length-1 ? total-running : Math.max(1, Math.round(b.v*ratio));
    running += val;
    const pct = Math.min(100, Math.round((val/maxVal)*100));
    return `<div class="district-row" onclick="filterCasesByDistrict('${b.d}')">
      <div class="district-top"><span>${b.d}</span><span>${val} حالة</span></div>
      <div class="district-bar"><div class="district-fill" style="width:${pct}%"></div></div>
    </div>`;
  }).join('');
}
function renderActivityFeed(){
  const feed = $('#activity-feed');
  if(!feed) return;
  feed.innerHTML = state.activity.slice(0,7).map(a=>`
    <div class="activity-item">
      <div class="act-ic ${a.tone||'green'}">${a.ic||'•'}</div>
      <div class="act-body"><strong>${esc(a.title)}</strong><span>${esc(a.sub)} • ${esc(a.time)}</span></div>
    </div>`).join('');
}
function renderRecentCases(){
  const tbody = $('#recent-cases-tbody');
  if(!tbody) return;
  const list = state.cases.slice(0,5);
  tbody.innerHTML = list.map(c=>`
    <tr class="clickable" onclick="openCaseDrawer('${c.id}')">
      <td class="mono" style="font-weight:800;color:var(--green-700)">${c.id}</td>
      <td><span class="tag gray">${esc(c.type)}</span></td>
      <td>${esc(c.district)}</td>
      <td>${esc(c.channel)}</td>
      <td>${statusBadge(c.status)}</td>
      <td class="muted small">${esc(c.time)}</td>
    </tr>`).join('');
}
function renderRecentChats(){
  const tbody = $('#recent-chats-tbody');
  if(!tbody) return;
  tbody.innerHTML = state.recentChats.slice(0,4).map(r=>`
    <tr>
      <td class="mono" style="font-weight:800;color:var(--green-700)">${r.ref}</td>
      <td style="font-size:12px;">${esc(r.subject)}</td>
      <td>${esc(r.channel)} ${r.anon?`<span style="color:#94a3b8" title="مجهول">${ic('lock')}</span>`:''}</td>
      <td class="muted small">${esc(r.time)}</td>
      <td><span class="tag ${r.tone||'green'}">${esc(r.status)}</span></td>
    </tr>`).join('');
  hydrateIcons(tbody);
}
function renderHome(){
  const rd = RANGE_DATA[state.range];
  const totalCases = rd.cases + state.dynamicCases;
  const totalChats = rd.chats + state.dynamicChats;
  const totalAnon = rd.anon + state.dynamicAnon;
  const connected = ['whatsapp','facebook','web'].filter(k=>state.channels[k].connected).length;

  animateCount($('#kpi-cases-val'), totalCases);
  animateCount($('#kpi-chats-val'), totalChats);
  animateCount($('#kpi-anon-val'), totalAnon);
  const chVal = $('#kpi-channels-val');
  if(chVal){ chVal.textContent = connected + ' / 3'; chVal.dataset.val = connected; }

  const tCases = $('#kpi-cases-trend'), tChats = $('#kpi-chats-trend'), tAnon = $('#kpi-anon-trend');
  if(tCases) tCases.textContent = rd.deltas.cases;
  if(tChats) tChats.textContent = rd.deltas.chats;
  if(tAnon) tAnon.textContent = rd.deltas.anon;

  const series = rd.series.map(s=>s.v);
  renderSpark('spark-cases', series, '#009640');
  renderSpark('spark-chats', series.map(v=>Math.max(1, Math.round(v*2.4))), '#0ea5e9');
  renderSpark('spark-anon', series.map(v=>Math.max(1, Math.round(v*1.8))), '#f59e0b');
  renderSpark('spark-channels', [2,2.5,2.8,3,3,3,connected], '#ef6c1a');

  const chartSub = $('#chart-sub');
  if(chartSub) chartSub.textContent = `إجمالي ${totalCases} حالة خلال ${rd.label}`;
  renderAreaChart(rd.series, rd.label);
  renderDonut(totalCases);
  renderHomeChannels();
  renderDistricts(totalCases);
  renderActivityFeed();
  renderRecentCases();
  renderRecentChats();
  renderHealth();
}

/* TAGS & HELPERS */
const STATUS_META = {
  new:{label:'جديد', cls:'blue'},
  progress:{label:'قيد المعالجة', cls:'amber'},
  referred:{label:'محال', cls:'green'},
  closed:{label:'مغلق', cls:'gray'}
};
const SEV_META = {
  high:{label:'عالي', cls:'red'},
  medium:{label:'متوسط', cls:'amber'},
  low:{label:'منخفض', cls:'gray'}
};
function statusBadge(status){
  const m = STATUS_META[status] || STATUS_META.new;
  return `<span class="tag ${m.cls}">${m.label}</span>`;
}
function sevBadge(sev){
  const m = SEV_META[sev] || SEV_META.medium;
  return `<span class="tag ${m.cls}">${m.label}</span>`;
}

/* CASES */
const casesFilter = { q:'', status:'all', type:'all', district:'all' };
function getFilteredCases(){
  const q = normAr(casesFilter.q.trim());
  return state.cases.filter(c=>{
    if(casesFilter.status!=='all' && c.status!==casesFilter.status) return false;
    if(casesFilter.district!=='all' && c.district!==casesFilter.district) return false;
    if(casesFilter.type!=='all'){
      if(casesFilter.type==='أخرى'){
        if(!(c.type==='أخرى' || c.type==='تحرش رقمي')) return false;
      } else if(c.type!==casesFilter.type) return false;
    }
    if(q){
      const hay = normAr([c.id,c.type,c.district,c.channel,c.desc,c.status].join(' '));
      if(!hay.includes(q)) return false;
    }
    return true;
  });
}
function renderCasesPage(){
  syncCasesFilterUI();
  const list = getFilteredCases();
  const total = state.cases.length;
  const anonCount = state.cases.filter(c=>c.anonymous).length;
  const newCount = state.cases.filter(c=>c.status==='new').length;
  const refCount = state.cases.filter(c=>c.status==='referred').length;
  const label = $('#cases-count-label');
  if(label) label.textContent = `عرض ${list.length} من ${total} بلاغ • ${anonCount} مجهول الهوية`;
  const quick = $('#cases-quick-stats');
  if(quick){
    quick.innerHTML = `
      <span class="stat-chip">${ic('plus')} جديد: ${newCount}</span>
      <span class="stat-chip">${ic('external')} محال: ${refCount}</span>
      <span class="stat-chip">${ic('lock')} مجهول: ${anonCount}</span>`;
    hydrateIcons(quick);
  }
  const tbody = $('#cases-tbody');
  if(!tbody) return;
  if(list.length===0){
    tbody.innerHTML = `<tr><td colspan="9" class="empty-cell">لا توجد بلاغات مطابقة للفلاتر الحالية</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(c=>`
    <tr class="clickable" onclick="openCaseDrawer('${c.id}')">
      <td class="mono" style="font-weight:800;color:var(--green-700)">${c.id}</td>
      <td><span class="tag gray">${esc(c.type)}</span></td>
      <td>${esc(c.district)}</td>
      <td>${esc(c.channel)}</td>
      <td>${c.anonymous ? `<span class="tag amber">${ic('lock')} مجهول</span>` : `<span class="tag gray">مسجل</span>`}</td>
      <td>${sevBadge(c.severity)}</td>
      <td>${statusBadge(c.status)}</td>
      <td class="muted small">${esc(c.time)}</td>
      <td><button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();openCaseDrawer('${c.id}')">عرض</button></td>
    </tr>`).join('');
  hydrateIcons(tbody);
}
function syncCasesFilterUI(){
  const s = $('#cases-search'); if(s && s.value!==casesFilter.q) s.value = casesFilter.q;
  const fs = $('#filter-status'); if(fs) fs.value = casesFilter.status;
  const ft = $('#filter-type'); if(ft) ft.value = casesFilter.type;
  const fd = $('#filter-district'); if(fd) fd.value = casesFilter.district;
}
function onCasesSearch(v){ casesFilter.q = v; renderCasesPage(); }
function setStatusFilter(v){ casesFilter.status = v; renderCasesPage(); }
function setTypeFilter(v){ casesFilter.type = v; renderCasesPage(); }
function setDistrictFilter(v){ casesFilter.district = v; renderCasesPage(); }
function resetCasesFilters(){
  casesFilter.q=''; casesFilter.status='all'; casesFilter.type='all'; casesFilter.district='all';
  renderCasesPage();
}
function filterCasesByType(cat){
  casesFilter.status='all'; casesFilter.district='all'; casesFilter.q='';
  casesFilter.type = cat;
  navigate('cases');
  toast(`تمت التصفية حسب النوع: ${cat}`, 'info');
}
function filterCasesByDistrict(d){
  casesFilter.status='all'; casesFilter.type='all'; casesFilter.q='';
  casesFilter.district = d;
  navigate('cases');
  toast(`تمت التصفية حسب المديرية: ${d}`, 'info');
}

function createCase({type,district,channel='المساعد الذكي',anonymous=true,severity='medium',desc='',source='manual'}){
  const id = '#CPCS-' + (state.nextCaseNum++);
  const now = nowTime();
  const c = {
    id, type: type||'أخرى', district: district||'المدينة', channel: channel||'المساعد الذكي',
    anonymous: !!anonymous, severity: severity||'medium', status:'new',
    time: 'اليوم ' + now,
    desc: desc || 'بلاغ جديد لم يتم إدخال وصف تفصيلي بعد.',
    timeline: [{ time: now, title:'استلام البلاغ', desc:`تم تسجيل البلاغ عبر ${channel||'المساعد الذكي'}${anonymous?' (مجهول الهوية)':''}.` }]
  };
  if(source==='bot'){
    c.timeline.push({ time: now, title:'تقديم إرشاد أولي', desc:'قدّم المساعد الذكي إرشادات أولية للحماية والسلامة الرقمية.' });
  }
  state.cases.unshift(c);
  state.dynamicCases++;
  if(anonymous) state.dynamicAnon++;
  addRecentChat({
    subject: `${type} — بلاغ ${anonymous?'مجهول':'مسجل'}`,
    channel: channel || 'المساعد الذكي',
    time: now, status:'تم تسجيل البلاغ', tone:'blue', anon: anonymous
  });
  pushActivity('📥','green','بلاغ جديد ' + id, `${type} • ${district} • ${channel||'المساعد الذكي'}`);
  addLog(`تسجيل بلاغ جديد ${id} (${type})`, 'info');
  pushNotif({ic:'folder', tone:'blue', title:`بلاغ جديد ${id}`, sub:`${type} — ${district}`, view:'cases'});
  persist();
  updateNavCounts();
  if(currentView==='home') renderHome();
  if(currentView==='cases') renderCasesPage();
  return c;
}
function openNewCaseModal(){
  if(!sessionStorage.getItem('cpcs_session')) return;
  showModal({
    title:'تسجيل بلاغ جديد',
    body:`
      <div class="form-grid-2">
        <div class="modal-field"><label>نوع الانتهاك</label>
          <select id="nc-type">
            <option>تشهير وتحريض</option><option>تهديد وابتزاز</option>
            <option>اختراق حسابات</option><option>تحرش رقمي</option><option>أخرى</option>
          </select>
        </div>
        <div class="modal-field"><label>المديرية</label>
          <select id="nc-district">
            <option>صالة</option><option>المدينة</option><option>التربة</option>
            <option>المعافر</option><option>موزع</option><option>أخرى</option>
          </select>
        </div>
        <div class="modal-field"><label>قناة الاستلام</label>
          <select id="nc-channel">
            <option>المساعد الذكي</option><option>واتساب</option><option>فيسبوك</option>
            <option>الويب</option><option>حضوري / هاتفي</option>
          </select>
        </div>
        <div class="modal-field"><label>مستوى الخطورة</label>
          <select id="nc-severity">
            <option value="high">عالي</option><option value="medium" selected>متوسط</option><option value="low">منخفض</option>
          </select>
        </div>
      </div>
      <div class="modal-field"><label>وصف الحالة</label>
        <textarea id="nc-desc" rows="4" placeholder="اكتبي وصفاً مختصراً للحالة..."></textarea>
      </div>
      <label class="checkbox"><input type="checkbox" id="nc-anon" checked> بلاغ مجهول الهوية (يُخفى اسم مقدمة البلاغ)</label>
      <div class="modal-note">${ic('shield')} تُشفّر البيانات ولا تظهر إلا لفريق الحماية المصرح له.</div>
    `,
    footer:`<button class="btn btn-ghost" onclick="closeModal()">إلغاء</button><button class="btn btn-primary" onclick="submitNewCase()">${ic('check')} تسجيل البلاغ</button>`
  });
}
function submitNewCase(){
  const type = $('#nc-type').value;
  const district = $('#nc-district').value;
  const channel = $('#nc-channel').value;
  const severity = $('#nc-severity').value;
  const desc = $('#nc-desc').value.trim();
  const anonymous = $('#nc-anon').checked;
  if(desc.length < 5){
    toast('يرجى كتابة وصف مختصر للحالة (5 أحرف على الأقل)','warn');
    $('#nc-desc').focus(); return;
  }
  const c = createCase({type,district,channel,anonymous,severity,desc,source:'manual'});
  closeModal();
  toast(`تم تسجيل البلاغ ${c.id} بنجاح`, 'success');
}

/* CASE DRAWER */
function openCaseDrawer(id){
  currentCaseId = id;
  renderCaseDrawer();
  $('#drawer-backdrop').classList.add('open');
  $('#case-drawer').classList.add('open');
}
function closeCaseDrawer(){
  $('#drawer-backdrop').classList.remove('open');
  $('#case-drawer').classList.remove('open');
  currentCaseId = null;
}
function renderCaseDrawer(){
  const drawer = $('#case-drawer');
  if(!drawer) return;
  const c = state.cases.find(x=>x.id===currentCaseId);
  if(!c){ closeCaseDrawer(); return; }
  const statusBtns = [
    ['new','جديد'],['progress','قيد المعالجة'],['referred','إحالة'],['closed','مغلق']
  ].map(([key,label])=>`<button class="status-btn ${key==='referred'?'refer':''} ${c.status===key?'active':''}" onclick="setCaseStatus('${c.id}','${key}')">${label}</button>`).join('');
  drawer.innerHTML = `
    <div class="drawer-head">
      <div>
        <h3 style="display:flex;align-items:center;gap:8px;">${c.id} ${statusBadge(c.status)}</h3>
        <span style="font-size:11.5px;color:var(--muted);font-weight:600;">${esc(c.time)} • ${esc(c.channel)}</span>
      </div>
      <button class="modal-x" onclick="closeCaseDrawer()">${ic('x')}</button>
    </div>
    <div class="drawer-body">
      <div class="drawer-section">
        <h4>بيانات البلاغ</h4>
        <div class="meta-grid">
          <div class="meta-cell"><span>نوع الانتهاك</span><strong>${esc(c.type)}</strong></div>
          <div class="meta-cell"><span>المديرية</span><strong>${esc(c.district)}</strong></div>
          <div class="meta-cell"><span>الهوية</span><strong>${c.anonymous?'مجهولة الهوية 🔒':'مسجلة'}</strong></div>
          <div class="meta-cell"><span>الخطورة</span><strong>${(SEV_META[c.severity]||SEV_META.medium).label}</strong></div>
        </div>
      </div>
      <div class="drawer-section">
        <h4>الوصف</h4>
        <div class="desc-box">${esc(c.desc)}</div>
      </div>
      <div class="drawer-section">
        <h4>خطوات المتابعة (Timeline)</h4>
        <div class="timeline">
          ${c.timeline.map(t=>`
            <div class="tl-item">
              <span class="tl-dot"></span>
              <div class="tl-content">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                  <strong>${esc(t.title)}</strong><span class="tl-time">${esc(t.time)}</span>
                </div>
                <p>${esc(t.desc)}</p>
              </div>
            </div>`).join('')}
        </div>
      </div>
      <div class="drawer-section">
        <h4>تحديث الحالة</h4>
        <div class="status-actions">${statusBtns}</div>
      </div>
      <div class="drawer-section">
        <h4>إضافة ملاحظة متابعة</h4>
        <div class="note-row">
          <textarea id="case-note-input" placeholder="اكتبي ملاحظة لفريق المتابعة..."></textarea>
          <button class="btn btn-primary" style="align-self:flex-end;" onclick="addCaseNote('${c.id}')">${ic('plus')} إضافة</button>
        </div>
      </div>
    </div>
    <div class="drawer-foot">
      <button class="btn btn-ghost btn-sm" onclick="exportCaseSummary('${c.id}')">${ic('download')} تصدير ملخص</button>
      <button class="btn btn-outline btn-sm" onclick="closeCaseDrawer()">إغلاق</button>
    </div>
  `;
  hydrateIcons(drawer);
}
function setCaseStatus(id, status){
  const c = state.cases.find(x=>x.id===id);
  if(!c || c.status===status) return;
  c.status = status;
  const label = (STATUS_META[status]||STATUS_META.new).label;
  const now = nowTime();
  c.timeline.push({
    time: now,
    title: 'تحديث الحالة إلى: ' + label,
    desc: status==='referred' ? `تمت الإحالة لفريق الدعم المختص بواسطة ${state.user.name}.` : `تم التحديث بواسطة ${state.user.name}.`
  });
  persist();
  addLog(`تحديث حالة البلاغ ${id} إلى: ${label}`, 'info');
  pushActivity('🔄','blue',`تحديث حالة ${id}`,`${label} • ${state.user.name}`);
  if(status==='referred'){
    pushNotif({ic:'headset', tone:'amber', title:`إحالة البلاغ ${id}`, sub:`${c.type} — ${c.district}`, view:'cases'});
  }
  renderCaseDrawer();
  if(currentView==='cases') renderCasesPage();
  if(currentView==='home'){ renderRecentCases(); renderActivityFeed(); }
  toast(`تم تحديث حالة البلاغ إلى: ${label}`,'success');
}
function addCaseNote(id){
  const c = state.cases.find(x=>x.id===id);
  const inp = $('#case-note-input');
  if(!c || !inp) return;
  const text = inp.value.trim();
  if(text.length < 2){ toast('يرجى كتابة ملاحظة أولاً','warn'); return; }
  c.timeline.push({time:nowTime(), title:'ملاحظة من ' + state.user.name, desc:text});
  persist();
  addLog(`إضافة ملاحظة على البلاغ ${id}`, 'info');
  renderCaseDrawer();
  toast('تمت إضافة الملاحظة إلى سجل المتابعة','success');
}
function exportCaseSummary(id){
  const c = state.cases.find(x=>x.id===id);
  if(!c) return;
  const content = `ملخص البلاغ ${c.id}\n==============================\nالنوع: ${c.type}\nالمديرية: ${c.district}\nالقناة: ${c.channel}\nالهوية: ${c.anonymous?'مجهولة':'مسجلة'}\nالحالة: ${(STATUS_META[c.status]||{}).label||c.status}\nالخطورة: ${(SEV_META[c.severity]||{}).label||c.severity}\nالوقت: ${c.time}\n\nالوصف:\n${c.desc}\n\nسجل المتابعة:\n${c.timeline.map(t=>`- [${t.time}] ${t.title}: ${t.desc}`).join('\n')}`;
  const blob = new Blob([content], {type:'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `case_${c.id.replace('#','')}.txt`;
  a.click(); URL.revokeObjectURL(url);
  toast('تم تصدير ملخص البلاغ','success');
}
function exportCasesCsv(){
  const rows = state.cases.map(c=>[c.id,c.type,c.district,c.channel,c.anonymous?'مجهول':'مسجل',(SEV_META[c.severity]||{}).label||c.severity,(STATUS_META[c.status]||{}).label||c.status,c.time,c.desc.replace(/\n/g,' ')]);
  const header = ['رقم البلاغ','النوع','المديرية','القناة','الهوية','الخطورة','الحالة','الوقت','الوصف'];
  const csv = '\uFEFF' + [header,...rows].map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'cpcs_cases.csv';
  a.click(); URL.revokeObjectURL(url);
  toast('تم تصدير البلاغات بصيغة CSV','success');
}

/* ASSISTANTS */
function renderAssistants(){
  const wrap = $('#assistants-grid');
  if(!wrap) return;
  wrap.innerHTML = state.assistants.map(a=>`
    <div class="asst-card">
      <div class="asst-top">
        <div style="display:flex;align-items:center;gap:11px;min-width:0;">
          <div class="asst-avatar"><span class="brand-img-wrap"><img data-brand-img="robot" data-default="assets/images/robot.png" alt="مساعد"><svg class="brand-fallback"><use href="#robot-fallback"/></svg></span></div>
          <div style="min-width:0;">
            <h4>${esc(a.name)}</h4>
            <div class="asst-spec">${esc(a.spec)}</div>
          </div>
        </div>
        <label class="switch" title="تفعيل/إيقاف">
          <input type="checkbox" ${a.active?'checked':''} onchange="toggleAssistant('${a.id}', this.checked)">
          <span class="slider"></span>
        </label>
      </div>
      <div class="asst-meta">
        <span class="tag green">${esc(a.lang)}</span>
        ${a.channels.map(ch=>`<span class="tag gray">${esc(ch)}</span>`).join('')}
        <span class="tag ${a.active?'green':'amber'}">${a.active?'نشط':'متوقف'}</span>
      </div>
      <div class="asst-quote">"${esc(a.welcome)}"</div>
      <div class="asst-stats">
        <div class="asst-stat"><strong>${a.chats}</strong><span>محادثة</span></div>
        <div class="asst-stat"><strong>${a.rating}%</strong><span>رضا المستخدمات</span></div>
        <div class="asst-stat"><strong style="font-size:11px;direction:ltr;">${esc(a.model)}</strong><span>النموذج</span></div>
      </div>
      <div class="asst-actions">
        <button class="btn btn-primary btn-sm" onclick="testAssistant('${a.id}')">${ic('message')} تجربة المحادثة</button>
        <button class="btn btn-outline btn-sm" onclick="openAssistantModal('${a.id}')">${ic('gear')} إعدادات</button>
      </div>
    </div>`).join('');
  hydrateIcons(wrap);
  applyBrandImages(wrap);
}
function toggleAssistant(id, on){
  const a = state.assistants.find(x=>x.id===id);
  if(!a) return;
  a.active = on;
  persist();
  addLog(`${on?'تفعيل':'إيقاف'} المساعد: ${a.name}`, on?'success':'warn');
  pushActivity('🤖','green',`${on?'تفعيل':'إيقاف'} ${a.name}`,'من إدارة المساعدين');
  renderAssistants();
  toast(`${on?'تم تفعيل':'تم إيقاف'} ${a.name}`, on?'success':'warn');
}
function openAssistantModal(id){
  const a = state.assistants.find(x=>x.id===id);
  if(!a) return;
  showModal({
    title:'إعدادات: ' + a.name,
    body:`
      <div class="modal-field"><label>اسم المساعد</label><input id="asst-name" value="${esc(a.name)}"></div>
      <div class="modal-field"><label>التخصص</label><input id="asst-spec" value="${esc(a.spec)}"></div>
      <div class="modal-field"><label>اللغة / اللهجة</label><input id="asst-lang" value="${esc(a.lang)}"></div>
      <div class="modal-field"><label>القنوات المرتبطة (مفصولة بفواصل)</label><input id="asst-channels" value="${esc(a.channels.join('، '))}"></div>
      <div class="modal-field"><label>رسالة الترحيب</label><textarea id="asst-welcome">${esc(a.welcome)}</textarea></div>
      <div class="modal-note">${ic('shield')} يتم حفظ التغييرات فوراً وتطبيقها على المحادثات الجديدة.</div>
    `,
    footer:`<button class="btn btn-ghost" onclick="closeModal()">إلغاء</button><button class="btn btn-primary" onclick="saveAssistant('${a.id}')">${ic('check')} حفظ</button>`
  });
}
function saveAssistant(id){
  const a = state.assistants.find(x=>x.id===id);
  if(!a) return;
  const name = $('#asst-name').value.trim();
  const spec = $('#asst-spec').value.trim();
  const lang = $('#asst-lang').value.trim();
  const channels = $('#asst-channels').value.split(/[،,]/).map(s=>s.trim()).filter(Boolean);
  const welcome = $('#asst-welcome').value.trim();
  if(!name || !welcome){ toast('يرجى إدخال الاسم ورسالة الترحيب','warn'); return; }
  a.name = name; a.spec = spec || a.spec; a.lang = lang || a.lang;
  a.channels = channels.length?channels:a.channels; a.welcome = welcome;
  persist();
  closeModal();
  renderAssistants();
  addLog(`تحديث إعدادات المساعد: ${name}`, 'info');
  toast('تم حفظ إعدادات المساعد','success');
}
function testAssistant(id){
  const a = state.assistants.find(x=>x.id===id);
  if(!a) return;
  openBot();
  setTimeout(()=>{
    pushBotMsg({
      id: uid('b'), role:'bot', text: a.welcome,
      meta: `المساعد: ${a.name} • ${a.model}`,
      supportBtn:true, noFeedback:true
    });
    toast(`تم فتح المحادثة التجريبية مع ${a.name}`, 'info');
  }, 220);
}

/* KNOWLEDGE BASE */
const kbFilter = { q:'', cat:'all' };
function onKbSearch(v){ kbFilter.q = v; renderKbTable(); }
function onKbCatFilter(v){ kbFilter.cat = v; renderKbTable(); }
function renderKnowledge(){
  const catSel = $('#kb-cat-filter');
  if(catSel) catSel.value = kbFilter.cat;
  const s = $('#kb-search');
  if(s && s.value!==kbFilter.q) s.value = kbFilter.q;
  renderKbTable();
  renderKbSamples();
}
function renderKbTable(){
  const tbody = $('#kb-tbody');
  if(!tbody) return;
  const q = normAr((kbFilter.q||'').trim());
  const list = state.kb.filter(k=>{
    if(kbFilter.cat!=='all' && k.cat!==kbFilter.cat) return false;
    if(q){
      const hay = normAr([k.id,k.cat,k.keywords.join(' '),k.answer].join(' '));
      if(!hay.includes(q)) return false;
    }
    return true;
  });
  const label = $('#kb-count-label');
  if(label) label.textContent = `${state.kb.length} إرشاد • ${state.kb.filter(k=>k.active).length} مفعل`;
  if($('#nav-kb-count')) $('#nav-kb-count').textContent = state.kb.length;
  if(list.length===0){
    tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">لا توجد إرشادات مطابقة</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(k=>`
    <tr>
      <td class="mono" style="font-weight:800;color:var(--green-700)">${k.id}</td>
      <td><span class="tag gray">${esc(k.cat)}</span></td>
      <td><div class="kb-keywords">${k.keywords.slice(0,5).map(w=>`<span class="kw-chip">${esc(w)}</span>`).join('')}${k.keywords.length>5?`<span class="kw-chip">+${k.keywords.length-5}</span>`:''}</div></td>
      <td><div class="kb-answer-preview">${esc(k.answer.replace(/\*\*/g,'').replace(/\n/g,' '))}</div></td>
      <td class="muted small mono">${k.hits||0}</td>
      <td><span class="tag ${k.active?'green':'amber'}">${k.active?'مفعل':'معطل'}</span></td>
      <td>
        <div style="display:flex;gap:5px;align-items:center;">
          <label class="switch" style="transform:scale(.85);"><input type="checkbox" ${k.active?'checked':''} onchange="toggleKb('${k.id}',this.checked)"><span class="slider"></span></label>
          <button class="btn btn-ghost btn-sm" style="padding:5px 8px;" onclick="openKbModal('${k.id}')" title="تعديل">${ic('edit')}</button>
          <button class="btn btn-danger btn-sm" style="padding:5px 8px;" onclick="deleteKb('${k.id}')" title="حذف">${ic('trash')}</button>
        </div>
      </td>
    </tr>`).join('');
  hydrateIcons(tbody);
}
function toggleKb(id, on){
  const k = state.kb.find(x=>x.id===id);
  if(!k) return;
  k.active = on;
  persist();
  renderKbTable();
  addLog(`${on?'تفعيل':'تعطيل'} الإرشاد ${id}`, on?'success':'warn');
  toast(on?'تم تفعيل الإرشاد':'تم تعطيل الإرشاد', on?'success':'warn');
}
function deleteKb(id){
  const k = state.kb.find(x=>x.id===id);
  if(!k) return;
  askConfirm('حذف إرشاد', `هل تريدين حذف الإرشاد ${id} (${k.cat})؟ لا يمكن التراجع عن هذا الإجراء.`, 'حذف الإرشاد', ()=>{
    state.kb = state.kb.filter(x=>x.id!==id);
    persist();
    renderKbTable();
    runKbTest(true);
    addLog(`حذف الإرشاد ${id}`, 'warn');
    toast('تم حذف الإرشاد','success');
  }, true);
}
function openKbModal(id){
  const editing = id ? state.kb.find(x=>x.id===id) : null;
  const cats = ['تشهير وتحريض','تهديد وابتزاز','اختراق حسابات','تحرش رقمي','إرشاد قانوني','دعم نفسي','سلامة رقمية','عن المنظمة','استفسار عام'];
  showModal({
    title: editing ? 'تعديل الإرشاد ' + editing.id : 'إضافة إرشاد جديد',
    body:`
      <div class="modal-field"><label>التصنيف</label>
        <select id="kb-cat">${cats.map(c=>`<option ${editing&&editing.cat===c?'selected':''}>${c}</option>`).join('')}</select>
      </div>
      <div class="modal-field"><label>الكلمات المفتاحية (مفصولة بفواصل)</label>
        <input id="kb-keywords" value="${editing?esc(editing.keywords.join('، ')):''}" placeholder="مثال: ابتزاز، تهديد، صور">
      </div>
      <div class="modal-field"><label>نص الإرشاد (يدعم **عريض** والأسطر الجديدة)</label>
        <textarea id="kb-answer" rows="6" placeholder="اكتبي الإرشاد...">${editing?esc(editing.answer):''}</textarea>
      </div>
      <div class="modal-note">${ic('sparkles')} سيتم تطبيق الإرشاد فوراً في مختبر المطابقة وفي ردود المساعد الذكي.</div>
    `,
    footer:`<button class="btn btn-ghost" onclick="closeModal()">إلغاء</button><button class="btn btn-primary" onclick="saveKb('${editing?editing.id:''}')">${ic('check')} حفظ</button>`
  });
}
function saveKb(editId){
  const cat = $('#kb-cat').value;
  const kwRaw = $('#kb-keywords').value.trim();
  const ans = $('#kb-answer').value.trim();
  if(!kwRaw || ans.length<5){ toast('يرجى إدخال الكلمات المفتاحية ونص الإرشاد','warn'); return; }
  const keywords = kwRaw.split(/[،,]/).map(s=>s.trim()).filter(Boolean);
  if(editId){
    const k = state.kb.find(x=>x.id===editId);
    if(k){ k.cat=cat; k.keywords=keywords; k.answer=ans; }
    addLog(`تحديث الإرشاد ${editId}`, 'info');
    toast('تم تحديث الإرشاد بنجاح','success');
  } else {
    let max = 0;
    state.kb.forEach(k=>{
      const n = parseInt((k.id||'').replace(/\D/g,''),10);
      if(!isNaN(n) && n>max) max=n;
    });
    const newId = 'KB-' + String(max+1).padStart(2,'0');
    state.kb.push({id:newId, cat, keywords, answer:ans, hits:0, active:true});
    addLog(`إضافة إرشاد جديد ${newId}`, 'info');
    pushActivity('📝','amber','إرشاد جديد في قاعدة المعرفة', `${newId} • ${cat}`);
    toast('تمت إضافة الإرشاد لقاعدة المعرفة','success');
  }
  persist();
  closeModal();
  renderKbTable();
  runKbTest(true);
  updateNavCounts();
}
function exportKbCsv(){
  const rows = state.kb.map(k=>[k.id,k.cat,k.keywords.join(' | '),k.answer.replace(/\n/g,' '),k.hits||0,k.active?'مفعل':'معطل']);
  const header = ['المعرف','التصنيف','الكلمات المفتاحية','الإرشاد','الاستخدام','الحالة'];
  const csv = '\uFEFF' + [header,...rows].map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'cpcs_knowledge_base.csv';
  a.click(); URL.revokeObjectURL(url);
  toast('تم تصدير قاعدة المعرفة بصيغة CSV','success');
}
function renderKbSamples(){
  const wrap = $('#kb-test-samples');
  if(!wrap) return;
  const samples = ['شخص يهددني بصور ويبتزني','أتعرض للسب والتشهير في فيسبوك','حاسّة بخوف وضغط نفسي','كيف أحمي حسابي من الاختراق؟','أبغى استشارة قانونية','من أنتم؟'];
  wrap.innerHTML = samples.map(s=>`<button class="sample-chip" onclick="kbTestSample('${esc(s)}')">${esc(s)}</button>`).join('');
}
function kbTestSample(text){
  const inp = $('#kb-test-input');
  if(inp) inp.value = text;
  runKbTest();
}
function runKbTestDebounced(){
  clearTimeout(kbTestTimer);
  kbTestTimer = setTimeout(()=>runKbTest(true), 260);
}
function matchKbText(text){
  const norm = normAr(text);
  let best=null, bestScore=0, matched=[];
  state.kb.forEach(entry=>{
    if(!entry.active) return;
    let score=0; const m=[];
    entry.keywords.forEach(kw=>{
      const nk = normAr(kw);
      if(nk && norm.includes(nk)){ score++; m.push(kw); }
    });
    if(norm.includes(normAr(entry.cat))) score += 0.5;
    if(score>bestScore){ bestScore=score; best=entry; matched=m; }
  });
  return best ? {entry:best, score:bestScore, matched} : null;
}
function runKbTest(quiet=false){
  const inp = $('#kb-test-input');
  const res = $('#kb-test-result');
  if(!inp || !res) return;
  const text = inp.value.trim();
  if(!text){
    res.className = 'tester-result';
    res.textContent = 'اكتبي سؤالاً بالعربية أو اللهجة اليمنية لرؤية المطابقة من قاعدة المعرفة.';
    return;
  }
  const match = matchKbText(text);
  res.className = 'tester-result has-result';
  if(match){
    res.innerHTML = `
      <div class="tr-head">
        <strong>أفضل مطابقة: ${match.entry.id} — ${esc(match.entry.cat)}</strong>
        <span class="tag green">${match.matched.length} كلمة مفتاحية</span>
      </div>
      ${match.matched.length?`<div class="tr-match-tags">${match.matched.map(w=>`<span class="kw-chip">${esc(w)}</span>`).join('')}</div>`:''}
      <div class="tester-bubble">${formatAnswer(match.entry.answer)}</div>
      <div style="margin-top:8px;font-size:10.5px;color:var(--muted);font-weight:700;">سيُستخدم هذا الرد تلقائياً في المساعد الذكي مع إمكانية طلب إحالة لفريق الدعم.</div>
    `;
  } else {
    res.innerHTML = `
      <div class="tr-head"><strong>لا توجد مطابقة مباشرة</strong><span class="tag amber">رد افتراضي</span></div>
      <div class="tester-bubble">${formatAnswer(DEFAULT_BOT_REPLY)}</div>
    `;
  }
  if(!quiet) toast(match?'تم العثور على مطابقة في قاعدة المعرفة':'لا توجد مطابقة — سيُستخدم الرد الافتراضي', match?'success':'info');
}

/* INTEGRATIONS */
const CH_META = {
  whatsapp:{ title:'WhatsApp Cloud API', desc:'ربط رقم المشروع الرسمي لاستقبال استفسارات النساء بشكل مجهول عبر واتساب.', icon:'whatsapp' },
  facebook:{ title:'Facebook Messenger', desc:'الربط مع صفحة CPCS الرسمية للرد التلقائي على رسائل النساء.', icon:'facebook' },
  web:{ title:'الموقع الإلكتروني (Widget)', desc:'زر المساعد العائم المدمج في موقع CPCS لفتح محادثة فورية ومجهولة الهوية.', icon:'globe' }
};
function renderIntegrations(){
  switchIntegrationTab(integrationTab, true);
}
function switchIntegrationTab(tab, silent=false){
  integrationTab = tab;
  $$('.tab-btn').forEach(b=>b.classList.toggle('active', b.dataset.tab===tab));
  $$('.int-panel').forEach(p=>p.classList.remove('active'));
  const panel = $('#int-panel-'+tab);
  if(panel) panel.classList.add('active');
  if(tab==='channels') renderChannelsCards();
  if(tab==='ai'){ syncAiForm(); renderDialectChips(); }
  if(tab==='api'){ renderApiKeys(); renderWebhookEvents(); }
  if(tab==='logs'){ renderLogsFilter(); renderLogs(); }
  hydrateIcons();
  if(!silent && tab==='channels') renderChannelsCards();
}
function goChannel(key){
  integrationTab = 'channels';
  navigate('integrations');
  setTimeout(()=>{
    const el = $('#channel-card-'+key);
    if(el) el.scrollIntoView({behavior:'smooth', block:'center'});
  }, 180);
}
function renderChannelsCards(){
  const wrap = $('#channels-cards');
  if(!wrap) return;
  wrap.innerHTML = ['whatsapp','facebook','web'].map(key=>{
    const c = state.channels[key];
    const meta = CH_META[key];
    let fields = '';
    if(key==='whatsapp'){
      fields = `
        <div class="field-sm"><label>Phone Number ID</label>
          <div class="inp-row"><input dir="ltr" value="${esc(c.phoneId)}" onchange="updateChannelField('whatsapp','phoneId',this.value)"></div>
        </div>
        <div class="field-sm"><label>Access Token</label>
          <div class="inp-row"><input type="password" dir="ltr" value="${esc(c.token)}" onchange="updateChannelField('whatsapp','token',this.value)"></div>
        </div>
        <div class="field-sm"><label>Webhook Callback URL</label>
          <div class="inp-row"><input id="ch-whatsapp-hook" readonly dir="ltr" value="${esc(c.hook)}"><button class="copy-btn" onclick="copyInput('ch-whatsapp-hook')" title="نسخ">${ic('copy')}</button></div>
        </div>`;
    } else if(key==='facebook'){
      fields = `
        <div class="field-sm"><label>Page ID</label>
          <div class="inp-row"><input dir="ltr" value="${esc(c.pageId)}" onchange="updateChannelField('facebook','pageId',this.value)"></div>
        </div>
        <div class="field-sm"><label>Page Access Token</label>
          <div class="inp-row"><input type="password" dir="ltr" value="${esc(c.token)}" onchange="updateChannelField('facebook','token',this.value)"></div>
        </div>
        <div class="field-sm"><label>Webhook Verify Token</label>
          <div class="inp-row"><input id="ch-facebook-verify" readonly dir="ltr" value="${esc(c.verify)}"><button class="copy-btn" onclick="copyInput('ch-facebook-verify')" title="نسخ">${ic('copy')}</button></div>
        </div>`;
    } else {
      fields = `
        <div class="field-sm"><label>النطاقات المسموحة (Allowed Domains)</label>
          <div class="inp-row"><input dir="ltr" value="${esc(c.domains)}" onchange="updateChannelField('web','domains',this.value)"></div>
        </div>
        <div class="field-sm"><label>كود التضمين (Embed Script)</label>
          <div class="inp-row"><textarea id="ch-web-embed" readonly dir="ltr">${esc(c.embed)}</textarea><button class="copy-btn" onclick="copyInput('ch-web-embed')" title="نسخ">${ic('copy')}</button></div>
        </div>`;
    }
    return `
      <div class="channel-card" id="channel-card-${key}">
        <div class="channel-head">
          <div class="channel-title">
            <div class="ch-icon ${key}">${ic(meta.icon)}</div>
            <div><h4>${meta.title}</h4><span style="font-size:10.5px;color:var(--muted);font-weight:700;">${c.connected?'● متصل':'● غير متصل'} • ${c.latency}ms</span></div>
          </div>
          <span class="tag ${c.connected?'green':'amber'}">${c.connected?'متصل':'غير متصل'}</span>
        </div>
        <p class="channel-desc">${meta.desc}</p>
        ${fields}
        <div class="channel-actions">
          <label class="switch-label">تفعيل القناة
            <label class="switch"><input type="checkbox" ${c.connected?'checked':''} onchange="toggleChannel('${key}', this.checked)"><span class="slider"></span></label>
          </label>
          <button class="btn btn-outline btn-sm" id="test-btn-${key}" onclick="testChannel('${key}', this)">${ic('plug')} اختبار الاتصال</button>
        </div>
        <div class="test-progress"><div class="test-progress-bar" id="prog-bar-${key}"></div></div>
        <div class="test-status ${c.connected?'success':''}" id="test-status-${key}">${c.connected?`آخر اختبار ناجح: ${esc(c.lastTest)} • زمن الاستجابة ${c.latency}ms`:'القناة غير مفعلة حالياً'}</div>
      </div>`;
  }).join('');
  hydrateIcons(wrap);
}
function updateChannelField(key, field, val){
  if(!state.channels[key]) return;
  state.channels[key][field] = val;
  persist();
}
function toggleChannel(key, on){
  if(!state.channels[key]) return;
  state.channels[key].connected = on;
  persist();
  addLog(`${on?'تفعيل':'إيقاف'} ربط قناة ${CH_META[key].title}`, on?'success':'warn');
  pushActivity('🔌', on?'green':'amber', `${on?'تفعيل':'إيقاف'} قناة ${CH_META[key].title}`, 'من صفحة الربط والتكامل');
  toast(`${on?'تم تفعيل':'تم إيقاف'} قناة ${CH_META[key].title}`, on?'success':'warn');
  renderHealth();
  if(currentView==='integrations') renderChannelsCards();
  if(currentView==='home') renderHome();
}
function testChannel(key, btn){
  const c = state.channels[key];
  if(!c) return;
  if(!c.connected){ toast('يرجى تفعيل القناة أولاً قبل الاختبار','warn'); return; }
  const statusEl = $('#test-status-'+key);
  const barEl = $('#prog-bar-'+key);
  const orig = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `${ic('refresh')} جاري الاختبار...`;
  hydrateIcons(btn);
  if(barEl) barEl.style.width = '0';
  const steps = ['التحقق من بيانات الاعتماد...','الاتصال بالخادم...','التحقق من الويب هوك...'];
  if(statusEl){ statusEl.className='test-status'; statusEl.textContent = steps[0]; }
  setTimeout(()=>{ if(barEl) barEl.style.width='35%'; if(statusEl) statusEl.textContent = steps[1]; }, 350);
  setTimeout(()=>{ if(barEl) barEl.style.width='72%'; if(statusEl) statusEl.textContent = steps[2]; }, 750);
  setTimeout(()=>{
    const latency = 120 + Math.floor(Math.random()*180);
    const time = nowTime();
    c.latency = latency; c.lastTest = time;
    persist();
    if(barEl) barEl.style.width='100%';
    btn.disabled = false;
    btn.innerHTML = orig;
    hydrateIcons(btn);
    if(statusEl){
      statusEl.className = 'test-status success';
      statusEl.textContent = `✓ متصل بنجاح • زمن الاستجابة ${latency}ms • ${time}`;
    }
    toast(`تم الاتصال بنجاح بقناة ${CH_META[key].title} (${latency}ms)`, 'success');
    addLog(`اختبار اتصال ناجح: ${CH_META[key].title} (${latency}ms)`, 'success');
    pushActivity('✅','green',`اختبار اتصال ناجح: ${CH_META[key].title}`, `${latency}ms`);
    pushNotif({ic:'plug', tone:'green', title:`اتصال ناجح: ${CH_META[key].title}`, sub:`زمن الاستجابة ${latency}ms`, view:'integrations'});
    if(currentView==='home') renderHome();
    renderLogs();
  }, 1150);
}

/* AI TAB */
function syncAiForm(){
  const p = $('#ai-provider'); if(p) p.value = state.ai.provider;
  const m = $('#ai-model'); if(m) m.value = state.ai.model;
  const k = $('#ai-key'); if(k) k.value = state.ai.apiKey;
  const t = $('#ai-temp'); if(t) t.value = state.ai.temp;
  const tv = $('#ai-temp-val'); if(tv) tv.textContent = state.ai.temp;
  const d = $('#ai-dialect'); if(d) d.checked = !!state.ai.dialect;
  const f = $('#ai-filter'); if(f) f.checked = !!state.ai.strictFilter;
  const pi = $('#ai-pii'); if(pi) pi.checked = !!state.ai.piiMask;
}
function renderDialectChips(){
  const wrap = $('#dialect-chips');
  if(!wrap) return;
  const all = ['تعزية','صنعانية','عدنية','حضرمية','إبّية','حديدية'];
  const active = state.ai.dialects || [];
  wrap.innerHTML = all.map(d=>`<button class="dialect-chip ${active.includes(d)?'active':''}" onclick="toggleDialectChip(this,'${d}')">${d}</button>`).join('');
}
function toggleDialectChip(el, name){
  const arr = state.ai.dialects || [];
  const idx = arr.indexOf(name);
  if(idx>=0){ if(arr.length<=1){ toast('يجب الإبقاء على لهجة واحدة على الأقل','warn'); return; } arr.splice(idx,1); el.classList.remove('active'); }
  else { arr.push(name); el.classList.add('active'); }
  state.ai.dialects = arr;
  persist();
}
function onAiProviderChange(v){
  state.ai.provider = v;
  if(v==='openai') state.ai.model = 'gpt-4o';
  else if(v==='local') state.ai.model = 'llama-3-ar';
  else state.ai.model = 'cpcs-ar-ym-v1';
  persist();
  syncAiForm();
  toast('تم اختيار المزود: ' + (v==='openai'?'OpenAI GPT-4o':(v==='local'?'Local Llama':'نموذج هجين عربي/يمني')), 'info');
  addLog('تغيير مزود الذكاء الاصطناعي: ' + v, 'info');
}
function onAiModelChange(v){ state.ai.model = v.trim() || state.ai.model; persist(); }
function onAiTemp(v){
  state.ai.temp = parseFloat(v);
  const tv = $('#ai-temp-val'); if(tv) tv.textContent = v;
  persist();
}
function saveAiField(field, val){
  state.ai[field] = val;
  persist();
}
function toggleAiOption(key, on){
  state.ai[key] = on;
  persist();
  const labels = {dialect:'اللهجة اليمنية', strictFilter:'فلترة المحتوى الصريح', piiMask:'إخفاء البيانات الشخصية'};
  toast(`${on?'تم تفعيل':'تم إيقاف'} ${labels[key]||key}`, on?'success':'warn');
  addLog(`${on?'تفعيل':'إيقاف'} ${labels[key]||key} في مزود الذكاء الاصطناعي`, 'info');
}
function testAiModel(){
  const btn = $('#ai-test-btn');
  const consoleEl = $('#ai-console');
  if(!btn || !consoleEl) return;
  if(btn.disabled) return;
  const orig = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `${ic('refresh')} جاري الاختبار...`;
  hydrateIcons(btn);
  consoleEl.innerHTML = '';
  const lines = [
    {cls:'cmd', text:'> إرسال استفسار تجريبي: «شخص يهددني بصور ويبتزني، وش أسوي؟»'},
    {cls:'', text:'> تحليل اللهجة: يمنية (تعز) — الثقة 94%'},
    {cls:'', text:`> النموذج: ${state.ai.model} • درجة الإبداع: ${state.ai.temp}`},
    {cls:'', text:'> مطابقة قاعدة المعرفة: KB-02 (تهديد وابتزاز)'},
    {cls:'bot', text:'🤖 سلامتكِ أولاً، لا تدفعي أي مبالغ. أوقفي التواصل واحفظي الأدلة كاملة، ولا تحذفي المحادثة. يمكنكِ تسجيل بلاغ مجهول وسنتابع معكِ.'},
    {cls:'ok', text:'✓ اكتمل الاختبار في 0.74 ثانية • 68 توكن • الحالة: آمن'}
  ];
  let i = 0;
  function step(){
    if(i >= lines.length){
      btn.disabled = false;
      btn.innerHTML = orig;
      hydrateIcons(btn);
      toast('استجابة النموذج سليمة (0.74 ثانية)','success');
      addLog(`اختبار ناجح لمزود الذكاء الاصطناعي (${state.ai.model})`, 'success');
      pushActivity('🤖','blue','اختبار ناجح لنموذج الذكاء الاصطناعي', state.ai.model);
      return;
    }
    const l = lines[i++];
    const div = document.createElement('div');
    div.className = 'line ' + l.cls;
    div.textContent = l.text;
    consoleEl.appendChild(div);
    consoleEl.scrollTop = consoleEl.scrollHeight;
    setTimeout(step, l.cls==='ok'?420:340);
  }
  setTimeout(step, 250);
}

/* API TAB */
function renderApiKeys(){
  const tbody = $('#api-keys-tbody');
  if(!tbody) return;
  const countEl = $('#api-keys-count');
  if(countEl) countEl.textContent = `${state.apiKeys.length} مفتاح نشط`;
  if(state.apiKeys.length===0){
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">لا توجد مفاتيح API نشطة</td></tr>';
    return;
  }
  tbody.innerHTML = state.apiKeys.map((k,idx)=>`
    <tr>
      <td style="font-weight:800;">${esc(k.name)}</td>
      <td class="mono" dir="ltr">${esc(k.key.substring(0,14))}••••••••</td>
      <td class="muted small">${esc(k.date)}</td>
      <td><span class="tag green">نشط</span></td>
      <td><button class="btn btn-danger btn-sm" onclick="revokeApiKey(${idx})">${ic('trash')} إلغاء</button></td>
    </tr>`).join('');
  hydrateIcons(tbody);
}
function generateApiKey(){
  const rand = Math.random().toString(36).substring(2,10);
  const key = 'cpcs_live_' + rand + Math.random().toString(36).substring(2,6);
  const inp = $('#new-api-key');
  if(inp) inp.value = key;
  state.apiKeys.unshift({ id:uid('k'), name:'مفتاح جديد (' + rand + ')', key, date: todayShort(), active:true });
  persist();
  renderApiKeys();
  addLog('توليد مفتاح API جديد','info');
  pushActivity('🔑','amber','توليد مفتاح API جديد', rand);
  toast('تم توليد مفتاح API جديد بنجاح','success');
}
function revokeApiKey(idx){
  const k = state.apiKeys[idx];
  if(!k) return;
  askConfirm('إلغاء مفتاح API', `هل تريدين إلغاء المفتاح «${k.name}»؟ سيتوقف استخدامه فوراً في الخدمات المرتبطة.`, 'إلغاء المفتاح', ()=>{
    state.apiKeys.splice(idx,1);
    persist();
    renderApiKeys();
    addLog(`إلغاء مفتاح API: ${k.name}`, 'warn');
    toast('تم إلغاء المفتاح','success');
  }, true);
}
function renderWebhookEvents(){
  const wrap = $('#webhook-events-grid');
  if(!wrap) return;
  const labels = {
    messages:'رسالة جديدة من المستخدمة',
    reports:'بلاغ عن عنف رقمي جديد',
    referrals:'إحالة قانونية / نفسية',
    kb:'تحديث قاعدة المعرفة'
  };
  wrap.innerHTML = Object.keys(labels).map(k=>`
    <label class="switch-label" style="font-size:12px;">
      <label class="switch"><input type="checkbox" ${state.webhookEvents[k]?'checked':''} onchange="toggleWebhookEvent('${k}',this.checked)"><span class="slider"></span></label>
      ${labels[k]}
    </label>`).join('');
}
function toggleWebhookEvent(key, on){
  state.webhookEvents[key] = on;
  persist();
}
function sendTestWebhook(){
  toast('تم إرسال حدث تجريبي إلى نقطة الويب هوك بنجاح','success');
  addLog('إرسال حدث تجريبي للويب هوك','info');
  pushActivity('📤','blue','إرسال حدث ويب هوك تجريبي','POST /v1/webhook/events');
  pushNotif({ic:'plug', tone:'blue', title:'حدث ويب هوك تجريبي', sub:'تم الإرسال بنجاح', view:'integrations'});
}

/* LOGS TAB */
function renderLogsFilter(){
  const wrap = $('#logs-filter');
  if(!wrap) return;
  const opts = [['all','الكل'],['success','نجاح'],['info','معلومات'],['warn','تحذير'],['error','خطأ']];
  wrap.innerHTML = opts.map(([k,l])=>`<button class="filter-chip ${logsFilter===k?'active':''}" onclick="setLogsFilter('${k}')">${l}</button>`).join('');
}
function setLogsFilter(v){ logsFilter = v; renderLogsFilter(); renderLogs(); }
function renderLogs(){
  const countEl = $('#logs-tab-count');
  if(countEl) countEl.textContent = state.logs.length;
  const list = $('#logs-list');
  if(!list) return;
  const items = logsFilter==='all' ? state.logs : state.logs.filter(l=>l.type===logsFilter);
  if(items.length===0){
    list.innerHTML = '<div style="text-align:center;padding:26px;color:var(--muted);font-size:12.5px;">لا توجد عمليات مسجلة</div>';
    return;
  }
  list.innerHTML = items.slice(0,50).map(l=>`
    <div class="log-item">
      <div class="log-left"><span class="log-dot ${l.type||'info'}"></span><span>${esc(l.msg)}</span></div>
      <span class="log-time">${esc(l.time)}</span>
    </div>`).join('');
}
function addLog(msg, type='info'){
  state.logs.unshift({msg, type, time: nowTime()});
  if(state.logs.length>50) state.logs.length=50;
  persist();
  renderLogs();
}
function clearLogs(){
  askConfirm('مسح السجل','هل تريدين مسح جميع عمليات الربط والاختبار المسجلة؟', 'مسح السجل', ()=>{
    state.logs = [];
    persist();
    renderLogs();
    toast('تم مسح السجل','success');
  }, true);
}

/* NOTIFICATIONS / ACTIVITY */
function renderNotifs(){
  const list = $('#notif-list');
  const count = $('#notif-count');
  if(!list) return;
  const unread = state.notifs.filter(n=>!n.read).length;
  if(count){
    count.style.display = unread ? 'flex' : 'none';
    count.textContent = unread;
  }
  list.innerHTML = state.notifs.slice(0,10).map(n=>`
    <div class="notif-item ${n.read?'':'unread'}" onclick="openNotif('${n.id}')">
      <div class="notif-ic ${n.tone||'green'}">${ic(n.ic||'bell')}</div>
      <div class="notif-body"><strong>${esc(n.title)}</strong><span>${esc(n.sub)} • ${esc(n.time)}</span></div>
    </div>`).join('');
  hydrateIcons(list);
}
function pushNotif({ic:iconName, tone, title, sub, view}){
  state.notifs.unshift({id:uid('n'), ic:iconName||'bell', tone:tone||'green', title, sub, time:nowTime(), read:false, view});
  if(state.notifs.length>12) state.notifs.length=12;
  persist();
  renderNotifs();
}
function openNotif(id){
  const n = state.notifs.find(x=>x.id===id);
  if(!n) return;
  n.read = true;
  persist();
  renderNotifs();
  closeMenus();
  if(n.view) navigate(n.view);
}
function markAllNotifs(){
  state.notifs.forEach(n=>n.read=true);
  persist();
  renderNotifs();
  toast('تم تحديد جميع الإشعارات كمقروءة','success');
}
function pushActivity(icChar, tone, title, sub){
  state.activity.unshift({ic:icChar, tone, title, sub, time:nowTime()});
  if(state.activity.length>10) state.activity.length=10;
  persist();
  if(currentView==='home') renderActivityFeed();
}

/* SETTINGS */
function renderSettings(){
  const n = $('#profile-name'); if(n) n.value = state.user.name || '';
  const e = $('#profile-email'); if(e) e.value = state.user.email || '';
  const r = $('#profile-role'); if(r) r.value = state.user.role || 'مدير النظام';
  const anon = $('#set-anon'); if(anon) anon.checked = !!state.settings.anonDefault;
  const ret = $('#set-retention'); if(ret) ret.value = state.settings.retention || '90';
  const snd = $('#set-sound'); if(snd) snd.checked = !!state.settings.sound;
  const dsk = $('#set-desktop'); if(dsk) dsk.checked = !!state.settings.desktopNotif;
  const ar = $('#set-autoreply'); if(ar) ar.checked = !!state.settings.autoReply;
  updateImagePreviews();
}
function saveProfile(){
  const name = $('#profile-name').value.trim();
  const email = $('#profile-email').value.trim();
  const role = $('#profile-role').value;
  if(!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    toast('يرجى إدخال اسم وبريد إلكتروني صحيح','warn'); return;
  }
  state.user = {name, email, role};
  persist();
  updateUserUI();
  addLog(`تحديث الملف الشخصي: ${name} (${role})`, 'info');
  toast('تم حفظ بيانات الملف الشخصي','success');
}
function toggleSetting(key, on, label){
  state.settings[key] = on;
  persist();
  toast(`${on?'تم تفعيل':'تم إيقاف'} ${label}`, on?'success':'info');
  addLog(`${on?'تفعيل':'إيقاف'} ${label}`, 'info');
}
function setRetention(v){
  state.settings.retention = v;
  persist();
  const map = {'30':'30 يوماً','90':'90 يوماً','180':'6 أشهر','365':'سنة'};
  toast(`تم ضبط مدة الاحتفاظ بالبيانات: ${map[v]||v}`, 'success');
  addLog(`تغيير سياسة الاحتفاظ بالبيانات إلى ${map[v]||v}`, 'info');
}

/* CMDK */
const COMMANDS = [
  {id:'home', group:'الصفحات', icon:'home', title:'الرئيسية', sub:'لوحة المؤشرات والرصد', run:()=>navigate('home')},
  {id:'cases', group:'الصفحات', icon:'folder', title:'البلاغات والحالات', sub:'إدارة البلاغات ومتابعة الإحالات', run:()=>navigate('cases')},
  {id:'assistants', group:'الصفحات', icon:'bot', title:'إدارة المساعدين', sub:'شخصيات المساعدين وتخصصاتهم', run:()=>navigate('assistants')},
  {id:'knowledge', group:'الصفحات', icon:'book', title:'قاعدة المعرفة', sub:'الإرشادات ومختبر المطابقة', run:()=>navigate('knowledge')},
  {id:'integrations', group:'الصفحات', icon:'plug', title:'الربط والتكامل', sub:'القنوات، مزودو AI، مفاتيح API', run:()=>navigate('integrations')},
  {id:'settings', group:'الصفحات', icon:'gear', title:'الإعدادات', sub:'الهوية البصرية والخصوصية', run:()=>navigate('settings')},
  {id:'openbot', group:'إجراءات سريعة', icon:'message', title:'فتح المساعد الذكي', sub:'محادثة مباشرة مع مساعد مناصرة 2', run:()=>openBot()},
  {id:'newcase', group:'إجراءات سريعة', icon:'plus', title:'تسجيل بلاغ جديد', sub:'فتح نموذج بلاغ مجهول/مسجل', run:()=>openNewCaseModal()},
  {id:'newkb', group:'إجراءات سريعة', icon:'book', title:'إضافة إرشاد لقاعدة المعرفة', sub:'إضافة محتوى إرشادي جديد', run:()=>openKbModal()},
  {id:'testwa', group:'إجراءات سريعة', icon:'plug', title:'اختبار قناة واتساب', sub:'الانتقال لصفحة الربط وبدء اختبار الاتصال', run:()=>{ navigate('integrations'); switchIntegrationTab('channels'); setTimeout(()=>{ const b=$('#test-btn-whatsapp'); if(b) testChannel('whatsapp',b); }, 250); }},
  {id:'newkey', group:'إجراءات سريعة', icon:'lock', title:'توليد مفتاح API جديد', sub:'إنشاء مفتاح ربط جديد للخدمات', run:()=>{ navigate('integrations'); switchIntegrationTab('api'); setTimeout(()=>generateApiKey(), 200); }},
  {id:'export', group:'إجراءات سريعة', icon:'download', title:'تصدير الحالات CSV', sub:'تنزيل ملف البلاغات الحالي', run:()=>exportCasesCsv()},
  {id:'logout', group:'النظام', icon:'logout', title:'تسجيل الخروج', sub:'إغلاق الجلسة الحالية', run:()=>askLogout()}
];
function openCmdk(){
  $('#cmdk-backdrop').classList.add('open');
  const inp = $('#cmdk-input');
  inp.value = '';
  onCmdkInput('');
  setTimeout(()=>inp.focus(), 100);
}
function closeCmdk(){
  $('#cmdk-backdrop').classList.remove('open');
}
function onCmdkInput(q){
  const norm = normAr(q||'');
  cmdkFiltered = COMMANDS.filter(c=>!norm || normAr(c.title+' '+c.sub+' '+c.group).includes(norm));
  cmdkIndex = 0;
  renderCmdk();
}
function renderCmdk(){
  const list = $('#cmdk-list');
  if(!list) return;
  if(cmdkFiltered.length===0){
    list.innerHTML = '<div class="cmdk-empty">لا توجد نتائج مطابقة</div>';
    return;
  }
  let html = '';
  let lastGroup = '';
  cmdkFiltered.forEach((c,idx)=>{
    if(c.group!==lastGroup){
      lastGroup = c.group;
      html += `<div class="cmdk-group">${c.group}</div>`;
    }
    html += `<div class="cmdk-item ${idx===cmdkIndex?'active':''}" data-idx="${idx}" onclick="runCommand('${c.id}')" onmouseenter="setCmdkIndex(${idx})">
      <div class="ci">${ic(c.icon)}</div>
      <div><strong>${esc(c.title)}</strong><span>${esc(c.sub)}</span></div>
    </div>`;
  });
  list.innerHTML = html;
  hydrateIcons(list);
}
function setCmdkIndex(i){
  cmdkIndex = i;
  $$('.cmdk-item').forEach((el,idx)=>el.classList.toggle('active', idx===i));
}
function runCommand(id){
  const c = COMMANDS.find(x=>x.id===id);
  closeCmdk();
  if(c) setTimeout(()=>c.run(), 80);
}
function runCmdkSelected(){
  const c = cmdkFiltered[cmdkIndex];
  if(c) runCommand(c.id);
}