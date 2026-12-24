/* DEFAULT STATE DATA */
const DEFAULT_BOT_REPLY = `شكراً لتواصلكِ، تم تسجيل استفساركِ في النظام الداخلي الموحد بشكل آمن.\nيمكنكِ توضيح المزيد (مثل: تشهير، تهديد وابتزاز، اختراق حساب، دعم نفسي، استشارة قانونية) وسأوجّهكِ فوراً للإرشاد المناسب.\nإذا كان الأمر عاجلاً يمكنكِ اختيار **«تسجيل بلاغ مجهول»** وسيتم إنشاء بلاغ بسرية تامة.`;

const DEFAULT_STATE = {
  user: { name:'أ. أحلام عبدالله', role:'مدير النظام', email:'admin@cpcs.ye' },
  dynamicCases:0, dynamicChats:0, dynamicAnon:0,
  nextCaseNum:1049, nextChatRef:2052,
  range:'7d',
  cases:[
    { id:'#CPCS-1048', type:'تهديد وابتزاز', district:'صالة', channel:'واتساب', anonymous:true, severity:'high', status:'progress', time:'اليوم 10:42 ص', desc:'تتعرض سيدة لتهديد بنشر صور خاصة عبر واتساب من رقم مجهول يطالبها بمبلغ مالي مقابل عدم النشر. تم تقديم إرشادات أولية وتوثيق الأدلة.', timeline:[
      {time:'10:42 ص',title:'استلام البلاغ',desc:'بلاغ مجهول الهوية عبر واتساب.'},
      {time:'10:45 ص',title:'إرشاد آلي أولي',desc:'قدّم المساعد إرشادات عدم الدفع وحفظ الأدلة.'},
      {time:'11:10 ص',title:'إحالة أولية',desc:'تحويل الحالة لفريق الدعم النفسي والقانوني.'}
    ]},
    { id:'#CPCS-1047', type:'تشهير وتحريض', district:'المدينة', channel:'فيسبوك', anonymous:false, severity:'medium', status:'new', time:'اليوم 10:15 ص', desc:'منشورات تشهير وتحريض في مجموعة محلية على فيسبوك تستهدف ناشطة حقوقية، تتضمن اتهامات كاذبة ودعوات للنبذ.', timeline:[
      {time:'10:15 ص',title:'استلام البلاغ',desc:'بلاغ مسجل عبر صفحة CPCS على فيسبوك.'}
    ]},
    { id:'#CPCS-1046', type:'اختراق حسابات', district:'التربة', channel:'الويب', anonymous:true, severity:'high', status:'referred', time:'أمس 09:38 ص', desc:'اختراق حساب فيسبوك وصفحة ناشطة ونشر محتوى مسيء باسمها، مع محاولة ابتزاز عبر رسائل خاصة.', timeline:[
      {time:'09:38 ص',title:'استلام البلاغ',desc:'عبر المساعد الذكي على الموقع.'},
      {time:'09:55 ص',title:'إرشاد تقني',desc:'تفعيل التحقق بخطوتين وتغيير كلمات المرور.'},
      {time:'10:20 ص',title:'إحالة',desc:'إحالة للفريق التقني المختص.'}
    ]},
    { id:'#CPCS-1045', type:'تشهير وتحريض', district:'المعافر', channel:'فيسبوك', anonymous:true, severity:'medium', status:'closed', time:'أمس 08:12 ص', desc:'تعليقات كراهية وتحريض ضد معلمة في مجموعة محلية، تم توثيقها والإبلاغ عنها للمنصة وإغلاق الحالة بعد المعالجة.', timeline:[
      {time:'08:12 ص',title:'استلام البلاغ',desc:'بلاغ مجهول عبر فيسبوك.'},
      {time:'08:30 ص',title:'توثيق الأدلة',desc:'حفظ لقطات الشاشة والروابط.'},
      {time:'09:00 ص',title:'إبلاغ المنصة',desc:'إبلاغ مجموعة فيسبوك.'},
      {time:'11:00 ص',title:'إغلاق الحالة',desc:'تمت إزالة المحتوى المسيء.'}
    ]},
    { id:'#CPCS-1044', type:'تهديد وابتزاز', district:'موزع', channel:'واتساب', anonymous:true, severity:'high', status:'referred', time:'أمس 07:45 م', desc:'تهديد بنشر محادثات وصور خاصة وطلب مبالغ مالية، مع تكرار الاتصال من أرقام مختلفة.', timeline:[
      {time:'07:45 م',title:'استلام البلاغ',desc:'بلاغ مجهول عبر واتساب.'},
      {time:'08:00 م',title:'دعم نفسي أولي',desc:'تهدئة وشرح خطوات الأمان.'},
      {time:'08:20 م',title:'إحالة أمنية',desc:'تحويل للجهة المختصة.'}
    ]},
    { id:'#CPCS-1043', type:'تحرش رقمي', district:'المدينة', channel:'الويب', anonymous:true, severity:'medium', status:'progress', time:'أمس 06:20 م', desc:'رسائل تحرش وملاحقة إلكترونية عبر حسابات وهمية بعد مشاركة رأي في مساحة عامة.', timeline:[
      {time:'06:20 م',title:'استلام البلاغ',desc:'عبر المساعد الذكي على الموقع.'},
      {time:'06:35 ص',title:'إرشاد أولي',desc:'شرح خيارات الحظر والإبلاغ وتعزيز الخصوصية.'}
    ]},
    { id:'#CPCS-1042', type:'تشهير وتحريض', district:'صالة', channel:'فيسبوك', anonymous:false, severity:'low', status:'closed', time:'قبل يومين', desc:'حملة تشهير محدودة في تعليقات منشور عام، تم التعامل معها وإغلاق البلاغ بعد انتهاء المتابعة.', timeline:[
      {time:'قبل يومين',title:'استلام البلاغ',desc:'بلاغ مسجل.'},
      {time:'قبل يوم',title:'إغلاق',desc:'تمت معالجة البلاغ.'}
    ]},
    { id:'#CPCS-1041', type:'اختراق حسابات', district:'صالة', channel:'واتساب', anonymous:true, severity:'medium', status:'new', time:'قبل يومين', desc:'محاولة اختراق حساب واتساب عبر رابط مشبوه، وطلب مساعدة في تأمين الحساب واستعادة السيطرة.', timeline:[
      {time:'قبل يومين',title:'استلام البلاغ',desc:'بلاغ مجهول عبر واتساب.'}
    ]}
  ],
  recentChats:[
    {ref:'#CH-2051', subject:'تهديد وابتزاز بصور خاصة', channel:'الويب', time:'10:42 ص', status:'إرشاد أولي', tone:'green', anon:true},
    {ref:'#CH-2050', subject:'تشهير وخطاب كراهية', channel:'فيسبوك', time:'10:15 ص', status:'إحالة قانونية', tone:'blue', anon:false},
    {ref:'#CH-2049', subject:'اختراق حساب ناشطة', channel:'واتساب', time:'09:38 ص', status:'إرشاد تقني', tone:'green', anon:true},
    {ref:'#CH-2048', subject:'دعم نفسي — ضغط وتوتر', channel:'الويب', time:'أمس 08:10 م', status:'تم تقديم الدعم', tone:'purple', anon:true}
  ],
  kb:[
    {id:'KB-01', cat:'تشهير وتحريض', keywords:['سب','تشهير','فيسبوك','كراهية','تحريض','يسبوني','يشتموني','منشورات'], hits:42, active:true, answer:'نتفهم صعوبة الموقف، وخطاب الكراهية والتشهير الرقمي انتهاك مباشر لسلامتكِ وحقكِ في المشاركة الآمنة.\n**إرشادات فورية:**\n1. لا تتفاعلي مع المنشورات المسيئة وقومي بحظر الحساب المُعتدي.\n2. وثّقي الأدلة: لقطة شاشة + الرابط + التاريخ والوقت.\n3. أبلغي المنصة عبر خيار «الإبلاغ عن كراهية أو تحرش».\n4. يمكنكِ طلب إحالة قانونية أولية من المساعد لمتابعة البلاغ رسمياً.'},
    {id:'KB-02', cat:'تهديد وابتزاز', keywords:['ابتزاز','تهديد','صور','يبتزني','يهددني','فضيحة','يطالبني','يدفع'], hits:38, active:true, answer:'سلامتكِ أولاً، ولا تدفعي أي مبالغ ولا تستجيبي للضغوط مهما كانت.\n**خطوات آمنة:**\n1. أوقفي التواصل فوراً واحفظي رسائل التهديد كأدلة دون حذف المحادثة.\n2. لا ترسلي أي صور أو معلومات إضافية.\n3. وثّقي رقم المُعتدي وحسابه.\n4. تواصلي مع الجهة الأمنية المختصة عبر قنوات آمنة، ونحن نوفّر دعماً نفسياً وتقنياً فورياً.'},
    {id:'KB-03', cat:'اختراق حسابات', keywords:['اختراق','هكر','كلمة مرور','حسابي','تأمين','2FA','كلمة السر'], hits:21, active:true, answer:'لتعزيز سلامتكِ الرقمية فوراً:\n1. فعّلي التحقق بخطوتين (2FA) على واتساب وفيسبوك وبريدك الإلكتروني.\n2. غيّري كلمات المرور من جهاز آمن وموثوق.\n3. راجعي الجلسات النشطة وانهي أي جلسة غير معروفة.\n4. لا تفتحي أي روابط مجهولة أو رسائل تطلب رمز التحقق.'},
    {id:'KB-04', cat:'إرشاد قانوني', keywords:['قانوني','قانون','حقوق','إبلاغ','محامي','شرطة','نيابة','جرائم إلكترونية'], hits:19, active:true, answer:'في الإطار القانوني اليمني، التشهير والتهديد والابتزاز الإلكتروني انتهاكات يعاقب عليها القانون.\n**الإرشاد القانوني الأولي:**\n- اجمعي الأدلة الرقمية بشكل موثق (لقطات، روابط، أرقام).\n- يمكنكِ تقديم بلاغ لدى إدارة مكافحة الجرائم الإلكترونية أو النيابة المختصة.\n- احتفظي بإيصال البلاغ.\nفريق مناصرة 2 يقدّم دعماً قانونياً أولياً ومجانياً عبر قنواته الرسمية.'},
    {id:'KB-05', cat:'دعم نفسي', keywords:['نفسي','خوف','خايفة','ضغط','قلق','اكتئاب','تعبانة','حاسة','توتر'], hits:15, active:true, answer:'مشاعركِ طبيعية جداً في مثل هذه الظروف، وأنتِ لستِ وحدك.\n**دعم نفسي أولي:**\n- خذي نفساً عميقاً وابتعدي مؤقتاً عن الشاشات.\n- تحدثي مع شخص تثقين به.\n- تجنبي لوم الذات؛ المعتدي هو المسؤول.\nإذا استمر التوتر الشديد، ننصحكِ بجلسة دعم نفسي متخصصة عبر شبكة CPCS.'},
    {id:'KB-06', cat:'سلامة رقمية', keywords:['حماية','سلامة رقمية','خصوصية','كلمة سر','التحقق بخطوتين','أمان'], hits:12, active:true, answer:'نصائح سريعة للسلامة الرقمية:\n- استخدمي كلمات مرور طويلة وفريدة لكل حساب.\n- فعّلي التحقق بخطوتين.\n- راجعي إعدادات الخصوصية وحدّدي من يمكنه مراسلتك.\n- حدّثي التطبيقات وتجنبي الشبكات العامة غير الآمنة.\n- احتفظي بنسخ احتياطية من بياناتك المهمة.'},
    {id:'KB-07', cat:'تحرش رقمي', keywords:['تحرش','رسائل مزعجة','ملاحقة','صور غير لائقة','مضايقة'], hits:9, active:true, answer:'التحرش الرقمي والملاحقة الإلكترونية مرفوضان قانونياً وأخلاقياً.\n**خطوات عملية:**\n1. لا تتفاعلي مع المُتحرش ولا تردّي على الاستفزاز.\n2. احظري الحساب وأبلغي عنه داخل المنصة.\n3. احفظي الأدلة (لقطات + روابط + أرقام).\n4. اطلبي الدعم النفسي أو القانوني عبر المساعد.'},
    {id:'KB-08', cat:'عن المنظمة', keywords:['من أنتم','cpcs','مناصرة','المنظمة','المشروع','سبكس'], hits:7, active:true, answer:'نحن **مركز دراسات السلام والمناخ (CPCS)**، منظمة مجتمع مدني يمنية غير ربحية تسعى لبناء السلام البيئي والمجتمعي والتنمية المستدامة.\nمشروع **مناصرة 2** يهدف لتعزيز الصمود الرقمي للنساء ومكافحة العنف الرقمي في اليمن عبر منصة رقمية، خريطة تفاعلية، ومساعد ذكي بالعربية واللهجة اليمنية.'}
  ],
  channels:{
    whatsapp:{ name:'WhatsApp Cloud API', connected:true, latency:184, lastTest:'10:30 ص', phoneId:'109876543210987', token:'EAAGm0PX4ZCpsBA...demo', hook:'https://api.cpcs-yemen.org/webhook/whatsapp' },
    facebook:{ name:'Facebook Messenger', connected:true, latency:212, lastTest:'10:28 ص', pageId:'CPCS.Yemen.Official', token:'EAAFB...demo-token', verify:'cpcs_verify_2025' },
    web:{ name:'الموقع الإلكتروني (Widget)', connected:true, latency:96, lastTest:'09:55 ص', domains:'cpcs-yemen.org, www.cpcs-yemen.org', embed:'<script src="https://cdn.cpcs-yemen.org/widget.js" data-bot="mansara2" async><\/script>' }
  },
  assistants:[
    {id:'main', name:'مساعد CPCS الرئيسي', spec:'إرشاد عام وسلامة رقمية', lang:'عربي + لهجة يمنية', channels:['واتساب','فيسبوك','الويب'], active:true, chats:384, rating:94, welcome:'مرحباً بكِ في مساعد CPCS. أنا هنا لتقديم إرشادات أولية آمنة وسرية حول السلامة الرقمية والعنف الرقمي.', model:'cpcs-ar-ym-v1'},
    {id:'legal', name:'المساعد القانوني', spec:'حقوق المرأة والقانون اليمني', lang:'عربي فصيح + يمني', channels:['الويب','واتساب'], active:true, chats:96, rating:91, welcome:'أهلاً بكِ، أساعدكِ في فهم حقوقكِ القانونية وخطوات الإبلاغ الرسمية ومتابعة البلاغات.', model:'cpcs-legal-v1'},
    {id:'psych', name:'مساعد الدعم النفسي', spec:'احتواء أولي وتقليل التوتر', lang:'لهجة يمنية مبسطة', channels:['الويب'], active:true, chats:74, rating:96, welcome:'أهلاً بكِ، أنا معكِ للاستماع وتقديم دعم أولي يساعدكِ على تهدئة التوتر وطلب المساعدة المناسبة.', model:'cpcs-psych-v1'}
  ],
  apiKeys:[
    {id:'k1', name:'لوحة التحكم الإدارية', key:'cpcs_admin_3f9a8e2c1b4d', date:'25 نوفمبر 2025', active:true},
    {id:'k2', name:'خدمة الخريطة التفاعلية', key:'cpcs_map_7c2e1a5f9d3b', date:'28 نوفمبر 2025', active:true}
  ],
  logs:[
    {msg:'اختبار اتصال ناجح: WhatsApp Cloud API (184ms)', type:'success', time:'10:30 ص'},
    {msg:'اختبار اتصال ناجح: Facebook Messenger (212ms)', type:'success', time:'10:28 ص'},
    {msg:'تفعيل قناة الموقع الإلكتروني (Widget)', type:'info', time:'09:55 ص'},
    {msg:'تحديث قاعدة المعرفة: إضافة إرشاد التحرش الرقمي', type:'info', time:'أمس 07:20 م'}
  ],
  notifs:[
    {id:'n1', ic:'folder', tone:'blue', title:'بلاغ جديد #CPCS-1048', sub:'تهديد وابتزاز — صالة', time:'10:42 ص', read:false, view:'cases'},
    {id:'n2', ic:'message', tone:'green', title:'محادثة جديدة #CH-2051', sub:'المساعد الذكي — الويب', time:'10:42 ص', read:false, view:'home'},
    {id:'n3', ic:'plug', tone:'green', title:'اتصال ناجح بقناة واتساب', sub:'زمن الاستجابة 184ms', time:'10:30 ص', read:true, view:'integrations'},
    {id:'n4', ic:'book', tone:'amber', title:'تم تحديث قاعدة المعرفة', sub:'إضافة إرشاد التحرش الرقمي', time:'أمس', read:true, view:'knowledge'}
  ],
  activity:[
    {ic:'📥', tone:'green', title:'بلاغ جديد #CPCS-1048', sub:'تهديد وابتزاز • صالة • واتساب', time:'10:42 ص'},
    {ic:'💬', tone:'blue', title:'محادثة جديدة #CH-2051', sub:'المساعد الذكي • الويب', time:'10:42 ص'},
    {ic:'🔌', tone:'green', title:'اختبار اتصال ناجح: WhatsApp', sub:'184ms', time:'10:30 ص'},
    {ic:'📝', tone:'amber', title:'تحديث قاعدة المعرفة', sub:'إرشاد التحرش الرقمي', time:'09:55 ص'},
    {ic:'🔔', tone:'red', title:'بلاغ عاجل من تعز', sub:'اختراق حساب ناشطة', time:'09:38 ص'}
  ],
  ai:{ provider:'hybrid', model:'cpcs-ar-ym-v1', apiKey:'sk-proj-cpcs-demo-key-2025', temp:0.4, dialect:true, strictFilter:true, piiMask:true, dialects:['تعزية','صنعانية','عدنية','حضرمية'] },
  settings:{ anonDefault:true, retention:'90', sound:true, desktopNotif:false, autoReply:true },
  webhookEvents:{ messages:true, reports:true, referrals:true, kb:false },
  chat:[],
  anon:true
};

