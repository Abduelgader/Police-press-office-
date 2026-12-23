/* موقع الإدارة العامة لخدمات المتقاعدين وأسر الشهداء
   واجهة ثابتة + Supabase عبر REST مباشرة (بلا مكتبات خارجية).
   بلا تهيئة Supabase تعمل في وضع معاينة محلي ببيانات تجريبية موسومة. */
"use strict";
const CFG = window.PLATFORM_CONFIG || {};
const SUPABASE_ON = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const TYPES = ["إعلان مهم","زيارة ميدانية","بيان رسمي","مشروع وشراكة","ألبوم صور","فيديو توثيقي","خدمة ومنفعة","مناسبة وتكريم"];
const STATES = ["الخرطوم","الجزيرة","البحر الأحمر","نهر النيل","كسلا","القضارف","شمال كردفان","جنوب كردفان","النيل الأبيض","النيل الأزرق","سنار","شمال دارفور","جنوب دارفور","غرب دارفور","شرق دارفور","وسط دارفور","الشمالية","غرب كردفان"];
const UNITS = ["المتقاعدون","أسر الشهداء والمفقودين","الجرحى والمصابون","عام"];
const REG_URL = () => CFG.BENEFICIARY_REG_URL || "http://217.79.180.130:8077/m";
const ORG = () => CFG.ORG_NAME || "الإدارة العامة لخدمات المتقاعدين وأسر الشهداء";

/* منشورات تجريبية بصياغة عامة موسومة، لا تنسخ نصوص فيسبوك.
   تُستبدل بالمحتوى الرسمي عند التهيئة. */
