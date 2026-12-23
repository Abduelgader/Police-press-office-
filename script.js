/* منصة المكتب الصحفي للشرطة (نسخة أولى)
   واجهة ثابتة + Supabase عبر REST مباشرة (بلا مكتبات خارجية).
   بلا تهيئة Supabase تعمل في وضع معاينة محلي ببيانات تجريبية موسومة. */
"use strict";
const CFG = window.PLATFORM_CONFIG || {};
const SUPABASE_ON = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const TYPES = ["ضبطية وإنجاز","بيان رسمي","اجتماع ولجنة أمن","خدمة وافتتاح مركز","دعوة استلام مضبوطات","تنبيه وتوعية","قبول وتوظيف","برنامج إعلامي","فيديو توثيقي","نفي وتوضيح"];
const STATES = ["الخرطوم","الجزيرة","البحر الأحمر","نهر النيل","كسلا","القضارف","شمال كردفان","جنوب كردفان","النيل الأبيض","النيل الأزرق","سنار","شمال دارفور","جنوب دارفور","غرب دارفور","شرق دارفور","وسط دارفور","الشمالية","غرب كردفان"];
const UNITS = ["المكتب الصحفي","مباحث الولاية","المباحث المركزية","مكافحة المخدرات","المرور","السجل المدني","الجوازات والهجرة","رئاسة الشرطة","الآلية المشتركة","مباحث التموين وحماية المستهلك"];

/* منشورات تجريبية بصياغة عامة موسومة، لا تنسخ نصوص فيسبوك.
   تُستبدل بالمحتوى الرسمي عند التهيئة. */