let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
let chatFlow = null;
let pendingConfirm = null;
let pendingConfirmDanger = true;
let currentView = 'home';
let integrationTab = 'channels';
let logsFilter = 'all';
let donutSegments = [];
let activeDonut = -1;
let cmdkIndex = 0;
let cmdkFiltered = [];
let kbTestTimer = null;
let selectedRole = 'مدير النظام';
let currentCaseId = null;
let passVisible = false;

/* PERSISTENCE */
function persist(){
  const skip = ['casesFilter','kbFilter'];
  const data = {};
  Object.keys(DEFAULT_STATE).forEach(k=>{ if(!skip.includes(k)) data[k]=state[k]; });
  try{ localStorage.setItem('cpcs_state_v3', JSON.stringify(data)); }catch(e){}
}
function loadState(){
  const raw = localStorage.getItem('cpcs_state_v3');
  if(!raw) return;
  try{
    const saved = JSON.parse(raw);
    Object.keys(DEFAULT_STATE).forEach(k=>{ if(saved[k]!==undefined) state[k]=saved[k]; });
    state.settings = {...DEFAULT_STATE.settings, ...(saved.settings||{})};
    state.ai = {...DEFAULT_STATE.ai, ...(saved.ai||{})};
    state.channels = {...DEFAULT_STATE.channels, ...(saved.channels||{})};
    ['whatsapp','facebook','web'].forEach(k=>{ state.channels[k] = {...DEFAULT_STATE.channels[k], ...(state.channels[k]||{})}; });
    state.webhookEvents = {...DEFAULT_STATE.webhookEvents, ...(saved.webhookEvents||{})};
  }catch(e){ console.warn(e); }
}