const DEMO_POSTS = [
 {id:"d1",slug:"demo-parcels",title:"مواعيد صرف الطرود السلعية بأسعار مخفضة للمستفيدين (إعلان تجريبي)",summary:"إعلان تجريبي يوضح صيغة إعلانات مواعيد صرف الطرود السلعية والمنح، مع مكان الصرف وتاريخ الانتهاء وحالة الإعلان.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nتعلن الإدارة العامة لخدمات المتقاعدين وأسر الشهداء عن بدء صرف الطرود السلعية بأسعار مخفضة للمستفيدين المسجلين، عبر المجمعات الاستهلاكية ومكاتب الخدمة بالولايات، خلال المواعيد الموضحة في بيانات الإعلان.\n\nيُنشر الإعلان الحقيقي هنا بنص الإدارة المعتمد ومواعيده الدقيقة.",type:"إعلان مهم",state:"الخرطوم",locality:"",unit:"عام",event_date:"2026-12-23",published_at:"2026-12-23T09:00:00+02:00",updated_at:"2026-12-23T09:00:00+02:00",tags:["منشور تجريبي","طرود سلعية"],image_url:"",image_alt:"",pinned:true,urgent:true,status:"published",reference:"RTS-2026-0001",claim_place:"المجمعات الاستهلاكية ومكاتب الخدمة",claim_deadline:"2027-01-15"},
 {id:"d2",slug:"demo-consumer-complex",title:"المجمع الاستهلاكي بالخرطوم غرب في خدمة المستفيدين (منشور تجريبي)",summary:"مثال تجريبي لخبر خدمة ومنفعة: مجمع استهلاكي يوفر السلع الأساسية بأسعار مخفضة للمتقاعدين وأسر الشهداء.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nيواصل المجمع الاستهلاكي بالخرطوم غرب تقديم السلع الأساسية بأسعار مخفضة لمنسوبي الشرطة المتقاعدين وأسر الشهداء والجرحى، ضمن جهود الإدارة لتخفيف أعباء المعيشة.",type:"خدمة ومنفعة",state:"الخرطوم",locality:"الخرطوم غرب",unit:"عام",event_date:"2026-12-22",published_at:"2026-12-22T18:30:00+02:00",updated_at:"2026-12-22T18:30:00+02:00",tags:["منشور تجريبي","مجمع استهلاكي"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"RTS-2026-0002",claim_place:"",claim_deadline:""},
 {id:"d3",slug:"demo-field-visit",title:"زيارات ميدانية لأسر الشهداء والمفقودين والمتقاعدين (منشور تجريبي)",summary:"مثال تجريبي لخبر زيارة ميدانية: تفقد أحوال الأسر وتقديم الدعم العيني والمادي.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nنفذت الإدارة زيارات ميدانية لعدد من أسر الشهداء والمفقودين والمتقاعدين والجرحى، للوقوف على أحوالهم وتقديم الدعم العيني والمادي، تأكيداً لرسالتها في الرعاية والوفاء.",type:"زيارة ميدانية",state:"الجزيرة",locality:"ود مدني",unit:"أسر الشهداء والمفقودين",event_date:"2026-12-21",published_at:"2026-12-21T12:00:00+02:00",updated_at:"2026-12-21T12:00:00+02:00",tags:["منشور تجريبي","زيارة ميدانية"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"RTS-2026-0003",claim_place:"",claim_deadline:""},
 {id:"d4",slug:"demo-rabat-hospital",title:"تفقد الجرحى والمصابين بمستشفى الرباط الجامعي (منشور تجريبي)",summary:"مثال تجريبي لخبر تفقد مرضى وجرحى والاطمئنان على سير العلاج.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nتفقدت قيادة الإدارة الجرحى والمصابين من منسوبي الشرطة بمستشفى الرباط الجامعي، واطمأنت على أوضاعهم الصحية وسير علاجهم، مع تقديم الدعم اللازم لهم ولأسرهم.",type:"زيارة ميدانية",state:"الخرطوم",locality:"",unit:"الجرحى والمصابون",event_date:"2026-12-20",published_at:"2026-12-20T20:00:00+02:00",updated_at:"2026-12-20T20:00:00+02:00",tags:["منشور تجريبي","جرحى","مستشفى الرباط"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"RTS-2026-0004",claim_place:"",claim_deadline:""},
 {id:"d5",slug:"demo-awnings",title:"صيوانات المناسبات في خدمة أسر المستفيدين (منشور تجريبي)",summary:"مثال تجريبي لخدمة صيوانات المناسبات المقدمة للأسر في الأفراح والأتراح.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nتوفر الإدارة صيوانات المناسبات لأسر المتقاعدين والشهداء والجرحى في مناسباتهم الاجتماعية، ضمن حزمة الخدمات والمنافع المقدمة للمستفيدين.",type:"خدمة ومنفعة",state:"الخرطوم",locality:"",unit:"عام",event_date:"2026-12-19",published_at:"2026-12-19T11:00:00+02:00",updated_at:"2026-12-19T11:00:00+02:00",tags:["منشور تجريبي","صيوانات"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"RTS-2026-0005",claim_place:"",claim_deadline:""},
 {id:"d6",slug:"demo-productive-project",title:"مشاريع إنتاجية لدعم أسر الشهداء والمتقاعدين (منشور تجريبي)",summary:"مثال تجريبي لخبر مشروع إنتاجي يهدف لتمكين الأسر اقتصادياً وتحسين دخلها.",body:"منشور تجريبي للمعاينة بصياغة عامة.\n\nتعمل الإدارة على مشروعات إنتاجية واستثمارية لدعم أسر الشهداء والمتقاعدين والجرحى، وتمكينهم اقتصادياً عبر شراكات مع جهات داعمة ومؤسسات تمويل.",type:"مشروع وشراكة",state:"نهر النيل",locality:"عطبرة",unit:"أسر الشهداء والمفقودين",event_date:"2026-12-18",published_at:"2026-12-18T16:45:00+02:00",updated_at:"2026-12-18T16:45:00+02:00",tags:["منشور تجريبي","مشاريع إنتاجية"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"RTS-2026-0006",claim_place:"",claim_deadline:""}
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
function announcementStatus(p){
  if(!p.claim_deadline) return "";
  const end=new Date(p.claim_deadline+"T23:59:59");
  return end>=new Date()
    ? '<span class="badge live">جارٍ حتى '+fmtDate(p.claim_deadline)+'</span>'
    : '<span class="badge ended">انتهى '+fmtDate(p.claim_deadline)+'</span>';
}
function badges(p){
  return `<div class="badges">
    ${p.urgent?'<span class="badge urgent">عاجل</span>':""}
    <span class="badge type">${esc(p.type)}</span>
    ${p.state?`<span class="badge">${esc(p.state)}</span>`:""}
    ${p.unit?`<span class="badge">${esc(p.unit)}</span>`:""}
    ${announcementStatus(p)}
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
        <strong>${esc(ORG())}</strong>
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
      <a href="#/p/${encodeURIComponent(p.slug)}">اقرأ التفاصيل</a>
      <a target="_blank" rel="noopener" href="https://wa.me/?text=${shareText}">مشاركة واتساب</a>
      <button type="button" data-copy-link="${esc(p.slug)}">نسخ الرابط</button>
    </div>
  </article>`;
}
function pageInfoHtml(pubCount){
  return `<aside class="page-info" aria-label="معلومات الإدارة">
    <div class="page-cover" ${siteSettings.cover_url?`style="background-image:url('${esc(siteSettings.cover_url)}')"`:""}></div>
    <img class="page-logo" src="${esc(logoSrc())}" alt="شعار الإدارة العامة لخدمات المتقاعدين وأسر الشهداء">
    <h2>${esc(ORG())}</h2>
    <p class="page-about">رعاية ووفاء لمن خدموا الوطن: خدمات المتقاعدين وأسر الشهداء والمفقودين والجرحى والمصابين، وإعلانات المنافع والمشروعات في مكان واحد.</p>
    <div class="page-facts">
      <span><b>${pubCount}</b> ${pubCount===1?"منشور":"منشوراً"} في المركز الإعلامي</span>
      <span>خدمات لثلاث فئات مستفيدة</span>
    </div>
    <a class="btn green page-reg" href="${esc(REG_URL())}" target="_blank" rel="noopener">تسجيل المستفيدين</a>
    <nav class="page-links" aria-label="روابط سريعة">
      <a href="#/services">دليل الخدمات الإلكترونية</a>
      <a href="#/about">عن الإدارة</a>
      <a href="#/projects">المشروعات والشراكات</a>
      <a href="#/contact">تواصل معنا والدعم الفني</a>
      ${CFG.FACEBOOK_URL?`<a class="fb-link" href="${esc(CFG.FACEBOOK_URL)}" target="_blank" rel="noopener" aria-label="صفحتنا في فيسبوك">${ICON_FB}<span>فيسبوك</span></a>`:""}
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
function fraudNoticeHtml(){
  return `<div class="notice danger fraud-note"><strong>تنبيه احتيال:</strong> لا تطلب الإدارة أي رسوم أو تحويلات مالية عبر رسائل أو أرقام شخصية مقابل الخدمات أو التسجيل. أي طلب من هذا النوع احتيال؛ لا تتفاعل معه وأبلغ الإدارة عبر صفحة «تواصل معنا».</div>`;
}
function faqHtml(){
  const faqs=[
    ["كيف أسجل كمستفيد؟","من زر «تسجيل المستفيدين» في أعلى الصفحة أو دليل الخدمات، وهو رابط بوابة التسجيل الرسمية. التسجيل لا يتم عبر رسائل فيسبوك أو واتساب."],
    ["كيف أعرف مواعيد صرف الطرود السلعية والمنح؟","تُنشر المواعيد في «أهم الإعلانات» بالصفحة الرئيسية والمركز الإعلامي، مع مكان الصرف وتاريخ الانتهاء وحالة الإعلان (جارٍ/انتهى)."],
    ["هل توجد رسوم مقابل الخدمات؟","لا تُدفع أي رسوم عبر رسائل أو حسابات شخصية. إن طُلب منك مال بهذه الطريقة فهو احتيال، وأبلغ الإدارة فوراً."],
    ["كيف أتابع شكواي أو مقترحي؟","عند إرسال النموذج في صفحة «تواصل معنا» يظهر لك رقم مرجعي؛ احتفظ به واذكره عند المتابعة مع مكتب الخدمة."],
    ["أين أجد أقرب مجمع استهلاكي أو مكتب خدمة؟","في صفحة «تواصل معنا» يمكنك تصفية المجمعات ومكاتب الخدمة حسب الولاية. القائمة تُحدّث باعتماد الإدارة."]
  ];
  return `<h2 class="section-title">أسئلة شائعة</h2>`+faqs.map(f=>
    `<details class="faq"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join("");
}
function renderHome(){
  document.title=ORG()+" | الرئيسية";
  const pub=publishedPosts().slice().sort((a,b)=>new Date(b.published_at||0)-new Date(a.published_at||0));
  const ticker=pub.filter(x=>x.urgent).concat(pub.filter(x=>!x.urgent)).slice(0,5);
  const announcements=pub.filter(x=>x.pinned||x.type==="إعلان مهم").slice(0,3);
  const latest=pub.slice(0,3);
  const visits=pub.filter(x=>x.type==="زيارة ميدانية").length;
  const projects=pub.filter(x=>x.type==="مشروع وشراكة").length;
  $("#main").innerHTML=`
  ${ticker.length?`<div class="ticker" aria-label="شريط الأخبار العاجلة"><span class="ticker-tag">عاجل</span><div class="ticker-items">${ticker.map(x=>`<a href="#/p/${encodeURIComponent(x.slug)}">${esc(x.title)}</a>`).join('<span class="ticker-sep">•</span>')}</div></div>`:""}
  <div class="home-layout">
  ${pageInfoHtml(pub.length)}
  <div class="home-feed">
  <section class="hero">
    <div class="gold-rule"></div>
    <h1>رعاية ووفاء… لمن خدموا الوطن وأسرهم</h1>
    <p>${esc(ORG())} تقدّم خدماتها للمتقاعدين وأسر الشهداء والمفقودين والجرحى والمصابين: دعم عيني ومادي، طرود سلعية بأسعار مخفضة، مجمعات استهلاكية، صيوانات مناسبات، زيارات ميدانية، ومشاريع إنتاجية.</p>
    <div class="hero-actions">
      <a class="btn green" href="${esc(REG_URL())}" target="_blank" rel="noopener">تسجيل المستفيدين</a>
      <a class="btn ghost" href="#/services">دليل الخدمات</a>
    </div>
  </section>
  <h2 class="section-title">الوصول السريع للخدمات الأكثر طلباً</h2>
  <div class="quick-grid">
    <a class="quick-card" href="#/services"><strong>خدمات المتقاعدين</strong><span>منافع ودعم ومجمعات استهلاكية</span></a>
    <a class="quick-card" href="#/services"><strong>أسر الشهداء والمفقودين</strong><span>رعاية ودعم دوري وفي المناسبات</span></a>
    <a class="quick-card" href="#/services"><strong>الجرحى والمصابون</strong><span>متابعة علاج ودعم للأسر</span></a>
    <a class="quick-card green" href="${esc(REG_URL())}" target="_blank" rel="noopener"><strong>تسجيل المستفيدين</strong><span>بوابة التسجيل الرسمية</span></a>
  </div>
  <h2 class="section-title">أهم الإعلانات</h2>
  ${announcements.length?`<div class="feed">${announcements.map(x=>cardHtml(x,!!x.pinned)).join("")}</div>`
    :`<div class="empty">لا إعلانات مهمة منشورة حالياً. مواعيد صرف الطرود السلعية والمنح ستظهر هنا فور اعتمادها ونشرها من الإدارة.</div>`}
  <h2 class="section-title">إحصائيات موجزة عن إنجازات الإدارة</h2>
  <div class="stats-grid">
    <div class="stat"><b>${pub.length}</b><span>منشوراً وإعلاناً في المركز الإعلامي</span></div>
    <div class="stat"><b>${visits}</b><span>زيارة ميدانية موثقة بالمنصة</span></div>
    <div class="stat"><b>${projects}</b><span>مشروعاً وشراكة موثقة بالمنصة</span></div>
    <div class="stat"><b>3</b><span>فئات مستفيدة تخدمها الإدارة</span></div>
    <div class="stat"><b>—</b><span>عدد المستفيدين المسجلين: يُعتمد من الإدارة</span></div>
    <div class="stat"><b>—</b><span>عدد الفروع والمكاتب الولائية: يُعتمد من الإدارة</span></div>
  </div>
  ${fraudNoticeHtml()}
  <h2 class="section-title">آخر أخبار المركز الإعلامي</h2>
  ${latest.length?`<div class="feed">${latest.map(x=>cardHtml(x)).join("")}</div>
  <div class="center"><a class="btn ghost" href="#/media">كل أخبار المركز الإعلامي</a></div>`
    :`<div class="empty">لا أخبار منشورة بعد.</div>`}
  ${faqHtml()}
  </div>
  </div>`;
  bindCopyButtons();
  renderUrgent();
}
function renderMedia(){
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
    <h1>المركز الإعلامي</h1>
    <p>أخبار الزيارات الميدانية وألبومات الصور والفيديوهات التوثيقية والبيانات الرسمية والإعلانات المهمة، مصنّفة بالفئة المستهدفة والولاية وقابلة للبحث.</p>
    <div class="hero-stats"><span>${pub.length} ${pub.length===1?"منشور":"منشوراً"} في الأرشيف</span><span>فلترة بالولاية والفئة</span><span>بحث في الأرشيف</span><span>خفيف على الشبكات الضعيفة</span></div>
  </section>
  ${pinned && filters.type==="الكل" && !filters.q && !filters.state && !filters.unit?`<h2 class="section-title">منشور مثبّت</h2><div class="feed">${cardHtml(pinned,true)}</div>`:""}
  <h2 class="section-title">آخر منشورات المركز الإعلامي</h2>
  <section class="filters" aria-label="بحث وفلاتر">
    <form class="search-bar" id="search-form" role="search">
      <span class="search-ic" aria-hidden="true">${ICON_SEARCH}</span>
      <input id="f-q" type="search" placeholder="ابحث في المركز الإعلامي… مثال: طرود سلعية" value="${esc(filters.q)}" aria-label="بحث في الأرشيف">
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
      <p class="filter-label">نوع المنشور</p>
      <div class="chips" aria-label="نوع المنشور">
        ${["الكل",...TYPES].map(t=>`<button type="button" class="chip ${filters.type===t?"active":""}" data-type="${esc(t)}" aria-pressed="${filters.type===t}">${esc(t)}</button>`).join("")}
      </div>
      <div class="filter-grid">
        <label class="field">الولاية<select id="f-state"><option value="">كل الولايات</option>${STATES.map(s=>`<option ${filters.state===s?"selected":""}>${esc(s)}</option>`).join("")}</select></label>
        <label class="field">الفئة المستهدفة<select id="f-unit"><option value="">كل الفئات</option>${UNITS.map(s=>`<option ${filters.unit===s?"selected":""}>${esc(s)}</option>`).join("")}</select></label>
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
  document.querySelectorAll("[data-type]").forEach(b=>b.onclick=()=>{filters.type=b.dataset.type;filters.shown=CFG.POSTS_PER_PAGE||6;renderMedia();});
  const fr=$("#f-reset"); if(fr) fr.onclick=()=>{filters={type:"الكل",state:"",unit:"",q:"",shown:CFG.POSTS_PER_PAGE||6};renderMedia();};
  $("#f-toggle").onclick=()=>{filtersOpen=!filtersOpen;renderMedia();};
  const fc=$("#f-close"); if(fc) fc.onclick=()=>{filtersOpen=false;renderMedia();};
  const fa=$("#f-apply"); if(fa) fa.onclick=()=>{filtersOpen=false;renderMedia();
    const feed=$(".feed,.empty"); if(feed) feed.scrollIntoView({behavior:"smooth",block:"start"});};
  $("#search-form").onsubmit=e=>{e.preventDefault();filters.q=$("#f-q").value;filters.shown=CFG.POSTS_PER_PAGE||6;renderMedia();};
  const cq=$("#f-clear-q"); if(cq) cq.onclick=()=>{filters.q="";filters.shown=CFG.POSTS_PER_PAGE||6;renderMedia();};
  $("#f-state").onchange=e=>{filters.state=e.target.value;filters.shown=CFG.POSTS_PER_PAGE||6;renderMedia();};
  $("#f-unit").onchange=e=>{filters.unit=e.target.value;filters.shown=CFG.POSTS_PER_PAGE||6;renderMedia();};
  let deb; $("#f-q").oninput=e=>{clearTimeout(deb);deb=setTimeout(()=>{filters.q=e.target.value;filters.shown=CFG.POSTS_PER_PAGE||6;renderMedia();const i=$("#f-q");i.focus();i.setSelectionRange(i.value.length,i.value.length);},350);};
  const more=$("#btn-more"); if(more) more.onclick=()=>{filters.shown+=CFG.POSTS_PER_PAGE||6;renderMedia();};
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
  if(!p){ $("#main").innerHTML=`<div class="empty">المنشور غير موجود أو غير منشور.<br><a href="#/media">عودة للمركز الإعلامي</a></div>`; return; }
  document.title = p.title+" | "+ORG();
  const related = publishedPosts().filter(x=>x.id!==p.id && (x.state===p.state||x.type===p.type)).slice(0,4);
  const shareText = encodeURIComponent(p.title+"\n"+postUrl(p));
  $("#main").innerHTML = `
  <p><a href="#/media">← المركز الإعلامي</a></p>
  <article class="post">${badges(p)}
    <h1>${esc(p.title)}</h1>
    <p style="color:var(--muted);margin:0">${esc(p.summary||"")}</p>
    ${p.image_url?`<figure class="post-media"><img src="${esc(p.image_url)}" alt="${esc(p.image_alt||"")}">${p.image_alt?`<figcaption>${esc(p.image_alt)}</figcaption>`:""}</figure>`:""}
    <dl class="meta-table">
      <div><dt>الرقم المرجعي</dt><dd><bdi>${esc(p.reference||"—")}</bdi></dd></div>
      <div><dt>الولاية / المحلية</dt><dd>${esc(p.state||"—")}${p.locality?" · "+esc(p.locality):""}</dd></div>
      <div><dt>الفئة المستهدفة</dt><dd>${esc(p.unit||"—")}</dd></div>
      <div><dt>تاريخ الحدث</dt><dd>${fmtDate(p.event_date)}</dd></div>
      <div><dt>تاريخ النشر</dt><dd>${fmtDateTime(p.published_at)}</dd></div>
      <div><dt>آخر تحديث</dt><dd>${fmtDateTime(p.updated_at)}</dd></div>
      ${p.claim_place?`<div><dt>مكان / موعد الإعلان</dt><dd>${esc(p.claim_place)}</dd></div>`:""}
      ${p.claim_deadline?`<div><dt>انتهاء الإعلان</dt><dd>${fmtDate(p.claim_deadline)}</dd></div>`:""}
    </dl>
    <div class="post-body">${esc(p.body||"")}</div>
    ${(p.tags||[]).length?`<div class="badges" style="margin-top:16px">${p.tags.map(t=>`<span class="badge">#${esc(t)}</span>`).join("")}</div>`:""}
    <div class="share-row">
      <a class="btn gold small" target="_blank" rel="noopener" href="https://wa.me/?text=${shareText}">مشاركة واتساب</a>
      <a class="btn small" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl(p))}">${ICON_FB} مشاركة فيسبوك</a>
      <button class="btn ghost small" id="btn-copy-link" type="button">نسخ الرابط</button>
      <button class="btn ghost small" id="btn-copy-text" type="button">نسخ نص الإعلان</button>
      <button class="btn ghost small" id="btn-print" type="button">طباعة الإعلان</button>
    </div>
  </article>
  ${related.length?`<h2 class="section-title">منشورات ذات صلة</h2><div class="feed">${related.map(x=>cardHtml(x)).join("")}</div>`:""}`;
  bindCopyButtons();
  $("#btn-copy-link").onclick=()=>copyText(postUrl(p),"اتنسخ الرابط ✓");
  $("#btn-print").onclick=()=>window.print();
  $("#btn-copy-text").onclick=()=>copyText(`${p.title}\n${p.reference||""} · ${fmtDate(p.published_at)}\n\n${p.body||""}\n\n"+ORG()+"\n${postUrl(p)}`,"اتنسخ نص الإعلان ✓");
  renderUrgent();
}

function renderServices(){
  document.title="دليل الخدمات الإلكترونية | "+ORG();
  const cat=(title,items)=>`<section class="panel service-cat"><h2>${title}</h2><ul class="service-list">${items.map(i=>`<li>${i}</li>`).join("")}</ul></section>`;
  $("#main").innerHTML=`
  <section class="hero"><div class="gold-rule"></div><h1>دليل الخدمات الإلكترونية</h1>
  <p>خدمات الإدارة مقسمة حسب الفئة المستهدفة لتسهيل الوصول. تفاصيل الشروط والمستندات تُعتمد من الإدارة وتُحدّث هنا.</p>
  <div class="hero-actions"><a class="btn green" href="${esc(REG_URL())}" target="_blank" rel="noopener">تسجيل المستفيدين</a></div></section>
  <div class="grid-2">
    ${cat("خدمات المتقاعدين",[
      "الطرود السلعية بأسعار مخفضة عبر المجمعات الاستهلاكية",
      "الدعم العيني والمادي الدوري وفي المناسبات",
      "صيوانات المناسبات الاجتماعية",
      "الزيارات الميدانية وتفقد الأحوال",
      "المشاريع الإنتاجية والتمويل الأصغر عبر الشراكات"])}
    ${cat("خدمات أسر الشهداء والمفقودين",[
      "الرعاية والدعم العيني والمادي الدوري وفي المناسبات",
      "الطرود السلعية والمنح المعلنة بمواعيد واضحة",
      "الزيارات الميدانية للأسر وتفقد أحوالها",
      "صيوانات المناسبات",
      "مشاريع إنتاجية لتمكين الأسر اقتصادياً"])}
    ${cat("خدمات الجرحى والمصابين",[
      "متابعة العلاج وتفقد المرضى بالمستشفيات، ومنها مستشفى الرباط الجامعي",
      "الدعم العيني والمادي للجرحى وأسرهم",
      "الزيارات الميدانية والاطمئنان على الأوضاع الصحية",
      "الطرود السلعية والمجمعات الاستهلاكية",
      "مشاريع إنتاجية تناسب القدرات الصحية"])}
    <section class="panel service-cat register-panel"><h2>تسجيل المستفيدين</h2>
      <p>التسجيل في بوابة المستفيدين الرسمية هو الخطوة الأولى للاستفادة من الخدمات والمنافع.</p>
      <a class="btn green" href="${esc(REG_URL())}" target="_blank" rel="noopener">فتح بوابة تسجيل المستفيدين</a>
      <p style="color:var(--muted);font-size:.9rem">يفتح الرابط في تبويب جديد. لا تسجل عبر روابط أو أرقام غير معلنة هنا.</p>
    </section>
  </div>
  ${fraudNoticeHtml()}
  ${faqHtml()}`;
  renderUrgent();
}
function renderAbout(){
  document.title="عن الإدارة | "+ORG();
  $("#main").innerHTML=`
  <section class="hero"><div class="gold-rule"></div><h1>عن الإدارة</h1>
  <p>${esc(ORG())} — ${esc(CFG.ORG_PARENT||"هيئة التوجيه والخدمات")}.</p></section>
  <div class="grid-2">
    <section class="panel"><h2>التعريف بالإدارة ومهامها</h2>
      <p>تُعنى الإدارة برعاية منسوبي الشرطة المتقاعدين وأسر الشهداء والمفقودين والجرحى والمصابين، وتوثيق وإبراز إنجازاتها وأنشطتها ومبادراتها، وتقديم الدعم العيني والمادي دورياً وفي المناسبات، عبر المجمعات الاستهلاكية والطرود السلعية بأسعار مخفضة وصيوانات المناسبات والزيارات الميدانية والمشاريع الإنتاجية.</p>
      <ul>
        <li>رعاية المتقاعدين وأسر الشهداء والمفقودين والجرحى والمصابين.</li>
        <li>إدارة المجمعات الاستهلاكية وصرف الطرود السلعية والمنح.</li>
        <li>الزيارات الميدانية وتفقد الأسر والمرضى بالمستشفيات.</li>
        <li>المشروعات الإنتاجية والشراكات لتمكين الأسر اقتصادياً.</li>
      </ul>
    </section>
    <section class="panel"><h2>كلمة مدير الإدارة</h2>
      <p><strong>اللواء شرطة حقوقي عبدالله أبكر آدم</strong><br><span style="color:var(--muted)">مدير الإدارة العامة لخدمات المتقاعدين وأسر الشهداء</span></p>
      <div class="notice">نص كلمة مدير الإدارة يُعتمد من الإدارة ويُنشر هنا كما هو. (موضع مخصص للكلمة الرسمية)</div>
    </section>
    <section class="panel"><h2>الهيكل التنظيمي</h2>
      <ul>
        <li>هيئة التوجيه والخدمات</li>
        <li>${esc(ORG())}</li>
        <li>إدارات وأقسام الخدمات والرعاية والمشروعات <span style="color:var(--muted)">(التفصيل يُعتمد من الإدارة)</span></li>
        <li>الفروع والمكاتب الولائية والمجمعات الاستهلاكية</li>
      </ul>
    </section>
    <section class="panel"><h2>الفروع والمكاتب الولائية</h2>
      <p>قائمة الفروع والمكاتب الولائية وعناوينها وهواتفها تُعتمد من الإدارة وتُنشر هنا. لتصفية المجمعات ومكاتب الخدمة حسب الولاية، راجع صفحة <a href="#/contact">تواصل معنا</a>.</p>
      <div class="notice">القائمة الرسمية الكاملة: تُعتمد من الإدارة.</div>
    </section>
  </div>`;
  renderUrgent();
}
function renderProjects(){
  document.title="المشروعات والشراكات | "+ORG();
  const proj=publishedPosts().filter(x=>x.type==="مشروع وشراكة")
    .sort((a,b)=>new Date(b.published_at||0)-new Date(a.published_at||0));
  $("#main").innerHTML=`
  <section class="hero"><div class="gold-rule"></div><h1>المشروعات والشراكات</h1>
  <p>مشروعات إنتاجية واستثمارية لتمكين أسر الشهداء والمتقاعدين والجرحى اقتصادياً، ومذكرات تفاهم مع البنوك ومؤسسات التمويل الأصغر والجهات الداعمة.</p></section>
  <div class="grid-2">
    <section class="panel"><h2>المشروعات الإنتاجية والاستثمارية</h2>
      <p>مشاريع إنتاجية للأسر المستفيدة لتحسين الدخل والاعتماد على الذات، تُعلن تفاصيلها وشروط الاستفادة منها في المركز الإعلامي فور اعتمادها.</p>
      <div class="notice">قائمة المشروعات الجارية وشروطها: تُعتمد من الإدارة.</div>
    </section>
    <section class="panel"><h2>مذكرات التفاهم والشراكات</h2>
      <p>شراكات مع بنوك ومؤسسات تمويل أصغر وجهات داعمة لتقديم التمويل والخدمات للمستفيدين.</p>
      <div class="notice">أسماء الجهات الشريكة ونصوص مذكرات التفاهم: تُعتمد من الإدارة قبل النشر.</div>
    </section>
  </div>
  <h2 class="section-title">أخبار المشروعات والشراكات</h2>
  ${proj.length?`<div class="feed">${proj.map(x=>cardHtml(x)).join("")}</div>`
    :`<div class="empty">لا أخبار مشروعات منشورة بعد.</div>`}
  ${fraudNoticeHtml()}`;
  bindCopyButtons();
  renderUrgent();
}
function renderInquiry(){
  document.title="تواصل معنا والدعم الفني | "+ORG();
  $("#main").innerHTML=`
  <section class="hero"><div class="gold-rule"></div><h1>تواصل معنا والدعم الفني</h1>
  <p>الشكاوى والمقترحات والدعم الفني: اكتب اسمك ورسالتك وأرسل مباشرة، بلا إنشاء حساب. الرسالة تصل الإدارة ولا تظهر للعامة، ويظهر لك رقم مرجعي للمتابعة.</p></section>
  <section class="panel">
    ${fraudNoticeHtml()}
    <form id="inq-form" novalidate>
      <div class="form-grid">
        <label class="field">اسم المرسل *<input name="name" required maxlength="80" autocomplete="name" placeholder="الاسم الكريم"></label>
        <label class="field">رقم الهاتف (اختياري، للرد عليك)<input name="phone" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="09xxxxxxxx"></label>
        <label class="field full">موضوع الرسالة
          <select name="topic"><option>شكوى</option><option>مقترح</option><option>دعم فني لتسجيل المستفيدين</option><option>استعلام عن خدمة</option><option>طرود سلعية ومنح</option><option>مجمعات استهلاكية</option><option>أخرى</option></select></label>
        <label class="field full">نص الرسالة *<textarea name="message" required maxlength="1200" placeholder="اكتب شكواك أو مقترحك بوضوح، دون بيانات حساسة لا حاجة لها"></textarea>
        <span class="char-count"><span id="inq-count">0</span> / 1200</span></label>
        <label class="hp" aria-hidden="true">اترك هذا الحقل فارغاً<input name="website" tabindex="-1" autocomplete="off"></label>
      </div>
      <div id="turnstile-box" style="margin:12px 0"></div>
      <p style="color:var(--muted);font-size:.9rem">رسالتك سرية وتُستخدم للرد عليك فقط، الرد بحسب طبيعة الرسالة وازدحام العمل، واحتفظ بالرقم المرجعي الذي سيظهر لك للمتابعة.</p>
      <button class="btn gold" type="submit" id="inq-submit">إرسال الرسالة</button>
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
    if(message.length<10){ msg.textContent="نص الرسالة قصير جداً؛ اشرح رسالتك أكثر."; return; }
    if((message.match(/https?:\/\//g)||[]).length>1){ msg.textContent="لا تكثر الروابط في الرسالة؛ رابط واحد يكفي إن لزم."; return; }
    if(CFG.TURNSTILE_SITE_KEY && !turnstileToken){ msg.textContent="أكمل التحقق الأمني أولاً."; return; }
    const last=Number(localStorage.getItem("spp_last_inquiry")||0);
    if(Date.now()-last<60000){ msg.textContent="انتظر دقيقة قبل إرسال رسالة أخرى."; return; }
    $("#inq-submit").disabled=true; msg.textContent="جارٍ الإرسال…";
    const reference="CMP-"+new Date().getFullYear()+"-"+String(Math.floor(100000+Math.random()*900000));
    const payload={name,phone:phone||null,topic,message,status:"new",reference};
    try{
      if(SUPABASE_ON){
        try{ await sbFetch("/rest/v1/inquiries",{method:"POST",body:JSON.stringify(payload),headers:{Prefer:"return=minimal"}}); }
        catch(e1){ const {reference:_r,...rest}=payload;
          await sbFetch("/rest/v1/inquiries",{method:"POST",body:JSON.stringify({...rest,topic:topic+" ["+reference+"]"}),headers:{Prefer:"return=minimal"}}); }
      }else{
        inquiries.unshift({id:"inq-"+Date.now(),...payload,created_at:new Date().toISOString()});
        savePreview();
      }
      localStorage.setItem("spp_last_inquiry",String(Date.now()));
      form.reset(); $("#inq-count").textContent="0";
      msg.innerHTML="وصلت رسالتك إلى الإدارة. رقم المتابعة المرجعي: <bdi><strong>"+reference+"</strong></bdi> — احتفظ به واذكره عند المتابعة.";
      toast("تم إرسال الرسالة ✓");
    }catch(err){
      msg.textContent="تعذر الإرسال الآن. حاول لاحقاً أو تواصل عبر مكتب الخدمة في ولايتك.";
    }finally{ $("#inq-submit").disabled=false; }
  };
  renderUrgent();
}

const BRANCHES=[
  {name:"المجمع الاستهلاكي — الخرطوم غرب",state:"الخرطوم",kind:"مجمع استهلاكي",address:"الخرطوم غرب (العنوان التفصيلي يُعتمد من الإدارة)",phone:""},
  {name:"مكتب خدمة المستفيدين — الخرطوم",state:"الخرطوم",kind:"مكتب خدمة",address:"يُعتمد من الإدارة",phone:""},
  {name:"مكتب خدمة المستفيدين — الجزيرة",state:"الجزيرة",kind:"مكتب خدمة",address:"ود مدني (يُعتمد من الإدارة)",phone:""},
  {name:"مكتب خدمة المستفيدين — البحر الأحمر",state:"البحر الأحمر",kind:"مكتب خدمة",address:"بورتسودان (يُعتمد من الإدارة)",phone:""},
  {name:"مكتب خدمة المستفيدين — نهر النيل",state:"نهر النيل",kind:"مكتب خدمة",address:"عطبرة (يُعتمد من الإدارة)",phone:""}
];
function renderContact(){
  renderInquiry();
  const main=$("#main");
  const extra=document.createElement("div");
  extra.innerHTML=`
  <div class="grid-2" style="margin-top:16px">
    <section class="panel"><h2>هواتف التواصل والدعم الفني</h2>
      <table class="simple"><tr><th>الجهة</th><th>الهاتف</th></tr>
      <tr><td>الدعم الفني لتسجيل المستفيدين</td><td>يُعتمد من الإدارة</td></tr>
      <tr><td>مكاتب خدمة المستفيدين</td><td>يُعتمد من الإدارة</td></tr>
      <tr><td>المجمعات الاستهلاكية</td><td>يُعتمد من الإدارة</td></tr></table>
      <p style="color:var(--muted)">تُنشر الأرقام الرسمية هنا فور اعتمادها؛ لا تعتمد على أرقام متداولة في الرسائل.</p>
    </section>
    <section class="panel"><h2>المجمعات الاستهلاكية ومكاتب الخدمة</h2>
      <label class="field">تصفية حسب الولاية
        <select id="branch-state"><option value="">كل الولايات</option>${STATES.map(s=>`<option>${esc(s)}</option>`).join("")}</select>
      </label>
      <div id="branch-list" style="margin-top:10px"></div>
      <div class="map-placeholder" aria-label="موضع الخريطة">خريطة مواقع المجمعات ومكاتب الخدمة تظهر هنا بعد اعتماد العناوين الرسمية من الإدارة.</div>
    </section>
  </div>
  ${faqHtml()}`;
  main.appendChild(extra);
  const draw=()=>{
    const st=$("#branch-state").value;
    const list=BRANCHES.filter(b=>!st||b.state===st);
    $("#branch-list").innerHTML=list.length?`<table class="simple"><tr><th>الموقع</th><th>الولاية</th><th>العنوان</th></tr>${
      list.map(b=>`<tr><td>${esc(b.name)}<br><span style="color:var(--muted)">${esc(b.kind)}</span></td><td>${esc(b.state)}</td><td>${esc(b.address)}${b.phone?`<br><a class="call-link" href="tel:${esc(b.phone)}">${ICON_PHONE}<bdi>${esc(b.phone)}</bdi></a>`:""}</td></tr>`).join("")}</table>`
      :`<div class="empty">لا مواقع مدرجة لهذه الولاية بعد؛ القائمة تُستكمل باعتماد الإدارة.</div>`;
  };
  $("#branch-state").onchange=draw; draw();
}

/* ---------- لوحة الأدمن ---------- */
let adminTab="posts", editingId=null;
function renderAdmin(){
  document.title="دخول إدارة المنصة | "+ORG();
  if(SUPABASE_ON && !adminToken){
    $("#main").innerHTML=`<section class="panel" style="max-width:480px;margin-inline:auto">
      <h2>دخول إدارة المنصة</h2>
      <div class="notice"><strong>هذا الدخول مخصص لإدارة المنصة فقط.</strong><br>
      تسجيل الدخول بحساب الإدارة المعتمد وحده، ولا يوجد إنشاء حساب جديد ولا تسجيل للجمهور في المنصة. الجمهور يتصفح الخدمات والأخبار ويرسل الشكاوى والمقترحات بلا أي حساب.</div>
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
  ${SUPABASE_ON?"":'<div class="notice">معاينة فقط: التعديلات تحفظ في متصفحك (localStorage) ولا تصل الجمهور. هيّئ Supabase في config.js وشغّل supabase-setup-complete.sql للتشغيل الحقيقي.</div>'}
  <div class="admin-tabs">
    <button class="chip ${adminTab==="posts"?"active":""}" data-tab="posts" type="button">المنشورات (${posts.length})</button>
    <button class="chip ${adminTab==="new"?"active":""}" data-tab="new" type="button">${editingId?"تعديل منشور":"منشور جديد"}</button>
    <button class="chip ${adminTab==="inquiries"?"active":""}" data-tab="inquiries" type="button">الشكاوى والمقترحات</button>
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
      <label class="field">نوع المنشور<select name="type">${options(TYPES,p.type)}</select></label>
      <label class="field">الولاية<select name="state">${options(STATES,p.state)}</select></label>
      <label class="field">المحلية / المدينة<input name="locality" maxlength="60" value="${v("locality")}"></label>
      <label class="field">الفئة المستهدفة<select name="unit">${options(UNITS,p.unit)}</select></label>
      <label class="field">تاريخ الحدث<input name="event_date" type="date" value="${v("event_date")}"></label>
      <label class="field">الحالة<select name="status"><option value="draft" ${p.status!=="published"?"selected":""}>مسودة</option><option value="published" ${p.status==="published"?"selected":""}>منشور</option></select></label>
      <label class="field">مكان / موعد الإعلان (إن وجد)<input name="claim_place" maxlength="120" value="${v("claim_place")}"></label>
      <label class="field">تاريخ انتهاء الإعلان<input name="claim_deadline" type="date" value="${v("claim_deadline")}"></label>
      <label class="field full">وسوم (افصل بفاصلة)<input name="tags" value="${esc((p.tags||[]).join("، "))}" placeholder="طرود سلعية، زيارة ميدانية"></label>
      <label class="field">صورة المنشور<input name="image" type="file" accept="image/*"></label>
      <label class="field">النص البديل للصورة<input name="image_alt" maxlength="160" value="${v("image_alt")}" placeholder="وصف قصير للصورة"></label>
      <label class="field">رابط صورة جاهز (اختياري)<input name="image_url" dir="ltr" value="${v("image_url")}" placeholder="https://…"></label>
      <label class="field">الرقم المرجعي<input name="reference" dir="ltr" value="${v("reference")}" placeholder="يولد تلقائياً إن ترك فارغاً"></label>
      <label class="field" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="pinned" style="width:auto" ${p.pinned?"checked":""}> منشور مثبّت</label>
      <label class="field" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="urgent" style="width:auto" ${p.urgent?"checked":""}> تنبيه عاجل</label>
    </div>
    <div class="notice">قبل النشر: احترام خصوصية المستفيدين والأسر، عدم نشر أرقام هواتف أو بيانات مالية أو طبية حساسة، والتأكد من مواعيد الإعلانات وأماكنها.</div>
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
        reference:f.reference.value.trim()||p.reference||("RTS-"+new Date().getFullYear()+"-"+String(Math.floor(1000+Math.random()*9000))),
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
      msg.textContent="تعذر الحفظ. لو دي أول مرة، شغّل ملف supabase-setup-complete.sql في Supabase أولاً. ("+err.message+")";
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
  $("#admin-body").innerHTML=`<p style="color:var(--muted)">جارٍ تحميل الشكاوى والمقترحات…</p>`;
  try{ await loadInquiries(); }catch(e){ $("#admin-body").innerHTML=`<div class="empty">تعذر تحميل الشكاوى والمقترحات.</div>`; return; }
  const statusAr={new:"جديد",read:"مقروء",replied:"تم الرد",archived:"مؤرشف"};
  $("#admin-body").innerHTML=inquiries.length?`<div class="admin-list">${inquiries.map(q=>`
    <div class="admin-row"><div class="grow"><strong>${esc(q.name)}</strong> · ${esc(q.topic||"")}
    <small>${fmtDateTime(q.created_at)}${q.phone?" · <bdi>"+esc(q.phone)+"</bdi>":""}${q.reference?" · <bdi>"+esc(q.reference)+"</bdi>":""} · ${statusAr[q.status]||esc(q.status)}</small>
    <div class="inquiry-body">${esc(q.message)}</div></div>
    <select data-inq="${esc(q.id)}" aria-label="حالة الرسالة">${Object.entries(statusAr).map(([k,v])=>`<option value="${k}" ${q.status===k?"selected":""}>${v}</option>`).join("")}</select>
    </div>`).join("")}</div>`
    :`<div class="empty">لا رسائل بعد. جرّب إرسال رسالة من صفحة «تواصل معنا».</div>`;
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
    if(SUPABASE_ON&&!adminToken&&!posts.length){ try{ await loadPosts(); }catch(e){} }
    if(hash.startsWith("#/p/")){ setNav("media"); renderPost(decodeURIComponent(hash.slice(4))); }
    else if(hash==="#/about"){ setNav("about"); renderAbout(); }
    else if(hash==="#/services"){ setNav("services"); renderServices(); }
    else if(hash==="#/projects"){ setNav("projects"); renderProjects(); }
    else if(hash==="#/media"){ setNav("media"); renderMedia(); }
    else if(hash==="#/contact"||hash==="#/inquiry"){ setNav("contact"); renderContact(); }
    else if(hash==="#/admin"){ setNav(""); if(SUPABASE_ON&&adminToken) await loadPosts(); renderAdmin(); }
    else{ setNav("home"); renderHome(); }
  }catch(err){
    $("#main").innerHTML=`<div class="empty">تعذر تحميل المحتوى الآن. تحقق من الاتصال وحاول مجدداً.<br><small>${esc(err.message)}</small></div>`;
  }
}
function initChrome(){
  $("#brand-logo").src=CFG.LOGO_PATH||"logo.jpg";
  $("#brand-name").textContent=ORG();
  $("#brand-sub").textContent=(CFG.ORG_PARENT||"");
  const tf=$("#trust-fb"); if(tf){ if(CFG.FACEBOOK_URL) tf.href=CFG.FACEBOOK_URL; else tf.style.display="none"; }
  document.querySelectorAll("[data-reg-link]").forEach(a=>a.href=REG_URL());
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
    if(location.hash!=="#/media"){ location.hash="#/media"; setTimeout(()=>{const i=$("#f-q");if(i)i.focus();},120); }
    else{ const i=$("#f-q"); if(i){ i.scrollIntoView({behavior:"smooth",block:"center"}); i.focus(); } }
  };
  /* تكبير الخط لكبار السن وضعاف النظر: ثلاث درجات محفوظة */
  const fontBtn=$("#btn-font");
  if(fontBtn){
    const sizes=["100%","112%","125%"];
    let fi=Number(localStorage.getItem("spp_font")||0);
    const applyFont=()=>{document.documentElement.style.fontSize=sizes[fi];
      fontBtn.setAttribute("aria-pressed",fi>0); fontBtn.title="حجم الخط: "+sizes[fi];};
    applyFont();
    fontBtn.onclick=()=>{fi=(fi+1)%sizes.length;localStorage.setItem("spp_font",String(fi));applyFont();
      toast("حجم الخط "+sizes[fi]);};
  }
}
window.addEventListener("hashchange",route);
initChrome();
Promise.allSettled([loadPosts(),loadSettings()]).then(route);