const DEMO_POSTS = [
 {id:"d1",slug:"demo-pinned-welcome",title:"منصة المكتب الصحفي: أخبار وإعلانات الشرطة في أرشيف واحد قابل للبحث",summary:"منشور تجريبي مثبّت يشرح هدف المنصة: كل خبر مصنّف بالولاية والإدارة ونوعه، مع أرقام طوارئ وخدمات واستعلامات بلا حساب.",body:"منشور تجريبي للمعاينة.\n\nهذه المنصة تجمع أخبار وإعلانات المكتب الصحفي للشرطة في مكان واحد، مصنّفة بنوع الخبر والولاية والإدارة، مع بحث في الأرشيف ومشاركة سريعة عبر واتساب وفيسبوك.\n\nالتعليقات والنقاش يبقيان في صفحتنا على فيسبوك، وهذه المنصة بمثابة الجريدة الرسمية للمكتب.",type:"بيان رسمي",state:"الخرطوم",locality:"",unit:"المكتب الصحفي",event_date:"2026-12-23",published_at:"2026-12-23T09:00:00+02:00",updated_at:"2026-12-23T09:00:00+02:00",tags:["منشور تجريبي","تعريف بالمنصة"],image_url:"",image_alt:"",pinned:true,urgent:false,status:"published",reference:"SPP-2026-0001",claim_place:"",claim_deadline:""},
 {id:"d2",slug:"demo-seizure-gezira",title:"مباحث ولاية تضبط شبكة سرقات وتسترد مسروقات (منشور تجريبي)",summary:"مثال تجريبي لصيغة خبر ضبطية: عنوان واضح، ولاية، وحدة، وملخص قصير قبل التفاصيل.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nتمكنت مباحث الولاية من ضبط عدد من المتهمين في بلاغات سرقة، واسترداد مسروقات متنوعة، واتخاذ الإجراءات القانونية في مواجهتهم تمهيداً لتقديمهم للمحاكمة.\n\nيُنشر الخبر الحقيقي هنا بنص المكتب الصحفي المعتمد، مع طمس وجوه المتهمين وصياغة تحفظ افتراض البراءة.",type:"ضبطية وإنجاز",state:"الجزيرة",locality:"ود مدني",unit:"مباحث الولاية",event_date:"2026-12-22",published_at:"2026-12-22T18:30:00+02:00",updated_at:"2026-12-22T18:30:00+02:00",tags:["منشور تجريبي","مباحث"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"SPP-2026-0002",claim_place:"",claim_deadline:""},
 {id:"d3",slug:"demo-claim-property",title:"دعوة لأصحاب مسروقات مضبوطة لمراجعة قسم الشرطة (منشور تجريبي)",summary:"مثال تجريبي لدعوة استلام: مكان المراجعة وموعد انتهاء الدعوة يظهران في حقول واضحة، وتُؤرشف الدعوة بعد انتهائها.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nيدعو المكتب الصحفي أصحاب المسروقات المضبوطة في الحملة الأخيرة لمراجعة قسم الشرطة المحدد أدناه مصحوبين بما يثبت الملكية، خلال الموعد الموضح في بيانات المنشور.",type:"دعوة استلام مضبوطات",state:"البحر الأحمر",locality:"بورتسودان",unit:"الآلية المشتركة",event_date:"2026-12-21",published_at:"2026-12-21T12:00:00+02:00",updated_at:"2026-12-21T12:00:00+02:00",tags:["منشور تجريبي","استلام مسروقات"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"SPP-2026-0003",claim_place:"قسم شرطة (يُحدد رسمياً)",claim_deadline:"2027-01-15"},
 {id:"d4",slug:"demo-security-committee",title:"لجنة ضبط الأمن تستعرض حصيلة الحملات وخطط الانتشار (منشور تجريبي)",summary:"مثال تجريبي لخبر اجتماعات ولجان أمن بالأرقام، كما يرد في منشورات الصفحة عادة.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nاستعرضت لجنة ضبط الأمن وفرض هيبة الدولة حصيلة الحملات المنفذة وخطط الانتشار والدوريات، ووجهت بمواصلة العمل لحفظ الأمن وخدمة المواطنين.",type:"اجتماع ولجنة أمن",state:"الخرطوم",locality:"",unit:"رئاسة الشرطة",event_date:"2026-12-20",published_at:"2026-12-20T20:00:00+02:00",updated_at:"2026-12-20T20:00:00+02:00",tags:["منشور تجريبي","لجنة أمن"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"SPP-2026-0004",claim_place:"",claim_deadline:""},
 {id:"d5",slug:"demo-civil-registry",title:"استعادة خدمات السجل المدني والرقم الوطني بمراكز جديدة (منشور تجريبي)",summary:"مثال تجريبي لخبر خدمي يربط القارئ بقسم الخدمات وإجراءات الرقم الوطني.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nتواصل الإدارة العامة للسجل المدني استعادة خدمات البصمة المدنية واستخراج الرقم الوطني بمراكز الخدمة، وتفاصيل الإجراءات في قسم الخدمات بالمنصة بعد اعتماد نصها الرسمي.",type:"خدمة وافتتاح مركز",state:"نهر النيل",locality:"عطبرة",unit:"السجل المدني",event_date:"2026-12-19",published_at:"2026-12-19T11:00:00+02:00",updated_at:"2026-12-19T11:00:00+02:00",tags:["منشور تجريبي","سجل مدني","رقم وطني"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"SPP-2026-0005",claim_place:"",claim_deadline:""},
 {id:"d6",slug:"demo-anti-narcotics",title:"مكافحة المخدرات تحبط محاولة تهريب وتضبط المتهم (منشور تجريبي)",summary:"مثال تجريبي لخبر مكافحة مخدرات بصياغة مقتضبة ومحايدة.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nأحبطت مكافحة المخدرات محاولة تهريب مواد مخدرة وضبطت المتهم، واتخذت الإجراءات القانونية في مواجهته.",type:"ضبطية وإنجاز",state:"شمال كردفان",locality:"الأبيض",unit:"مكافحة المخدرات",event_date:"2026-12-18",published_at:"2026-12-18T16:45:00+02:00",updated_at:"2026-12-18T16:45:00+02:00",tags:["منشور تجريبي","مخدرات"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"SPP-2026-0006",claim_place:"",claim_deadline:""},
 {id:"d7",slug:"demo-tv-program",title:"برامج إعلامية باستضافة منسوبي الشرطة هذا الأسبوع (منشور تجريبي)",summary:"مثال تجريبي لإعلان برامج تلفزيونية وإذاعية يستضيف منسوبي الشرطة.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nتستضيف برامج تلفزيون وإذاعة السودان هذا الأسبوع عدداً من منسوبي الشرطة للحديث عن الأمن والخدمات والتوعية، ويُعلن الجدول التفصيلي في النص الرسمي.",type:"برنامج إعلامي",state:"الخرطوم",locality:"",unit:"المكتب الصحفي",event_date:"2026-12-17",published_at:"2026-12-17T10:00:00+02:00",updated_at:"2026-12-17T10:00:00+02:00",tags:["منشور تجريبي","ساهرون","تلفزيون"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"SPP-2026-0007",claim_place:"",claim_deadline:""},
 {id:"d8",slug:"demo-awareness-extortion",title:"تنبيه توعوي: احذروا الابتزاز الإلكتروني والصور المفبركة (منشور تجريبي)",summary:"مثال تجريبي لتنبيه توعوي قصير قابل للمشاركة السريعة.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nينبه المكتب الصحفي إلى خطورة الابتزاز الإلكتروني واستخدام صور مفبركة، ويدعو المتضررين لعدم الاستجابة للمبتزين والتوجه لأقرب قسم شرطة أو قنوات الإبلاغ الرسمية.",type:"تنبيه وتوعية",state:"الخرطوم",locality:"بحري",unit:"المباحث المركزية",event_date:"2026-12-16",published_at:"2026-12-16T14:20:00+02:00",updated_at:"2026-12-16T14:20:00+02:00",tags:["منشور تجريبي","توعية","ابتزاز إلكتروني"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"SPP-2026-0008",claim_place:"",claim_deadline:""},
 {id:"d9",slug:"demo-documentary",title:"فيديو توثيقي: استعادة الأنظمة وقواعد البيانات (منشور تجريبي)",summary:"مثال تجريبي لمنشور فيديو توثيقي، يُعرض بصورة غلاف ولا يعمل تلقائياً احتراماً للشبكات الضعيفة.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nيعرض المكتب الصحفي فيلماً توثيقياً عن جهود استعادة الأنظمة وقواعد البيانات وخدمات الهوية، ويُربط الفيديو الرسمي هنا عند الاعتماد.",type:"فيديو توثيقي",state:"الخرطوم",locality:"",unit:"المكتب الصحفي",event_date:"2026-12-15",published_at:"2026-12-15T19:00:00+02:00",updated_at:"2026-12-15T19:00:00+02:00",tags:["منشور تجريبي","توثيقي"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"SPP-2026-0009",claim_place:"",claim_deadline:""}
];

const LS_POSTS = "spp_preview_posts", LS_INQ = "spp_preview_inquiries", LS_THEME = "spp_theme", LS_DATA = "spp_data_saver";
let posts = [], inquiries = [], adminToken = sessionStorage.getItem("spp_admin_token") || "";
let filters = { type:"الكل", state:"", unit:"", q:"", shown: CFG.POSTS_PER_PAGE || 6 };
let siteSettings = { logo_url:"", cover_url:"" };
let filtersOpen = false;
const ICON_FB = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21.9v-7.4h2.5l.4-2.9h-2.9V9.7c0-.8.2-1.4 1.4-1.4h1.6V5.7c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2H7.8v2.9h2.5v7.4h3.2z"/></svg>';
const ICON_SEARCH = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>';
const ICON_FILTER = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h13M21 18h-1"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="19" cy="18" r="2"/></svg>';
const ICON_EYE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>';
const ICON_MOON = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';
const ICON_SUN = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const ICON_PHONE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>';
function logoSrc(){ return siteSettings.logo_url || CFG.LOGO_PATH || "logo.jpg"; }
async function loadSettings(){
  try{
    if(!SUPABASE_ON){ siteSettings = {...siteSettings, ...(JSON.parse(localStorage.getItem("spp_settings"))||{})}; }
    else{
      const rows = await sbFetch("/rest/v1/site_settings?select=key,value");
      (rows||[]).forEach(r=>{ if(r.key in siteSettings) siteSettings[r.key]=r.value||""; });
    }
  }catch(e){ /* جدول الإعدادات لم يُنشأ بعد: تبقى القيم الافتراضية */ }
  const bl=$("#brand-logo"); if(bl) bl.src=logoSrc();
}

function toast(msg){ const t=$("#toast"); t.textContent=msg; t.hidden=false; clearTimeout(t._h); t._h=setTimeout(()=>t.hidden=true,3200); }
function fmtDate(iso){ if(!iso) return "—"; const d=new Date(iso); return isNaN(d)?esc(iso):d.toLocaleDateString("ar-SD",{year:"numeric",month:"long",day:"numeric"}); }
function fmtDateTime(iso){ if(!iso) return "—"; const d=new Date(iso); return isNaN(d)?esc(iso):d.toLocaleString("ar-SD",{year:"numeric",month:"long",day:"numeric",hour:"numeric",minute:"2-digit"}); }
function normalizeAr(s){ return String(s||"").replace(/[ً-ٰٟ]/g,"").replace(/[إأآا]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي").toLowerCase().trim(); }
function slugify(s){ const base=normalizeAr(s).replace(/[^a-z0-9\u0600-\u06FF]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60); return base || ("post-"+Date.now()); }
function isDemo(p){ return (p.tags||[]).includes("منشور تجريبي"); }

/* ---------- طبقة البيانات ---------- */
function loadPreview(){
  try{ posts = JSON.parse(localStorage.getItem(LS_POSTS)) || structuredClone(DEMO_POSTS); }
  catch(e){ posts = structuredClone(DEMO_POSTS); }
  try{ inquiries = JSON.parse(localStorage.getItem(LS_INQ)) || []; }catch(e){ inquiries = []; }
}
function savePreview(){ localStorage.setItem(LS_POSTS, JSON.stringify(posts)); localStorage.setItem(LS_INQ, JSON.stringify(inquiries)); }

async function sbFetch(path, opts={}){
  const headers = { "apikey": CFG.SUPABASE_ANON_KEY, "Content-Type":"application/json", ...(opts.headers||{}) };
  headers["Authorization"] = "Bearer " + (opts.token || CFG.SUPABASE_ANON_KEY);
  const res = await fetch(CFG.SUPABASE_URL.replace(/\/$/,"") + path, { ...opts, headers });
  if(!res.ok){ const txt = await res.text().catch(()=> ""); throw new Error("Supabase " + res.status + " " + txt.slice(0,180)); }
  if(res.status === 204) return null;
  const txt = await res.text(); return txt ? JSON.parse(txt) : null;
}
async function loadPosts(){
  if(!SUPABASE_ON){ loadPreview(); return; }
  const q = adminToken
    ? "/rest/v1/posts?select=*&order=published_at.desc.nullslast"
    : "/rest/v1/posts?select=*&status=eq.published&order=published_at.desc.nullslast";
  posts = await sbFetch(q, { token: adminToken || undefined });
}
async function loadInquiries(){
  if(!SUPABASE_ON){ loadPreview(); return; }
  inquiries = await sbFetch("/rest/v1/inquiries?select=*&order=created_at.desc", { token: adminToken });
}
function publishedPosts(){ const now=new Date(); return posts.filter(p=>p.status==="published" && (!p.published_at || new Date(p.published_at)<=now)); }

/* ---------- العرض العام ---------- */
function badges(p){
  return `<div class="badges">
    ${p.urgent?'<span class="badge urgent">عاجل</span>':""}
    <span class="badge type">${esc(p.type)}</span>
    ${p.state?`<span class="badge">${esc(p.state)}</span>`:""}
    ${p.unit?`<span class="badge">${esc(p.unit)}</span>`:""}
    ${isDemo(p)?'<span class="badge demo">تجريبي</span>':""}
  </div>`;
}
function cardHtml(p, pinned=false){
  const media = p.image_url
    ? `<a class="card-media" href="#/p/${encodeURIComponent(p.slug)}"><img src="${esc(p.image_url)}" alt="${esc(p.image_alt||"")}" loading="lazy"></a>`
    : "";
  const shareText = encodeURIComponent(p.title+"\n"+postUrl(p));
  return `<article class="card ${pinned?"pinned-card":""}">
    <div class="card-head">
      <img class="card-avatar" src="${esc(logoSrc())}" alt="">
      <div class="card-head-text">
        <strong>المكتب الصحفي للشرطة</strong>
        <small>${fmtDate(p.published_at)}${p.reference?` · <bdi>${esc(p.reference)}</bdi>`:""}</small>
      </div>
      ${pinned?'<span class="badge pin">مثبّت</span>':""}
    </div>
    <div class="card-body">${badges(p)}
      <h3><a href="#/p/${encodeURIComponent(p.slug)}">${esc(p.title)}</a></h3>
      <p class="summary">${esc(p.summary||"")}</p>
    </div>
    ${media}
    <div class="card-actions">
      <a href="#/p/${encodeURIComponent(p.slug)}">اقرأ البيان</a>
      <a target="_blank" rel="noopener" href="https://wa.me/?text=${shareText}">مشاركة واتساب</a>
      <button type="button" data-copy-link="${esc(p.slug)}">نسخ الرابط</button>
    </div>
  </article>`;
}
function pageInfoHtml(pubCount){
  return `<aside class="page-info" aria-label="معلومات الصفحة">
    <div class="page-cover" ${siteSettings.cover_url?`style="background-image:url('${esc(siteSettings.cover_url)}')"`:""}></div>
    <img class="page-logo" src="${esc(logoSrc())}" alt="شعار المكتب الصحفي">
    <h2>المكتب الصحفي للشرطة</h2>
    <p class="page-about">منصة الأخبار والإعلانات والخدمات الرسمية: ضبطيات الولايات، البيانات، دعوات استلام المفقودات، وإجراءات الخدمات — في أرشيف واحد قابل للبحث والفلترة.</p>
    <div class="page-facts">
      <span><b>${pubCount}</b> ${pubCount===1?"منشور":"منشوراً"} في الأرشيف</span>
      <span>التعليقات في صفحتنا على فيسبوك</span>
    </div>
    <a class="page-emergency" href="tel:999">${ICON_PHONE}<span>للطوارئ اتصل</span><bdi>999</bdi></a>
    <nav class="page-links" aria-label="روابط سريعة">
      <a href="#/services">الخدمات وأرقام الطوارئ</a>
      <a href="#/inquiry">إرسال استعلام</a>
      <a href="#/about">التحقق وسياسة النشر</a>
      <a class="fb-link" href="https://www.facebook.com/s.policepressoffice" target="_blank" rel="noopener" aria-label="صفحتنا في فيسبوك">${ICON_FB}<span>فيسبوك</span></a>
    </nav>
  </aside>`;
}
function bindCopyButtons(){
  document.querySelectorAll("[data-copy-link]").forEach(b=>b.onclick=()=>{
    const p=publishedPosts().find(x=>x.slug===b.dataset.copyLink);
    if(p) copyText(postUrl(p),"اتنسخ الرابط ✓");
  });
}
function filteredPosts(){
  const q = normalizeAr(filters.q);
  return publishedPosts().filter(p=>{
    if(filters.type!=="الكل" && p.type!==filters.type) return false;
    if(filters.state && p.state!==filters.state) return false;
    if(filters.unit && p.unit!==filters.unit) return false;
    if(q){
      const hay = normalizeAr([p.title,p.summary,p.body,p.state,p.locality,p.unit,p.type,(p.tags||[]).join(" "),p.reference].join(" "));
      if(!hay.includes(q)) return false;
    }
    return true;
  }).sort((a,b)=>new Date(b.published_at||0)-new Date(a.published_at||0));
}
function renderHome(){
  const pub = publishedPosts();
  const pinned = pub.find(p=>p.pinned);
  const list = filteredPosts().filter(p=>!pinned || filters.type!=="الكل" || filters.q || filters.state || filters.unit ? true : p.id!==pinned.id);
  const shown = list.slice(0, filters.shown);
  $("#main").innerHTML = `
  <div class="home-layout">
  ${pageInfoHtml(pub.length)}
  <div class="home-feed">
  <section class="hero">
    <div class="gold-rule"></div>
    <h1>أخبار وإعلانات الشرطة… مصنّفة وقابلة للبحث</h1>
    <p>خلاصة رسمية من المكتب الصحفي: ضبطيات الولايات، البيانات، دعوات الاستلام، والخدمات — بلا حساب وبلا تعليقات، والتعليق يبقى في فيسبوك.</p>
    <div class="hero-stats"><span>${pub.length} ${pub.length===1?"منشور":"منشوراً"} في الأرشيف</span><span>فلترة بالولاية والإدارة</span><span>بحث في الأرشيف</span><span>خفيف على الشبكات الضعيفة</span></div>
  </section>
  ${pinned && filters.type==="الكل" && !filters.q && !filters.state && !filters.unit?`<h2 class="section-title">منشور مثبّت</h2><div class="feed">${cardHtml(pinned,true)}</div>`:""}
  <h2 class="section-title">آخر الأخبار والإعلانات</h2>
  <section class="filters" aria-label="بحث وفلاتر">
    <form class="search-bar" id="search-form" role="search">
      <span class="search-ic" aria-hidden="true">${ICON_SEARCH}</span>
      <input id="f-q" type="search" placeholder="ابحث في الأرشيف… مثال: ضبطية الجزيرة" value="${esc(filters.q)}" aria-label="بحث في الأرشيف">
      ${filters.q?'<button type="button" class="search-clear" id="f-clear-q" aria-label="مسح البحث">✕</button>':""}
      <button type="submit" class="btn search-btn">بحث</button>
      <button type="button" class="btn ghost filter-btn ${filtersOpen?"open":""}" id="f-toggle" aria-expanded="${filtersOpen}" aria-controls="filter-panel">
        ${ICON_FILTER} فلتر${(filters.type!=="الكل"||filters.state||filters.unit)?` <span class="filter-count">${[filters.type!=="الكل",!!filters.state,!!filters.unit].filter(Boolean).length}</span>`:""}
      </button>
    </form>
    <div class="filter-panel ${filtersOpen?"open":""}" id="filter-panel" ${filtersOpen?"":"hidden"}>
      <div class="filter-panel-head">
        <strong>خيارات الفلترة</strong>
        ${(filters.type!=="الكل"||filters.state||filters.unit||filters.q)?'<button type="button" class="link-btn" id="f-reset">مسح الكل</button>':""}
      </div>
      <p class="filter-label">نوع الخبر</p>
      <div class="chips" aria-label="نوع الخبر">
        ${["الكل",...TYPES].map(t=>`<button type="button" class="chip ${filters.type===t?"active":""}" data-type="${esc(t)}" aria-pressed="${filters.type===t}">${esc(t)}</button>`).join("")}
      </div>
      <div class="filter-grid">
        <label class="field">الولاية<select id="f-state"><option value="">كل الولايات</option>${STATES.map(s=>`<option ${filters.state===s?"selected":""}>${esc(s)}</option>`).join("")}</select></label>
        <label class="field">الإدارة / الوحدة<select id="f-unit"><option value="">كل الإدارات</option>${UNITS.map(s=>`<option ${filters.unit===s?"selected":""}>${esc(s)}</option>`).join("")}</select></label>
      </div>
      <div class="filter-panel-foot">
        <button type="button" class="btn gold small" id="f-apply">عرض النتائج</button>
        <button type="button" class="btn ghost small" id="f-close">إغلاق</button>
      </div>
    </div>
  </section>
  ${shown.length?`<div class="feed">${shown.map(p=>cardHtml(p)).join("")}</div>`
    :`<div class="empty">لا توجد منشورات مطابقة. جرّب تخفيف الفلاتر أو كلمة بحث أخرى.</div>`}
  ${list.length>filters.shown?`<div class="center"><button class="btn ghost" id="btn-more" type="button">عرض المزيد (${list.length-filters.shown} متبقٍ)</button></div>`:""}
  </div>
  </div>`;
  bindCopyButtons();
  document.querySelectorAll("[data-type]").forEach(b=>b.onclick=()=>{filters.type=b.dataset.type;filters.shown=CFG.POSTS_PER_PAGE||6;renderHome();});
  const fr=$("#f-reset"); if(fr) fr.onclick=()=>{filters={type:"الكل",state:"",unit:"",q:"",shown:CFG.POSTS_PER_PAGE||6};renderHome();};
  $("#f-toggle").onclick=()=>{filtersOpen=!filtersOpen;renderHome();};
  const fc=$("#f-close"); if(fc) fc.onclick=()=>{filtersOpen=false;renderHome();};
  const fa=$("#f-apply"); if(fa) fa.onclick=()=>{filtersOpen=false;renderHome();
    const feed=$(".feed,.empty"); if(feed) feed.scrollIntoView({behavior:"smooth",block:"start"});};
  $("#search-form").onsubmit=e=>{e.preventDefault();filters.q=$("#f-q").value;filters.shown=CFG.POSTS_PER_PAGE||6;renderHome();};
  const cq=$("#f-clear-q"); if(cq) cq.onclick=()=>{filters.q="";filters.shown=CFG.POSTS_PER_PAGE||6;renderHome();};
  $("#f-state").onchange=e=>{filters.state=e.target.value;filters.shown=CFG.POSTS_PER_PAGE||6;renderHome();};
  $("#f-unit").onchange=e=>{filters.unit=e.target.value;filters.shown=CFG.POSTS_PER_PAGE||6;renderHome();};
  let deb; $("#f-q").oninput=e=>{clearTimeout(deb);deb=setTimeout(()=>{filters.q=e.target.value;filters.shown=CFG.POSTS_PER_PAGE||6;renderHome();const i=$("#f-q");i.focus();i.setSelectionRange(i.value.length,i.value.length);},350);};
  const more=$("#btn-more"); if(more) more.onclick=()=>{filters.shown+=CFG.POSTS_PER_PAGE||6;renderHome();};
  renderUrgent();
}
function renderUrgent(){
  const bar=$("#urgent-bar");
  const urgent = publishedPosts().filter(p=>p.urgent).sort((a,b)=>new Date(b.published_at)-new Date(a.published_at))[0];
  if(!urgent){ bar.hidden=true; bar.innerHTML=""; return; }
  bar.hidden=false;
  bar.innerHTML=`<div class="wrap"><span class="urgent-tag">عاجل</span><a href="#/p/${encodeURIComponent(urgent.slug)}">${esc(urgent.title)}</a><span>${fmtDateTime(urgent.published_at)}</span></div>`;
}
function postUrl(p){ return location.origin+location.pathname+"#/p/"+encodeURIComponent(p.slug); }
async function copyText(t,msg){
  try{ await navigator.clipboard.writeText(t); toast(msg||"اتنسخ ✓"); }
  catch(e){ prompt("انسخ النص:",t); }
}
function renderPost(slug){
  const p = publishedPosts().find(x=>x.slug===slug) || (adminToken?posts.find(x=>x.slug===slug):null);
  if(!p){ $("#main").innerHTML=`<div class="empty">المنشور غير موجود أو غير منشور.<br><a href="#/">عودة للأخبار</a></div>`; return; }
  document.title = p.title+" | المكتب الصحفي للشرطة";
  const related = publishedPosts().filter(x=>x.id!==p.id && (x.state===p.state||x.type===p.type)).slice(0,4);
  const shareText = encodeURIComponent(p.title+"\n"+postUrl(p));
  $("#main").innerHTML = `
  <p><a href="#/">← كل الأخبار</a></p>
  <article class="post">${badges(p)}
    <h1>${esc(p.title)}</h1>
    <p style="color:var(--muted);margin:0">${esc(p.summary||"")}</p>
    ${p.image_url?`<figure class="post-media"><img src="${esc(p.image_url)}" alt="${esc(p.image_alt||"")}">${p.image_alt?`<figcaption>${esc(p.image_alt)}</figcaption>`:""}</figure>`:""}
    <dl class="meta-table">
      <div><dt>الرقم المرجعي</dt><dd><bdi>${esc(p.reference||"—")}</bdi></dd></div>
      <div><dt>الولاية / المحلية</dt><dd>${esc(p.state||"—")}${p.locality?" · "+esc(p.locality):""}</dd></div>
      <div><dt>الإدارة / الوحدة</dt><dd>${esc(p.unit||"—")}</dd></div>
      <div><dt>تاريخ الحدث</dt><dd>${fmtDate(p.event_date)}</dd></div>
      <div><dt>تاريخ النشر</dt><dd>${fmtDateTime(p.published_at)}</dd></div>
      <div><dt>آخر تحديث</dt><dd>${fmtDateTime(p.updated_at)}</dd></div>
      ${p.claim_place?`<div><dt>مكان الاستلام</dt><dd>${esc(p.claim_place)}</dd></div>`:""}
      ${p.claim_deadline?`<div><dt>انتهاء دعوة الاستلام</dt><dd>${fmtDate(p.claim_deadline)}</dd></div>`:""}
    </dl>
    <div class="post-body">${esc(p.body||"")}</div>
    ${(p.tags||[]).length?`<div class="badges" style="margin-top:16px">${p.tags.map(t=>`<span class="badge">#${esc(t)}</span>`).join("")}</div>`:""}
    <div class="share-row">
      <a class="btn gold small" target="_blank" rel="noopener" href="https://wa.me/?text=${shareText}">مشاركة واتساب</a>
      <a class="btn small" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl(p))}">${ICON_FB} مشاركة فيسبوك</a>
      <button class="btn ghost small" id="btn-copy-link" type="button">نسخ الرابط</button>
      <button class="btn ghost small" id="btn-copy-text" type="button">نسخ نص البيان</button>
    </div>
  </article>
  ${related.length?`<h2 class="section-title">منشورات ذات صلة</h2><div class="feed">${related.map(x=>cardHtml(x)).join("")}</div>`:""}`;
  bindCopyButtons();
  $("#btn-copy-link").onclick=()=>copyText(postUrl(p),"اتنسخ الرابط ✓");
  $("#btn-copy-text").onclick=()=>copyText(`${p.title}\n${p.reference||""} · ${fmtDate(p.published_at)}\n\n${p.body||""}\n\nالمكتب الصحفي للشرطة\n${postUrl(p)}`,"اتنسخ نص البيان ✓");
  renderUrgent();
}

function renderServices(){
  document.title="الخدمات | المكتب الصحفي للشرطة";
  $("#main").innerHTML=`
  <section class="hero"><div class="gold-rule"></div><h1>الخدمات وأرقام الطوارئ</h1>
  <p>أقسام خدمية ثابتة بجانب الأخبار. النصوص والقوائم أدناه هيكل أولي يحتاج اعتماد المكتب الرسمي قبل الإطلاق.</p></section>
  <div class="grid-2">
    <section class="panel"><h2>أرقام الطوارئ والتواصل</h2>
      <p class="big-number"><a class="call-link" href="tel:${esc(CFG.EMERGENCY_NUMBER||"999")}">${ICON_PHONE}<bdi>${esc(CFG.EMERGENCY_NUMBER||"999")}</bdi></a></p>
      <p>رقم الطوارئ الشرطي المعلن. <strong>يُتحقق من كل الأرقام رسمياً قبل الإطلاق</strong> وتُستبدل أي أرقام إضافية بقائمة المكتب المعتمدة.</p>
      <table class="simple"><tr><th>الجهة</th><th>الرقم</th></tr>
      <tr><td>طوارئ الشرطة</td><td><a class="call-link" href="tel:${esc(CFG.EMERGENCY_NUMBER||"999")}">${ICON_PHONE}<bdi>${esc(CFG.EMERGENCY_NUMBER||"999")}</bdi></a></td></tr>
      <tr><td>المكتب الصحفي</td><td>يُعتمد من المكتب</td></tr>
      <tr><td>المرور</td><td>يُعتمد من المكتب</td></tr>
      <tr><td>السجل المدني</td><td>يُعتمد من المكتب</td></tr></table>
      <div class="notice danger">في الخطر المباشر اتصل برقم الطوارئ فوراً؛ نموذج الاستعلامات في المنصة ليس قناة بلاغات طارئة.</div>
    </section>
    <section class="panel"><h2>أقسام شرطة ومراكز خدمة</h2>
      <p>قائمة تجريبية للهيكل فقط — <strong>تُستبدل بقائمة المكتب الرسمية</strong> (الاسم، الولاية، المحلية، الهاتف، ساعات العمل).</p>
      <table class="simple"><tr><th>القسم / المركز</th><th>المكان</th><th>الهاتف</th></tr>
      <tr><td>قسم شرطة (تجريبي)</td><td>الخرطوم</td><td>يُعتمد</td></tr>
      <tr><td>مركز سجل مدني (تجريبي)</td><td>ود مدني، الجزيرة</td><td>يُعتمد</td></tr>
      <tr><td>قسم شرطة (تجريبي)</td><td>بورتسودان، البحر الأحمر</td><td>يُعتمد</td></tr>
      <tr><td>مركز جوازات (تجريبي)</td><td>عطبرة، نهر النيل</td><td>يُعتمد</td></tr></table>
    </section>
    <section class="panel"><h2>إجراءات الجواز</h2>
      <div class="notice">هيكل عام يحتاج اعتماد النص الرسمي؛ لا رسوم أو مستندات محددة هنا حتى يعتمدها المكتب.</div>
      <ol class="steps"><li>التوجه لمركز الجوازات المختص أو الحجز إن توفر.</li>
      <li>تقديم المستندات المطلوبة رسمياً ومراجعة البيانات.</li>
      <li>البصمة والصورة وسداد الرسوم المعتمدة.</li>
      <li>الاستلام في الموعد المعلن وبإثبات الهوية.</li></ol>
    </section>
    <section class="panel"><h2>إجراءات الرقم الوطني</h2>
      <div class="notice">هيكل عام يحتاج اعتماد النص الرسمي من السجل المدني قبل الإطلاق.</div>
      <ol class="steps"><li>التوجه لأقرب مركز سجل مدني يعمل في ولايتك.</li>
      <li>إبراز المستندات المطلوبة رسمياً لإثبات الهوية.</li>
      <li>البصمة المدنية ومراجعة البيانات قبل الاعتماد.</li>
      <li>استلام الرقم/البطاقة بحسب إعلان المركز.</li></ol>
    </section>
  </div>
  <h2 class="section-title">القبول والتوظيف — أسئلة شائعة</h2>
  <p style="color:var(--muted)">أسئلة عامة موسومة للاعتماد الرسمي، لأن أسئلة التقديم لكلية الشرطة تتكرر في تعليقات الصفحة.</p>
  <details class="faq"><summary>متى يفتح التقديم لكلية الشرطة؟</summary><p>يُعلن الموعد والشروط في منشور رسمي بالمنصة وصفحة فيسبوك عند فتح باب التقديم. لا تعتمد على أي روابط خارجية تدّعي التقديم.</p></details>
  <details class="faq"><summary>أين أجد شروط القبول والمستندات؟</summary><p>تُنشر الشروط المعتمدة كاملة في إعلان القبول الرسمي هنا، وتُثبّت في أعلى الخلاصة طوال فترة التقديم.</p></details>
  <details class="faq"><summary>هل يطلب المكتب مالاً مقابل القبول أو الخدمات عبر الرسائل؟</summary><p>لا. أي طلب مال عبر حسابات أو أرقام غير رسمية احتيال؛ تحقق من الحسابات في صفحة «تحقق منا» وأبلغ أقرب قسم شرطة.</p></details>`;
  renderUrgent();
}
function renderAbout(){
  document.title="تحقق منا | المكتب الصحفي للشرطة";
  $("#main").innerHTML=`
  <section class="hero"><div class="gold-rule"></div><h1>تحقق منا</h1>
  <p>المنصة الإخبارية للمكتب الصحفي للشرطة، ${esc(CFG.ORG_PARENT||"")}.</p></section>
  <div class="grid-2">
    <section class="panel"><h2>الحسابات والروابط الرسمية</h2>
      <table class="simple">
      <tr><th>القناة</th><th>الرابط</th></tr>
      <tr><td>فيسبوك</td><td><a class="fb-link" target="_blank" rel="noopener" href="${esc(CFG.FACEBOOK_URL)}">${ICON_FB}<span>المكتب الصحفي للشرطة</span></a></td></tr>
      <tr><td>الموقع الرسمي</td><td><a target="_blank" rel="noopener" href="${esc(CFG.OFFICIAL_SITE)}"><bdi>${esc(String(CFG.OFFICIAL_SITE).replace(/^https?:\/\//,""))}</bdi> ↗</a></td></tr>
      <tr><td>الحساب الموحد في منصات التواصل</td><td><bdi>${esc(CFG.SOCIAL_HANDLE||"")}</bdi></td></tr></table>
      <div class="notice danger">لا نطلب مالاً أو بيانات شخصية عبر الرسائل. أي حساب يطلب ذلك منتحل؛ أبلغ عنه ولا تتفاعل معه.</div>
      <p>عند اعتماد نطاق رسمي تحت <bdi>gov.sd</bdi> يُعلن هنا وفي صفحة فيسبوك معاً، ويصبح هو العنوان الوحيد المعتمد للمنصة.</p>
    </section>
    <section class="panel"><h2>سياسة النشر والخصوصية (مختصرة)</h2>
      <ul>
        <li>ينشر في المنصة حساب أدمن واحد تابع للمكتب الصحفي، والجمهور يقرأ بلا حسابات.</li>
        <li>لا تعليقات عامة هنا؛ النقاش في صفحة فيسبوك الرسمية.</li>
        <li>تُطمس وجوه المتهمين والقُصّر والضحايا افتراضياً، وتُستخدم صياغة «متهم/مشتبه به» حفظاً لافتراض البراءة.</li>
        <li>لكل بيان رقم مرجعي وتاريخا حدث ونشر، ويظهر آخر تحديث عند أي تعديل.</li>
        <li>رسائل الاستعلام سرية، لا تظهر علناً، وتُستخدم للرد على المستعلم فقط.</li>
        <li>دعوات استلام المضبوطات ومناشدات المفقودين تُحدّث أو تُؤرشف بعد انتهائها.</li>
      </ul>
      <p style="color:var(--muted)">نص مختصر للنسخة الأولى؛ تُعتمد السياسة الكاملة رسمياً قبل الإطلاق.</p>
    </section>
  </div>`;
  renderUrgent();
}
function renderInquiry(){
  document.title="استعلام | المكتب الصحفي للشرطة";
  $("#main").innerHTML=`
  <section class="hero"><div class="gold-rule"></div><h1>إرسال استعلام</h1>
  <p>اكتب اسمك ورسالتك وأرسل مباشرة، بلا إنشاء حساب. الرسالة تصل المكتب ولا تظهر للعامة.</p></section>
  <section class="panel">
    <div class="notice danger"><strong>ليس للطوارئ:</strong> في الخطر المباشر اتصل <a href="tel:${esc(CFG.EMERGENCY_NUMBER||"999")}"><bdi>${esc(CFG.EMERGENCY_NUMBER||"999")}</bdi></a> فوراً.</div>
    <form id="inq-form" novalidate>
      <div class="form-grid">
        <label class="field">اسم المرسل *<input name="name" required maxlength="80" autocomplete="name" placeholder="الاسم الكريم"></label>
        <label class="field">رقم الهاتف (اختياري، للرد عليك)<input name="phone" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="09xxxxxxxx"></label>
        <label class="field full">موضوع الاستعلام
          <select name="topic"><option>استعلام عن خدمة</option><option>سجل مدني ورقم وطني</option><option>جوازات</option><option>قبول وتوظيف</option><option>استلام مضبوطات</option><option>تصحيح خبر منشور</option><option>أخرى</option></select></label>
        <label class="field full">نص الرسالة *<textarea name="message" required maxlength="1200" placeholder="اكتب استعلامك بوضوح، دون بيانات حساسة لا حاجة لها"></textarea>
        <span class="char-count"><span id="inq-count">0</span> / 1200</span></label>
        <label class="hp" aria-hidden="true">اترك هذا الحقل فارغاً<input name="website" tabindex="-1" autocomplete="off"></label>
      </div>
      <div id="turnstile-box" style="margin:12px 0"></div>
      <p style="color:var(--muted);font-size:.9rem">رسالتك سرية وتُستخدم للرد عليك فقط، بحسب <a href="#/about">سياسة النشر والخصوصية</a>. الرد بحسب طبيعة الاستعلام وازدحام العمل.</p>
      <button class="btn gold" type="submit" id="inq-submit">إرسال الاستعلام</button>
      <p id="inq-msg" role="status" style="margin-top:12px"></p>
    </form>
  </section>`;
  const form=$("#inq-form"), msg=$("#inq-msg");
  form.message.oninput=()=>$("#inq-count").textContent=form.message.value.length;
  let turnstileToken="";
  if(CFG.TURNSTILE_SITE_KEY){
    const s=document.createElement("script");
    s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async=true;
    s.onload=()=>{ if(window.turnstile) window.turnstile.render("#turnstile-box",{sitekey:CFG.TURNSTILE_SITE_KEY,callback:t=>turnstileToken=t}); };
    document.head.appendChild(s);
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    const name=form.name.value.trim(), phone=form.phone.value.trim(), topic=form.topic.value, message=form.message.value.trim();
    if(form.website.value){ return; } // فخ سبام: صمت
    if(name.length<2){ msg.textContent="اكتب اسم المرسل من فضلك."; return; }
    if(message.length<10){ msg.textContent="نص الرسالة قصير جداً؛ اشرح استعلامك أكثر."; return; }
    if((message.match(/https?:\/\//g)||[]).length>1){ msg.textContent="لا تكثر الروابط في الرسالة؛ رابط واحد يكفي إن لزم."; return; }
    if(CFG.TURNSTILE_SITE_KEY && !turnstileToken){ msg.textContent="أكمل التحقق الأمني أولاً."; return; }
    const last=Number(localStorage.getItem("spp_last_inquiry")||0);
    if(Date.now()-last<60000){ msg.textContent="انتظر دقيقة قبل إرسال رسالة أخرى."; return; }
    $("#inq-submit").disabled=true; msg.textContent="جارٍ الإرسال…";
    const payload={name,phone:phone||null,topic,message,status:"new"};
    try{
      if(SUPABASE_ON){
        await sbFetch("/rest/v1/inquiries",{method:"POST",body:JSON.stringify(payload),headers:{Prefer:"return=minimal"}});
      }else{
        inquiries.unshift({id:"inq-"+Date.now(),...payload,created_at:new Date().toISOString()});
        savePreview();
      }
      localStorage.setItem("spp_last_inquiry",String(Date.now()));
      form.reset(); $("#inq-count").textContent="0";
      msg.textContent="وصل استعلامك إلى المكتب الصحفي. شكراً لتواصلك.";
      toast("تم إرسال الاستعلام ✓");
    }catch(err){
      msg.textContent="تعذر الإرسال الآن. حاول لاحقاً أو تواصل عبر صفحة فيسبوك الرسمية.";
    }finally{ $("#inq-submit").disabled=false; }
  };
  renderUrgent();
}

/* ---------- لوحة الأدمن ---------- */
let adminTab="posts", editingId=null;
function renderAdmin(){
  document.title="دخول إدارة المنصة | المكتب الصحفي";
  if(SUPABASE_ON && !adminToken){
    $("#main").innerHTML=`<section class="panel" style="max-width:480px;margin-inline:auto">
      <h2>دخول إدارة المنصة</h2>
      <div class="notice"><strong>هذا الدخول مخصص لإدارة المنصة فقط.</strong><br>
      تسجيل الدخول بحساب الإدارة المعتمد وحده، ولا يوجد إنشاء حساب جديد ولا تسجيل للجمهور في المنصة. الجمهور يقرأ الأخبار ويرسل الاستعلامات بلا أي حساب.</div>
      <form id="login-form"><div class="form-grid" style="grid-template-columns:1fr">
      <label class="field">البريد الإلكتروني<input name="email" type="email" dir="ltr" required autocomplete="username" placeholder="admin@example.com"></label>
      <label class="field">كلمة المرور<span class="pass-wrap"><input name="password" type="password" dir="ltr" required autocomplete="current-password"><button type="button" class="pass-toggle" id="pass-toggle" aria-label="إظهار كلمة المرور">${ICON_EYE}</button></span></label></div>
      <p><button class="btn" type="submit" style="width:100%">تسجيل الدخول</button></p>
      <p style="text-align:center"><button type="button" class="link-btn" id="forgot-pass">نسيت كلمة المرور؟</button></p>
      <p id="login-msg" role="status"></p></form></section>`;
    $("#pass-toggle").onclick=()=>{const i=$("#login-form").password;i.type=i.type==="password"?"text":"password";};
    $("#forgot-pass").onclick=async()=>{const em=$("#login-form").email.value.trim();
      if(!em){$("#login-msg").textContent="اكتب بريد الأدمن أولاً ثم اضغط نسيت كلمة المرور.";return;}
      try{await sbFetch("/auth/v1/recover",{method:"POST",body:JSON.stringify({email:em})});
        $("#login-msg").textContent="لو البريد مسجل، حتصلك رسالة استعادة كلمة المرور.";}
      catch(e){$("#login-msg").textContent="تعذر إرسال رسالة الاستعادة الآن.";}};
    $("#login-form").onsubmit=async e=>{
      e.preventDefault(); const f=e.target; $("#login-msg").textContent="جارٍ التحقق…";
      try{
        const r=await sbFetch("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:f.email.value.trim(),password:f.password.value})});
        adminToken=r.access_token; sessionStorage.setItem("spp_admin_token",adminToken);
        await loadPosts(); toast("مرحباً بك ✓"); renderAdmin();
      }catch(err){ $("#login-msg").textContent="تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور، وتأكد أن الحساب مضاف في جدول admins."; }
    };
    return;
  }
  $("#main").innerHTML=`
  <div class="admin-head"><h1 style="margin:0;font-size:1.4rem">لوحة الأدمن</h1>
    <span class="badge ${SUPABASE_ON?"type":"demo"}">${SUPABASE_ON?"Supabase متصل":"وضع معاينة محلي"}</span>
    <span style="margin-inline-start:auto"></span>
    ${SUPABASE_ON?'<button class="btn ghost small" id="btn-logout" type="button">تسجيل خروج</button>':""}
  </div>
  ${SUPABASE_ON?"":'<div class="notice">معاينة فقط: التعديلات تحفظ في متصفحك (localStorage) ولا تصل الجمهور. هيّئ Supabase في config.js وشغّل supabase-setup.sql للتشغيل الحقيقي.</div>'}
  <div class="admin-tabs">
    <button class="chip ${adminTab==="posts"?"active":""}" data-tab="posts" type="button">المنشورات (${posts.length})</button>
    <button class="chip ${adminTab==="new"?"active":""}" data-tab="new" type="button">${editingId?"تعديل منشور":"منشور جديد"}</button>
    <button class="chip ${adminTab==="inquiries"?"active":""}" data-tab="inquiries" type="button">الاستعلامات</button>
    <button class="chip ${adminTab==="settings"?"active":""}" data-tab="settings" type="button">إعدادات الموقع</button>
  </div>
  <div id="admin-body"></div>`;
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{adminTab=b.dataset.tab;if(adminTab!=="new")editingId=null;renderAdmin();});
  const lo=$("#btn-logout"); if(lo) lo.onclick=()=>{adminToken="";sessionStorage.removeItem("spp_admin_token");loadPosts().then(renderAdmin);};
  if(adminTab==="posts") renderAdminPosts();
  else if(adminTab==="new") renderAdminForm();
  else if(adminTab==="settings") renderAdminSettings();
  else renderAdminInquiries();
  renderUrgent();
}
function renderAdminPosts(){
  const sorted=[...posts].sort((a,b)=>new Date(b.published_at||b.updated_at||0)-new Date(a.published_at||a.updated_at||0));
  $("#admin-body").innerHTML=sorted.length?`<div class="admin-list">${sorted.map(p=>`
    <div class="admin-row"><div class="grow"><strong>${esc(p.title)}</strong>
    <small>${esc(p.type)} · ${esc(p.state||"")} · ${p.status==="published"?"منشور":"مسودة"}${p.pinned?" · مثبّت":""}${p.urgent?" · عاجل":""} · <bdi>${esc(p.reference||"")}</bdi> · ${fmtDate(p.published_at)}</small></div>
    <a class="btn ghost small" href="#/p/${encodeURIComponent(p.slug)}">عرض</a>
    <button class="btn ghost small" data-edit="${esc(p.id)}" type="button">تعديل</button>
    <button class="btn danger small" data-del="${esc(p.id)}" type="button">حذف</button></div>`).join("")}</div>`
    :`<div class="empty">لا منشورات بعد.</div>`;
  document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{editingId=b.dataset.edit;adminTab="new";renderAdmin();});
  document.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{
    const p=posts.find(x=>String(x.id)===b.dataset.del);
    if(!confirm("حذف هذا المنشور نهائياً؟\n"+(p?p.title:""))) return;
    try{
      if(SUPABASE_ON) await sbFetch("/rest/v1/posts?id=eq."+encodeURIComponent(p.id),{method:"DELETE",token:adminToken,headers:{Prefer:"return=minimal"}});
      posts=posts.filter(x=>String(x.id)!==b.dataset.del);
      if(!SUPABASE_ON) savePreview();
      toast("اتحذف المنشور"); renderAdmin();
    }catch(e){ toast("تعذر الحذف"); }
  });
}
function options(list,val){ return list.map(x=>`<option ${x===val?"selected":""}>${esc(x)}</option>`).join(""); }
function renderAdminForm(){
  const p = editingId?posts.find(x=>String(x.id)===String(editingId))||{}:{};
  const v=(k,d="")=>esc(p[k]??d);
  $("#admin-body").innerHTML=`<form id="post-form" class="panel">
    <div class="form-grid">
      <label class="field full">العنوان *<input name="title" required maxlength="180" value="${v("title")}"></label>
      <label class="field full">الملخص<textarea name="summary" maxlength="400" style="min-height:64px">${v("summary")}</textarea></label>
      <label class="field full">نص المنشور *<textarea name="body" required style="min-height:180px">${v("body")}</textarea></label>
      <label class="field">نوع الخبر<select name="type">${options(TYPES,p.type)}</select></label>
      <label class="field">الولاية<select name="state">${options(STATES,p.state)}</select></label>
      <label class="field">المحلية / المدينة<input name="locality" maxlength="60" value="${v("locality")}"></label>
      <label class="field">الإدارة / الوحدة<select name="unit">${options(UNITS,p.unit)}</select></label>
      <label class="field">تاريخ الحدث<input name="event_date" type="date" value="${v("event_date")}"></label>
      <label class="field">الحالة<select name="status"><option value="draft" ${p.status!=="published"?"selected":""}>مسودة</option><option value="published" ${p.status==="published"?"selected":""}>منشور</option></select></label>
      <label class="field">مكان استلام المضبوطات (إن وجد)<input name="claim_place" maxlength="120" value="${v("claim_place")}"></label>
      <label class="field">انتهاء دعوة الاستلام<input name="claim_deadline" type="date" value="${v("claim_deadline")}"></label>
      <label class="field full">وسوم (افصل بفاصلة)<input name="tags" value="${esc((p.tags||[]).join("، "))}" placeholder="مباحث، توعية"></label>
      <label class="field">صورة المنشور<input name="image" type="file" accept="image/*"></label>
      <label class="field">النص البديل للصورة<input name="image_alt" maxlength="160" value="${v("image_alt")}" placeholder="وصف قصير للصورة"></label>
      <label class="field">رابط صورة جاهز (اختياري)<input name="image_url" dir="ltr" value="${v("image_url")}" placeholder="https://…"></label>
      <label class="field">الرقم المرجعي<input name="reference" dir="ltr" value="${v("reference")}" placeholder="يولد تلقائياً إن ترك فارغاً"></label>
      <label class="field" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="pinned" style="width:auto" ${p.pinned?"checked":""}> منشور مثبّت</label>
      <label class="field" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="urgent" style="width:auto" ${p.urgent?"checked":""}> تنبيه عاجل</label>
    </div>
    <div class="notice">قبل النشر: طمس وجوه المتهمين والقُصّر والضحايا، صياغة «متهم/مشتبه به»، ولا أرقام هواتف أو عناوين حساسة.</div>
    <p style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn gold" type="submit" id="post-save">${editingId?"حفظ التعديل":"نشر / حفظ"}</button>
    <button class="btn ghost" type="button" id="post-cancel">إلغاء</button></p>
    <p id="post-msg" role="status"></p></form>`;
  $("#post-cancel").onclick=()=>{editingId=null;adminTab="posts";renderAdmin();};
  $("#post-form").onsubmit=async e=>{
    e.preventDefault(); const f=e.target, msg=$("#post-msg");
    $("#post-save").disabled=true; msg.textContent="جارٍ الحفظ…";
    try{
      let imageUrl=f.image_url.value.trim();
      const file=f.image.files[0];
      if(file) imageUrl=await handleImage(file);
      const now=new Date().toISOString();
      const data={
        title:f.title.value.trim(), summary:f.summary.value.trim(), body:f.body.value.trim(),
        type:f.type.value, state:f.state.value, locality:f.locality.value.trim(), unit:f.unit.value,
        event_date:f.event_date.value||null, status:f.status.value,
        claim_place:f.claim_place.value.trim(), claim_deadline:f.claim_deadline.value||null,
        tags:f.tags.value.split(/[،,]/).map(s=>s.trim()).filter(Boolean),
        image_url:imageUrl, image_alt:f.image_alt.value.trim(),
        pinned:f.pinned.checked, urgent:f.urgent.checked,
        reference:f.reference.value.trim()||p.reference||("SPP-"+new Date().getFullYear()+"-"+String(Math.floor(1000+Math.random()*9000))),
        slug:p.slug||slugify(f.title.value), updated_at:now,
        published_at:p.published_at||(f.status.value==="published"?now:null)
      };
      if(SUPABASE_ON){
        if(editingId) await sbFetch("/rest/v1/posts?id=eq."+encodeURIComponent(editingId),{method:"PATCH",token:adminToken,body:JSON.stringify(data),headers:{Prefer:"return=minimal"}});
        else await sbFetch("/rest/v1/posts",{method:"POST",token:adminToken,body:JSON.stringify(data),headers:{Prefer:"return=minimal"}});
        await loadPosts();
      }else{
        if(editingId){ const i=posts.findIndex(x=>String(x.id)===String(editingId)); posts[i]={...posts[i],...data}; }
        else posts.unshift({id:"local-"+Date.now(),...data});
        savePreview();
      }
      editingId=null; adminTab="posts"; toast("اتحفظ المنشور ✓"); renderAdmin();
    }catch(err){ msg.textContent="تعذر الحفظ: "+err.message; $("#post-save").disabled=false; }
  };
}
function renderAdminSettings(){
  $("#admin-body").innerHTML=`<form id="settings-form" class="panel">
    <h3>شعار الصفحة وصورة الغلاف</h3>
    <p style="color:var(--muted)">الصورة الكبيرة أعلى صندوق معلومات الصفحة (غلاف فيسبوك)، والشعار في النص فوقها. ارفع صورة جديدة لأي منهما واترك الآخر فارغاً ليبقى كما هو.</p>
    <div class="settings-preview">
      <div class="page-cover" ${siteSettings.cover_url?`style="background-image:url('${esc(siteSettings.cover_url)}')"`:""}></div>
      <img class="page-logo" src="${esc(logoSrc())}" alt="الشعار الحالي">
    </div>
    <div class="form-grid">
      <label class="field">صورة الغلاف الجديدة<input name="cover" type="file" accept="image/*"></label>
      <label class="field">الشعار الجديد<input name="logo" type="file" accept="image/*"></label>
    </div>
    <p><button class="btn gold" type="submit" id="settings-save">حفظ الإعدادات</button></p>
    <p id="settings-msg" role="status"></p></form>`;
  $("#settings-form").onsubmit=async e=>{
    e.preventDefault(); const f=e.target, msg=$("#settings-msg");
    $("#settings-save").disabled=true; msg.textContent="جارٍ الحفظ…";
    try{
      if(f.cover.files[0]) siteSettings.cover_url=await handleImage(f.cover.files[0],"site");
      if(f.logo.files[0]) siteSettings.logo_url=await handleImage(f.logo.files[0],"site");
      if(SUPABASE_ON){
        const rows=[{key:"cover_url",value:siteSettings.cover_url},{key:"logo_url",value:siteSettings.logo_url}];
        await sbFetch("/rest/v1/site_settings?on_conflict=key",{method:"POST",token:adminToken,body:JSON.stringify(rows),
          headers:{Prefer:"resolution=merge-duplicates,return=minimal"}});
      }else localStorage.setItem("spp_settings",JSON.stringify(siteSettings));
      const bl=$("#brand-logo"); if(bl) bl.src=logoSrc();
      toast("اتحفظت إعدادات الموقع ✓"); renderAdmin();
    }catch(err){
      msg.textContent="تعذر الحفظ. لو دي أول مرة، شغّل ملف site-settings.sql في Supabase أولاً. ("+err.message+")";
      $("#settings-save").disabled=false;
    }
  };
}
async function handleImage(file, folder="posts"){
  const blob=await compressImage(file);
  if(!SUPABASE_ON){
    return await new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(blob); });
  }
  const path=folder+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
  const res=await fetch(CFG.SUPABASE_URL.replace(/\/$/,"")+"/storage/v1/object/press-media/"+path,{
    method:"POST",headers:{apikey:CFG.SUPABASE_ANON_KEY,Authorization:"Bearer "+adminToken,"Content-Type":"image/jpeg","x-upsert":"false"},body:blob});
  if(!res.ok) throw new Error("رفع الصورة فشل ("+res.status+")");
  return CFG.SUPABASE_URL.replace(/\/$/,"")+"/storage/v1/object/public/press-media/"+path;
}
function compressImage(file){
  return new Promise((resolve,reject)=>{
    const img=new Image(), url=URL.createObjectURL(file);
    img.onload=()=>{
      const max=1200, scale=Math.min(1,max/Math.max(img.width,img.height));
      const c=document.createElement("canvas");
      c.width=Math.round(img.width*scale); c.height=Math.round(img.height*scale);
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b=>b?resolve(b):reject(new Error("ضغط الصورة فشل")),"image/jpeg",0.82);
    };
    img.onerror=reject; img.src=url;
  });
}
async function renderAdminInquiries(){
  $("#admin-body").innerHTML=`<p style="color:var(--muted)">جارٍ تحميل الاستعلامات…</p>`;
  try{ await loadInquiries(); }catch(e){ $("#admin-body").innerHTML=`<div class="empty">تعذر تحميل الاستعلامات.</div>`; return; }
  const statusAr={new:"جديد",read:"مقروء",replied:"تم الرد",archived:"مؤرشف"};
  $("#admin-body").innerHTML=inquiries.length?`<div class="admin-list">${inquiries.map(q=>`
    <div class="admin-row"><div class="grow"><strong>${esc(q.name)}</strong> · ${esc(q.topic||"")}
    <small>${fmtDateTime(q.created_at)}${q.phone?" · <bdi>"+esc(q.phone)+"</bdi>":""} · ${statusAr[q.status]||esc(q.status)}</small>
    <div class="inquiry-body">${esc(q.message)}</div></div>
    <select data-inq="${esc(q.id)}" aria-label="حالة الاستعلام">${Object.entries(statusAr).map(([k,v])=>`<option value="${k}" ${q.status===k?"selected":""}>${v}</option>`).join("")}</select>
    </div>`).join("")}</div>`
    :`<div class="empty">لا استعلامات بعد. جرّب إرسال استعلام من صفحة «استعلام».</div>`;
  document.querySelectorAll("[data-inq]").forEach(sel=>sel.onchange=async()=>{
    const q=inquiries.find(x=>String(x.id)===sel.dataset.inq); if(!q) return;
    try{
      if(SUPABASE_ON) await sbFetch("/rest/v1/inquiries?id=eq."+encodeURIComponent(q.id),{method:"PATCH",token:adminToken,body:JSON.stringify({status:sel.value}),headers:{Prefer:"return=minimal"}});
      q.status=sel.value; if(!SUPABASE_ON) savePreview();
      toast("اتحدثت الحالة ✓");
    }catch(e){ toast("تعذر التحديث"); }
  });
}

/* ---------- التوجيه والتهيئة ---------- */
function setNav(name){
  document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("active",a.dataset.nav===name));
}
async function route(){
  const hash=location.hash||"#/";
  window.scrollTo({top:0});
  try{
    if(hash.startsWith("#/p/")){ setNav("home"); renderPost(decodeURIComponent(hash.slice(4))); }
    else if(hash==="#/services"){ setNav("services"); renderServices(); }
    else if(hash==="#/inquiry"){ setNav("inquiry"); renderInquiry(); }
    else if(hash==="#/about"){ setNav("about"); renderAbout(); }
    else if(hash==="#/admin"){ setNav(""); if(SUPABASE_ON&&adminToken) await loadPosts(); renderAdmin(); }
    else{ setNav("home"); document.title="المكتب الصحفي للشرطة | الأخبار والإعلانات الرسمية"; if(SUPABASE_ON&&!adminToken) await loadPosts(); renderHome(); }
  }catch(err){
    $("#main").innerHTML=`<div class="empty">تعذر تحميل المحتوى الآن. تحقق من الاتصال وحاول مجدداً.<br><small>${esc(err.message)}</small></div>`;
  }
}
function initChrome(){
  $("#brand-logo").src=CFG.LOGO_PATH||"logo.jpg";
  $("#brand-name").textContent=CFG.ORG_NAME||"المكتب الصحفي للشرطة";
  $("#brand-sub").textContent=(CFG.ORG_PARENT||"");
  $("#emergency-num").textContent=CFG.EMERGENCY_NUMBER||"999";
  $("#emergency-link").href="tel:"+(CFG.EMERGENCY_NUMBER||"999");
  $("#trust-fb").href=CFG.FACEBOOK_URL||"#";
  $("#footer-note").textContent=SUPABASE_ON?"":"نسخة معاينة ببيانات تجريبية موسومة — تُستبدل بالمحتوى والأرقام الرسمية المعتمدة قبل الإطلاق.";
  $("#preview-banner").hidden=SUPABASE_ON;
  const savedTheme=localStorage.getItem(LS_THEME);
  /* الافتراضي أبيض دائماً؛ الليلي باختيار الزائر من الزر فقط */
  document.documentElement.dataset.theme=savedTheme==="dark"?"dark":"light";
  const themeBtn=$("#btn-theme");
  const syncTheme=()=>{const d=document.documentElement.dataset.theme==="dark";
    themeBtn.setAttribute("aria-pressed",d); themeBtn.innerHTML=d?ICON_SUN:ICON_MOON;
    themeBtn.title=d?"الوضع النهاري":"الوضع الليلي";};
  syncTheme();
  themeBtn.onclick=()=>{
    const dark=document.documentElement.dataset.theme!=="dark";
    document.documentElement.dataset.theme=dark?"dark":"light";
    localStorage.setItem(LS_THEME,dark?"dark":"light"); syncTheme();
  };
  const dataBtn=$("#btn-data");
  if(localStorage.getItem(LS_DATA)==="1"){ document.body.classList.add("data-saver"); dataBtn.setAttribute("aria-pressed","true"); }
  dataBtn.onclick=()=>{
    const on=document.body.classList.toggle("data-saver");
    dataBtn.setAttribute("aria-pressed",on); localStorage.setItem(LS_DATA,on?"1":"0");
    toast(on?"وضع توفير البيانات: الصور مخفية":"الصور ظاهرة");
  };
  $("#btn-search").onclick=()=>{
    if((location.hash||"#/")!=="#/"){ location.hash="#/"; setTimeout(()=>{const i=$("#f-q");if(i)i.focus();},80); }
    else{ const i=$("#f-q"); if(i){ i.scrollIntoView({behavior:"smooth",block:"center"}); i.focus(); } }
  };
}
window.addEventListener("hashchange",route);
initChrome();
Promise.allSettled([loadPosts(),loadSettings()]).then(route);
