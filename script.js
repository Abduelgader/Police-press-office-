/* موقع الإدارة العامة لخدمات المتقاعدين وأسر الشهداء
   واجهة ثابتة + Supabase عبر REST مباشرة (بلا مكتبات خارجية).
   بلا تهيئة Supabase تعمل في وضع معاينة محلي. */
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

/* منشورات معاينة محلية بصياغة عامة، لا تنسخ نصوص فيسبوك.
   تُستبدل بالمحتوى الرسمي عند التهيئة. */
const DEMO_POSTS = [
 {id:"d1",slug:"demo-parcels",title:"مواعيد صرف الطرود السلعية بأسعار مخفضة للمستفيدين",summary:"مواعيد صرف الطرود السلعية والمنح للمستفيدين المسجلين، عبر المجمعات الاستهلاكية ومكاتب الخدمة بالولايات.",body:"تعلن الإدارة العامة لخدمات المتقاعدين وأسر الشهداء عن بدء صرف الطرود السلعية بأسعار مخفضة للمستفيدين المسجلين، عبر المجمعات الاستهلاكية ومكاتب الخدمة بالولايات، خلال المواعيد الموضحة في بيانات الإعلان.\n\nيُنشر الإعلان الحقيقي هنا بنص الإدارة المعتمد ومواعيده الدقيقة.",type:"إعلان مهم",state:"الخرطوم",locality:"",unit:"عام",event_date:"2026-12-23",published_at:"2026-12-23T09:00:00+02:00",updated_at:"2026-12-23T09:00:00+02:00",tags:["طرود سلعية"],image_url:"",image_alt:"",pinned:true,urgent:true,status:"published",reference:"RTS-2026-0001",claim_place:"المجمعات الاستهلاكية ومكاتب الخدمة",claim_deadline:"2027-01-15"},
 {id:"d2",slug:"demo-consumer-complex",title:"المجمع الاستهلاكي بالخرطوم غرب في خدمة المستفيدين",summary:"المجمع الاستهلاكي يوفر السلع الأساسية بأسعار مخفضة للمتقاعدين وأسر الشهداء والجرحى.",body:"يواصل المجمع الاستهلاكي بالخرطوم غرب تقديم السلع الأساسية بأسعار مخفضة لمنسوبي الشرطة المتقاعدين وأسر الشهداء والجرحى، ضمن جهود الإدارة لتخفيف أعباء المعيشة.",type:"خدمة ومنفعة",state:"الخرطوم",locality:"الخرطوم غرب",unit:"عام",event_date:"2026-12-22",published_at:"2026-12-22T18:30:00+02:00",updated_at:"2026-12-22T18:30:00+02:00",tags:["مجمع استهلاكي"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"RTS-2026-0002",claim_place:"",claim_deadline:""},
 {id:"d3",slug:"demo-field-visit",title:"زيارات ميدانية لأسر الشهداء والمفقودين والمتقاعدين",summary:"تفقد أحوال أسر الشهداء والمفقودين والمتقاعدين والجرحى وتقديم الدعم العيني والمادي.",body:"نفذت الإدارة زيارات ميدانية لعدد من أسر الشهداء والمفقودين والمتقاعدين والجرحى، للوقوف على أحوالهم وتقديم الدعم العيني والمادي، تأكيداً لرسالتها في الرعاية والوفاء.",type:"زيارة ميدانية",state:"الجزيرة",locality:"ود مدني",unit:"أسر الشهداء والمفقودين",event_date:"2026-12-21",published_at:"2026-12-21T12:00:00+02:00",updated_at:"2026-12-21T12:00:00+02:00",tags:["زيارة ميدانية"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"RTS-2026-0003",claim_place:"",claim_deadline:""},
 {id:"d4",slug:"demo-rabat-hospital",title:"تفقد الجرحى والمصابين بمستشفى الرباط الجامعي",summary:"إعلان يوضح تفقد مرضى وجرحى والاطمئنان على سير العلاج.",body:"تفقدت قيادة الإدارة الجرحى والمصابين من منسوبي الشرطة بمستشفى الرباط الجامعي، واطمأنت على أوضاعهم الصحية وسير علاجهم، مع تقديم الدعم اللازم لهم ولأسرهم.",type:"زيارة ميدانية",state:"الخرطوم",locality:"",unit:"الجرحى والمصابون",event_date:"2026-12-20",published_at:"2026-12-20T20:00:00+02:00",updated_at:"2026-12-20T20:00:00+02:00",tags:["جرحى","مستشفى الرباط"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"RTS-2026-0004",claim_place:"",claim_deadline:""},
 {id:"d5",slug:"demo-awnings",title:"صيوانات المناسبات في خدمة أسر المستفيدين",summary:"إعلان يوضح صيوانات المناسبات المقدمة للأسر في الأفراح والأتراح.",body:"توفر الإدارة صيوانات المناسبات لأسر المتقاعدين والشهداء والجرحى في مناسباتهم الاجتماعية، ضمن حزمة الخدمات والمنافع المقدمة للمستفيدين.",type:"خدمة ومنفعة",state:"الخرطوم",locality:"",unit:"عام",event_date:"2026-12-19",published_at:"2026-12-19T11:00:00+02:00",updated_at:"2026-12-19T11:00:00+02:00",tags:["صيوانات"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"RTS-2026-0005",claim_place:"",claim_deadline:""},
 {id:"d6",slug:"demo-productive-project",title:"مشاريع إنتاجية لدعم أسر الشهداء والمتقاعدين",summary:"مشروعات إنتاجية لتمكين أسر الشهداء والمتقاعدين اقتصادياً وتحسين دخلها.",body:"تعمل الإدارة على مشروعات إنتاجية واستثمارية لدعم أسر الشهداء والمتقاعدين والجرحى، وتمكينهم اقتصادياً عبر شراكات مع جهات داعمة ومؤسسات تمويل.",type:"مشروع وشراكة",state:"نهر النيل",locality:"عطبرة",unit:"أسر الشهداء والمفقودين",event_date:"2026-12-18",published_at:"2026-12-18T16:45:00+02:00",updated_at:"2026-12-18T16:45:00+02:00",tags:["مشاريع إنتاجية"],image_url:"",image_alt:"",pinned:false,urgent:false,status:"published",reference:"RTS-2026-0006",claim_place:"",claim_deadline:""}
];

const LS_POSTS = "spp_preview_posts", LS_INQ = "spp_preview_inquiries", LS_THEME = "spp_theme", LS_DATA = "spp_data_saver";
let posts = [], inquiries = [], adminToken = sessionStorage.getItem("spp_admin_token") || "";
let filters = { type:"الكل", state:"", unit:"", q:"", shown: CFG.POSTS_PER_PAGE || 6 };
const DEFAULT_SETTINGS = {
  logo_url:"", cover_url:"",
  contact_phone:"", whatsapp:"", contact_email:"", working_hours:"الأحد – الخميس، 8 صباحاً – 3 عصراً",
  facebook_url:"",
  stat_beneficiaries:"", stat_branches:"",
  director_word:"أهلنا من المتقاعدين وأسر الشهداء والمفقودين والجرحى والمصابين، خدمتكم واجب ووفاء لمن قدّموا للوطن. تعمل الإدارة على تطوير خدماتها وتقريبها منكم في الولايات كافة، عبر المجمعات الاستهلاكية والطرود السلعية والزيارات الميدانية والمشاريع الإنتاجية، وبابنا مفتوح لملاحظاتكم ومقترحاتكم عبر هذه المنصة ومكاتب الخدمة.",
  org_structure:"هيئة التوجيه والخدمات\nالإدارة العامة لخدمات المتقاعدين وأسر الشهداء\nإدارة الرعاية والخدمات الاجتماعية\nإدارة المجمعات الاستهلاكية والمنافع\nإدارة المشروعات والشراكات\nإدارة الإعلام والعلاقات العامة\nالفروع والمكاتب الولائية والمجمعات الاستهلاكية",
  branches_text:"المجمع الاستهلاكي|الخرطوم|الخرطوم غرب|\nمكتب خدمة المستفيدين|الخرطوم|الخرطوم|\nمكتب خدمة المستفيدين|الجزيرة|ود مدني|\nمكتب خدمة المستفيدين|البحر الأحمر|بورتسودان|\nمكتب خدمة المستفيدين|نهر النيل|عطبرة|\nمكتب خدمة المستفيدين|كسلا|كسلا|\nمكتب خدمة المستفيدين|القضارف|القضارف|\nمكتب خدمة المستفيدين|شمال كردفان|الأبيض|\nمكتب خدمة المستفيدين|جنوب كردفان|كادوقلي|\nمكتب خدمة المستفيدين|النيل الأبيض|ربك|\nمكتب خدمة المستفيدين|النيل الأزرق|الدمازين|\nمكتب خدمة المستفيدين|سنار|سنار|\nمكتب خدمة المستفيدين|شمال دارفور|الفاشر|\nمكتب خدمة المستفيدين|جنوب دارفور|نيالا|\nمكتب خدمة المستفيدين|غرب دارفور|الجنينة|\nمكتب خدمة المستفيدين|شرق دارفور|الضعين|\nمكتب خدمة المستفيدين|وسط دارفور|زالنجي|\nمكتب خدمة المستفيدين|الشمالية|دنقلا|\nمكتب خدمة المستفيدين|غرب كردفان|الفولة|"
};
let siteSettings = {...DEFAULT_SETTINGS};
let beneficiaries = [];
let postsLoaded = false;
let adminVerified = false;
function setting(k){ return (siteSettings[k]||"").trim() || DEFAULT_SETTINGS[k] || ""; }
function branchList(){
  return setting("branches_text").split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{
    const [name,state,address,phone]=l.split("|").map(x=>(x||"").trim());
    return {name:name||"مكتب خدمة",state:state||"",address:address||"—",phone:phone||""};
  });
}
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
      (rows||[]).forEach(r=>{ if(r.value) siteSettings[r.key]=r.value; });
    }
  }catch(e){ /* جدول الإعدادات لم يُنشأ بعد: تبقى القيم الافتراضية */ }
  const bl=$("#brand-logo"); if(bl) bl.src=logoSrc();
  const tf=$("#trust-fb"); const fb=setting("facebook_url")||CFG.FACEBOOK_URL;
  if(tf){ if(fb){tf.href=fb;tf.style.display="";} else tf.style.display="none"; }
}

function loadingHtml(text){
  return `<div class="loading-box" role="status" aria-live="polite"><span class="spinner" aria-hidden="true"></span><p>${esc(text||"جاري تحميل المعلومات…")}</p></div>`;
}
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.hidden=false; clearTimeout(t._h); t._h=setTimeout(()=>t.hidden=true,3200); }
function fmtDate(iso){ if(!iso) return "—"; const d=new Date(iso); return isNaN(d)?esc(iso):d.toLocaleDateString("ar-SD",{year:"numeric",month:"long",day:"numeric"}); }
function fmtDateTime(iso){ if(!iso) return "—"; const d=new Date(iso); return isNaN(d)?esc(iso):d.toLocaleString("ar-SD",{year:"numeric",month:"long",day:"numeric",hour:"numeric",minute:"2-digit"}); }
function normalizeAr(s){ return String(s||"").replace(/[ً-ٰٟ]/g,"").replace(/[إأآا]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي").toLowerCase().trim(); }
function slugify(s){ const base=normalizeAr(s).replace(/[^a-z0-9\u0600-\u06FF]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60); return base || ("post-"+Date.now()); }
function isDemo(p){ return String(p.id||"").startsWith("d") && !SUPABASE_ON; }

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
  const ctrl = new AbortController();
  const timer = setTimeout(()=>ctrl.abort(), 15000);
  let res;
  try{ res = await fetch(CFG.SUPABASE_URL.replace(/\/$/,"") + path, { ...opts, headers, signal: ctrl.signal }); }
  finally{ clearTimeout(timer); }
  if(!res.ok){ const txt = await res.text().catch(()=> ""); throw new Error("Supabase " + res.status + " " + txt.slice(0,180)); }
  if(res.status === 204) return null;
  const txt = await res.text(); return txt ? JSON.parse(txt) : null;
}
async function loadPosts(){
  if(!SUPABASE_ON){ loadPreview(); postsLoaded=true; return; }
  const q = adminToken
    ? "/rest/v1/posts?select=*&order=published_at.desc.nullslast"
    : "/rest/v1/posts?select=*&status=eq.published&order=published_at.desc.nullslast";
  posts = await sbFetch(q, { token: adminToken || undefined });
  postsLoaded = true;
}
async function verifyAdmin(){
  if(!SUPABASE_ON) return true;
  if(!adminToken) return false;
  try{ return (await sbFetch("/rest/v1/rpc/is_admin",{method:"POST",token:adminToken,body:"{}"})) === true; }
  catch(e){ return false; }
}
async function loadInquiries(){
  if(!SUPABASE_ON){ loadPreview(); return; }
  inquiries = await sbFetch("/rest/v1/inquiries?select=*&order=created_at.desc", { token: adminToken });
}
function publishedPosts(){ const now=new Date(); return posts.filter(p=>p.status==="published" && (!p.published_at || new Date(p.published_at)<=now)); }

/* ---------- العرض العام ---------- */
/* ---------- تفاعل المنشورات: إعجاب وتعليقات ومشاركة (تصميم قريب لفيسبوك) ---------- */
const ICON_HEART='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.7C6.4 17 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.3.9 4.4 2.3C13.1 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7.1-9 10.8z"/></svg>';
const ICON_COMMENT='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l-1 1V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/><path d="M8.5 11h7M8.5 14.5h4"/></svg>';
const ICON_SHARE='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 5.5 19 3l-2.5 6"/><path d="M19 3c-4 1.5-7 4.5-8.5 9"/><path d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5"/></svg>';
const ICON_WA='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2z"/></svg>';
const ICON_IG='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>';
const ICON_X='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.8 3h3l-6.7 7.7L22 21h-6.2l-4.8-6.3L5.4 21h-3l7.2-8.2L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.1h1.7L7.4 4.8H5.6l11.1 14.3z"/></svg>';
const ICON_LINK='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7-7.1L11.5 5.4"/><path d="M14 10a5 5 0 0 0-7.1 0L4.1 12.8a5 5 0 0 0 7 7.1l1.4-1.3"/></svg>';
const ICON_IMAGE='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 3 3 3-3 5 5"/></svg>';
const ICON_VIDEO='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10 5-3v10l-5-3"/></svg>';
const ICON_PIN='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6l-1 7 3 3H7l3-3-1-7z"/><path d="M12 14v7"/></svg>';
const ICON_EDIT='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="m13.5 6.5 3 3"/></svg>';
const ICON_TRASH='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13"/></svg>';
const ICON_DOC='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>';
const ICON_USERS='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5M16 5.2a3.5 3.5 0 0 1 0 5.9M18.5 15.4c1.6.7 2.6 2.2 3 4.6"/></svg>';
const ICON_MAIL='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>';
const ICON_GEAR='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/></svg>';

/* أيقونات Lucide (lucide.dev) — ترخيص ISC، مسارات مضمّنة محلياً بلا روابط خارجية */
const LUC=(inner)=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const ICON_BUILDING=LUC('<path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M12 6h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M16 6h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/><path d="M8 6h.01"/><path d="M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/><rect x="4" y="2" width="16" height="20" rx="2"/>');
const ICON_IDCARD=LUC('<path d="M13 19a4 4 0 0 0-8 0"/><path d="M16 10h2"/><path d="M16 14h2"/><circle cx="9" cy="12" r="3"/><rect x="2" y="5" width="20" height="14" rx="2"/>');
const ICON_NEWSPAPER=LUC('<path d="M15 18h-5"/><path d="M18 14h-8"/><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2"/><rect width="8" height="4" x="10" y="6" rx="1"/>');
const ICON_BOOKMARK=LUC('<path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/>');
const ICON_LANDMARK=LUC('<path d="M10 18v-7"/><path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>');
const ICON_BRIEFCASE=LUC('<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>');
const ICON_CLIPBOARD=LUC('<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>');
const ICON_MEGAPHONE=LUC('<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"/><path d="M8 6v8"/>');
const ICON_USERROUND=LUC('<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>');
const ICON_USERCHECK=LUC('<path d="m16 11 2 2 4-4"/><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>');
const ICON_PLUS='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
function videoEmbedHtml(url){
  const u=String(url||"").trim(); if(!u) return "";
  const yt=u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if(yt) return `<div class="card-video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(yt[1])}" title="فيديو المنشور" loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  if(/\.(mp4|webm)(\?|$)/i.test(u)) return `<div class="card-video"><video controls preload="metadata" src="${esc(u)}"></video></div>`;
  return `<p class="post-meta-line"><a href="${esc(u)}" target="_blank" rel="noopener">مشاهدة فيديو المنشور</a></p>`;
}

function deviceId(){
  let id=localStorage.getItem("spp_device_id");
  if(!id){ id=(crypto.randomUUID?crypto.randomUUID():"dev-"+Date.now()+"-"+Math.random().toString(36).slice(2,12));
    localStorage.setItem("spp_device_id",id); }
  return id;
}
const likeCounts={}, commentCounts={}, myLikes=new Set(JSON.parse(localStorage.getItem("spp_my_likes")||"[]"));
let engagementLoaded=false;
function saveMyLikes(){ localStorage.setItem("spp_my_likes",JSON.stringify([...myLikes])); }
function previewLikes(){ try{return JSON.parse(localStorage.getItem("spp_likes")||"{}");}catch(e){return{};} }
function previewComments(){ try{return JSON.parse(localStorage.getItem("spp_comments")||"[]");}catch(e){return[];} }

async function loadEngagement(){
  if(engagementLoaded) return; engagementLoaded=true;
  try{
    if(!SUPABASE_ON){
      const likes=previewLikes();
      Object.entries(likes).forEach(([pid,arr])=>likeCounts[pid]=(arr||[]).length);
      previewComments().filter(c=>c.status!=="hidden").forEach(c=>commentCounts[c.post_id]=(commentCounts[c.post_id]||0)+1);
    }else{
      const [lc,cc,mine]=await Promise.all([
        sbFetch("/rest/v1/rpc/post_like_counts",{method:"POST",body:"{}"}),
        sbFetch("/rest/v1/rpc/post_comment_counts",{method:"POST",body:"{}"}),
        sbFetch("/rest/v1/rpc/my_liked_posts",{method:"POST",body:JSON.stringify({p_device_id:deviceId()})})
      ]);
      (lc||[]).forEach(r=>likeCounts[r.post_id]=Number(r.cnt)||0);
      (cc||[]).forEach(r=>commentCounts[r.post_id]=Number(r.cnt)||0);
      (mine||[]).forEach(r=>myLikes.add(String(r.post_id))); saveMyLikes();
    }
  }catch(e){ /* جداول التفاعل لم تُنشأ بعد: تبقى العدادات محلية حتى تشغيل SQL */ }
  document.querySelectorAll("[data-post-card]").forEach(updateCardCounts);
}
function updateCardCounts(card){
  const pid=card.dataset.postCard;
  const lc=card.querySelector("[data-like-count]"), cc=card.querySelector("[data-comment-count]");
  const likeBtn=card.querySelector("[data-like-btn]");
  if(lc && lc.textContent!==String(likeCounts[pid]||0)){ lc.textContent=likeCounts[pid]||0; lc.classList.remove("bump"); void lc.offsetWidth; lc.classList.add("bump"); }
  if(cc) cc.textContent=commentCounts[pid]||0;
  if(likeBtn){ const on=myLikes.has(String(pid));
    likeBtn.classList.toggle("liked",on); likeBtn.setAttribute("aria-pressed",String(on)); }
}
function shareMenuHtml(p){
  return `<div class="share-menu" role="menu" hidden>
    <button type="button" role="menuitem" data-share="fb">${ICON_FB}<span>مشاركة في فيسبوك</span></button>
    <button type="button" role="menuitem" data-share="wa">${ICON_WA}<span>مشاركة في واتساب</span></button>
    <button type="button" role="menuitem" data-share="ig">${ICON_IG}<span>مشاركة في إنستجرام</span></button>
    <button type="button" role="menuitem" data-share="x">${ICON_X}<span>مشاركة في منصة إكس</span></button>
    <button type="button" role="menuitem" data-share="copy">${ICON_LINK}<span>نسخ الرابط</span></button>
    ${navigator.share?`<button type="button" role="menuitem" data-share="native">${ICON_SHARE}<span>المشاركة عبر النظام…</span></button>`:""}
  </div>`;
}
function beneficiaryName(){
  const n=(typeof currentBeneficiary!=="undefined"&&currentBeneficiary&&currentBeneficiary.full_name)
    ||sessionStorage.getItem("spp_user_name")||"";
  return n.trim();
}
function commentsHtml(p){
  const bn=beneficiaryName();
  return `<section class="comments" hidden aria-label="تعليقات المنشور">
    <div class="comments-list"><p class="comments-loading">جاري تحميل التعليقات…</p></div>
    <form class="comment-form" novalidate>
      ${bn?`<p class="comment-as"><span class="comment-avatar" aria-hidden="true">${esc(bn.charAt(0))}</span><span>تعلّق باسم حسابك:</span> <strong>${esc(bn)}</strong></p>`
        :`<label class="field">اسمك<input name="cname" maxlength="40" autocomplete="name" placeholder="الاسم الكريم"></label>`}
      <label class="field">تعليقك<textarea name="cbody" maxlength="500" rows="2" placeholder="اكتب تعليقك باحترام…"></textarea></label>
      <label class="hp" aria-hidden="true">اترك هذا الحقل فارغاً<input name="website" tabindex="-1" autocomplete="off"></label>
      <div class="comment-foot">
        <small>تنبيه: لا تكتب بيانات شخصية أو أرقام هواتف في التعليقات، ولا تدفع أي مال لمن يطلب ذلك.</small>
        <button class="btn green small" type="submit">نشر التعليق</button>
      </div>
      <p class="comment-msg" role="status"></p>
    </form>
  </section>`;
}
function savedSlugs(){ try{return JSON.parse(localStorage.getItem("spp_saved")||"[]");}catch(e){return[];} }
function isSaved(p){ return savedSlugs().includes(p.slug); }
function toggleSaved(p){
  const arr=savedSlugs(); const i=arr.indexOf(p.slug);
  if(i>=0) arr.splice(i,1); else arr.unshift(p.slug);
  localStorage.setItem("spp_saved",JSON.stringify(arr));
  return i<0;
}
function dotsMenuHtml(p){
  return `<span class="dots-wrap">
    <button type="button" class="dots-btn" data-dots-btn aria-haspopup="menu" aria-expanded="false" aria-label="خيارات المنشور">⋯</button>
    <div class="share-menu dots-menu" role="menu" hidden>
      <button type="button" role="menuitem" data-dot="share">${ICON_SHARE}<span>مشاركة المنشور</span></button>
      <button type="button" role="menuitem" data-dot="copy">${ICON_LINK}<span>نسخ الرابط</span></button>
      <button type="button" role="menuitem" data-dot="save">${ICON_BOOKMARK}<span>${isSaved(p)?"إلغاء حفظ المنشور":"حفظ المنشور"}</span></button>
      <button type="button" role="menuitem" data-dot="report">${ICON_EYE}<span>إبلاغ الإدارة</span></button>
    </div></span>`;
}
function cardHtml(p, pinned=false, opts={}){
  const pid=String(p.id);
  const full=(p.body||"").trim();
  const excerpt=(p.summary||full.slice(0,220)).trim();
  const hasMore=full.length>excerpt.length+10;
  const expanded=!!opts.expanded;
  const media=p.video_url ? videoEmbedHtml(p.video_url)
    : p.image_url
    ? `<a class="card-media" href="#/p/${encodeURIComponent(p.slug)}" aria-label="فتح المنشور"><img src="${esc(p.image_url)}" alt="${esc(p.image_alt||"")}" loading="lazy"></a>`:"";
  return `<article class="card fb-card ${pinned?"pinned-card":""}" data-post-card="${esc(pid)}" data-slug="${esc(p.slug)}">
    <div class="card-head">
      <img class="card-avatar" src="${esc(logoSrc())}" alt="">
      <div class="card-head-text">
        <strong>${esc(ORG())}</strong>
        <small>${fmtDate(p.published_at)}${p.state?" · "+esc(p.state):""}${pinned?" · مثبّت":""}${p.urgent?' · <span class="urgent-text">عاجل</span>':""}</small>
      </div>
      ${dotsMenuHtml(p)}
    </div>
    <div class="card-body">
      <h3><a href="#/p/${encodeURIComponent(p.slug)}">${esc(p.title)}</a></h3>
      <p class="post-text"><span class="post-excerpt" ${expanded?"hidden":""}>${esc(excerpt)}${hasMore?' <button type="button" class="read-more" data-read-more>قراءة المزيد</button>':""}</span><span class="post-full" ${expanded?"":"hidden"}>${esc(full)}${hasMore&&!opts.detail?' <button type="button" class="read-more" data-read-less>عرض أقل</button>':""}</span></p>
      ${p.claim_place||p.claim_deadline?`<p class="post-meta-line">${p.claim_place?esc(p.claim_place):""}${p.claim_deadline?(p.claim_place?" · ":"")+(new Date(p.claim_deadline+"T23:59:59")>=new Date()?"جارٍ حتى ":"انتهى ")+fmtDate(p.claim_deadline):""}</p>`:""}
    </div>
    ${media}
    <div class="counts-row">
      <span class="count-item">${ICON_HEART}<b data-like-count>${likeCounts[pid]||0}</b> إعجاب</span>
      <button type="button" class="count-item count-btn" data-comments-btn>${ICON_COMMENT}<b data-comment-count>${commentCounts[pid]||0}</b> تعليق</button>
    </div>
    <div class="card-actions fb-actions">
      <button type="button" data-like-btn aria-pressed="${myLikes.has(pid)}">${ICON_HEART}<span>إعجاب</span></button>
      <button type="button" data-comments-btn>${ICON_COMMENT}<span>تعليقات</span></button>
      <span class="share-wrap">
        <button type="button" data-share-btn aria-haspopup="menu" aria-expanded="false">${ICON_SHARE}<span>مشاركة</span></button>
        ${shareMenuHtml(p)}
      </span>
    </div>
    ${commentsHtml(p)}
  </article>`;
}
function findPostByCard(card){
  return posts.find(x=>String(x.id)===card.dataset.postCard)
      || publishedPosts().find(x=>x.slug===card.dataset.slug);
}
async function toggleLike(card){
  const p=findPostByCard(card); if(!p) return;
  const pid=String(p.id), on=myLikes.has(pid);
  /* تحديث فوري متفائل ثم حفظ */
  if(on){ myLikes.delete(pid); likeCounts[pid]=Math.max(0,(likeCounts[pid]||1)-1); }
  else{ myLikes.add(pid); likeCounts[pid]=(likeCounts[pid]||0)+1;
    const b=card.querySelector("[data-like-btn]"); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    if(b && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      for(let i=0;i<6;i++){ const h=document.createElement("span"); h.className="like-heart"; h.innerHTML=ICON_HEART;
        h.style.setProperty("--dx",((i-2.5)*16)+"px"); h.style.setProperty("--rot",((i-2.5)*22)+"deg");
        h.style.animationDelay=(i*45)+"ms"; b.appendChild(h); setTimeout(()=>h.remove(),1100); }
      const ring=document.createElement("span"); ring.className="like-ring"; b.appendChild(ring); setTimeout(()=>ring.remove(),750);
    } }
  saveMyLikes(); updateCardCounts(card);
  try{
    if(!SUPABASE_ON){
      const likes=previewLikes(); const arr=new Set(likes[pid]||[]);
      on?arr.delete(deviceId()):arr.add(deviceId());
      likes[pid]=[...arr]; localStorage.setItem("spp_likes",JSON.stringify(likes));
    }else if(on){
      await sbFetch("/rest/v1/post_likes?post_id=eq."+encodeURIComponent(pid)+"&device_id=eq."+encodeURIComponent(deviceId()),
        {method:"DELETE",headers:{Prefer:"return=minimal"}});
    }else{
      await sbFetch("/rest/v1/post_likes",{method:"POST",
        body:JSON.stringify({post_id:pid,device_id:deviceId()}),headers:{Prefer:"return=minimal"}});
    }
  }catch(e){ /* الجدول غير موجود بعد: يبقى الإعجاب محفوظاً في الجهاز */ }
}
async function loadComments(card){
  const p=findPostByCard(card); const list=card.querySelector(".comments-list");
  if(!p||!list) return;
  list.innerHTML='<p class="comments-loading">جاري تحميل التعليقات…</p>';
  let rows=[];
  try{
    if(!SUPABASE_ON) rows=previewComments().filter(c=>String(c.post_id)===String(p.id)&&c.status!=="hidden");
    else rows=await sbFetch("/rest/v1/post_comments?select=id,name,body,created_at&post_id=eq."
      +encodeURIComponent(p.id)+"&status=eq.visible&order=created_at.asc")||[];
  }catch(e){ rows=[]; }
  commentCounts[String(p.id)]=rows.length; updateCardCounts(card);
  list.innerHTML=rows.length?rows.map(c=>`<div class="comment">
      <span class="comment-avatar" aria-hidden="true">${esc((c.name||"ز").trim().charAt(0)||"ز")}</span>
      <div class="comment-bubble"><strong>${esc(c.name)}</strong>
      <p>${esc(c.body)}</p><small>${fmtDateTime(c.created_at)}</small></div></div>`).join("")
    :'<p class="comments-empty">لا تعليقات بعد. كن أول من يعلّق باحترام.</p>';
}
async function submitComment(card,form){
  const p=findPostByCard(card); if(!p) return;
  const msg=form.querySelector(".comment-msg");
  const nameEl=form.elements.namedItem("cname");
  const name=beneficiaryName()||(nameEl?nameEl.value.trim():"");
  const body=form.elements.namedItem("cbody").value.trim();
  if(form.elements.namedItem("website").value) return; /* فخ سبام */
  if(name.length<2){ msg.textContent="اكتب اسمك أولاً."; return; }
  if(body.length<2){ msg.textContent="اكتب تعليقاً قبل النشر."; return; }
  if((body.match(/https?:\/\//g)||[]).length>1){ msg.textContent="رابط واحد يكفي في التعليق."; return; }
  const last=Number(localStorage.getItem("spp_last_comment")||0);
  if(Date.now()-last<20000){ msg.textContent="انتظر قليلاً قبل تعليق آخر."; return; }
  const btn=form.querySelector("[type=submit]"); btn.disabled=true; msg.textContent="جارٍ النشر…";
  try{
    const row={post_id:p.id,name,body,status:"visible"};
    if(!SUPABASE_ON){
      const all=previewComments();
      all.push({id:"c-"+Date.now(),...row,created_at:new Date().toISOString()});
      localStorage.setItem("spp_comments",JSON.stringify(all));
    }else{
      await sbFetch("/rest/v1/post_comments",{method:"POST",body:JSON.stringify(row),headers:{Prefer:"return=minimal"}});
    }
    localStorage.setItem("spp_last_comment",String(Date.now()));
    form.reset(); msg.textContent=""; toast("اتنشر تعليقك ✓");
    await loadComments(card);
  }catch(e){
    msg.textContent="تعذر نشر التعليق الآن. قد يحتاج الموقع تشغيل ملف SQL الأحدث.";
  }finally{ btn.disabled=false; }
}
async function doShare(card,kind){
  const p=findPostByCard(card); if(!p) return;
  const url=postUrl(p), text=p.title+"\n"+url;
  if(kind==="fb") window.open("https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(url),"_blank","noopener");
  else if(kind==="wa") window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener");
  else if(kind==="x") window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(p.title)+"&url="+encodeURIComponent(url),"_blank","noopener");
  else if(kind==="copy") copyText(url,"اتنسخ الرابط ✓");
  else if(kind==="ig"){
    /* إنستجرام لا يقبل رابط مشاركة ويب مباشر: مشاركة النظام أو نسخ الرابط */
    if(navigator.share){ try{ await navigator.share({title:p.title,text:p.title,url}); }catch(e){} }
    else{ await copyText(url,"اتنسخ الرابط — الصقه في إنستجرام ✓"); }
  }
  else if(kind==="native"&&navigator.share){
    try{ await navigator.share({title:p.title,text:p.title,url}); }catch(e){}
  }
}
function bindEngagement(){
  document.addEventListener("click",e=>{
    const card=e.target.closest("[data-post-card]");
    document.querySelectorAll(".share-menu:not([hidden])").forEach(m=>{
      if(!e.target.closest(".share-wrap")&&!e.target.closest(".dots-wrap")){ m.hidden=true;
        const b=m.closest(".share-wrap").querySelector("[data-share-btn]");
        if(b) b.setAttribute("aria-expanded","false"); }
    });
    if(!card) return;
    if(e.target.closest("[data-read-more]")){
      card.querySelector(".post-excerpt").hidden=true;
      card.querySelector(".post-full").hidden=false; return;
    }
    if(e.target.closest("[data-read-less]")){
      card.querySelector(".post-full").hidden=true;
      card.querySelector(".post-excerpt").hidden=false; return;
    }
    if(e.target.closest("[data-like-btn]")){ toggleLike(card); return; }
    if(e.target.closest("[data-comments-btn]")){
      const sec=card.querySelector(".comments");
      sec.hidden=!sec.hidden;
      if(!sec.hidden){ loadComments(card);
        const i=sec.querySelector("[name=cname]"); if(i) setTimeout(()=>i.focus({preventScroll:true}),60); }
      return;
    }
    const shareBtn=e.target.closest("[data-share-btn]");
    if(shareBtn){
      const menu=card.querySelector(".share-wrap .share-menu");
      const open=menu.hidden;
      document.querySelectorAll(".share-menu").forEach(m=>m.hidden=true);
      menu.hidden=!open; shareBtn.setAttribute("aria-expanded",String(open)); return;
    }
    const dotsBtn=e.target.closest("[data-dots-btn]");
    if(dotsBtn){
      const menu=card.querySelector(".dots-menu"); const open=menu.hidden;
      document.querySelectorAll(".share-menu").forEach(m=>m.hidden=true);
      menu.hidden=!open; dotsBtn.setAttribute("aria-expanded",String(open)); return;
    }
    const dot=e.target.closest("[data-dot]");
    if(dot){
      card.querySelector(".dots-menu").hidden=true;
      const p=findPostByCard(card); if(!p) return;
      if(dot.dataset.dot==="share"){
        const menu=card.querySelector(".share-wrap .share-menu");
        document.querySelectorAll(".share-menu").forEach(m=>m.hidden=true);
        if(menu) menu.hidden=false;
      }else if(dot.dataset.dot==="copy") copyText(postUrl(p),"اتنسخ الرابط ✓");
      else if(dot.dataset.dot==="save"){
        const nowSaved=toggleSaved(p);
        dot.querySelector("span").textContent=nowSaved?"إلغاء حفظ المنشور":"حفظ المنشور";
        toast(nowSaved?"اتحفظ المنشور في «المحفوظة» ✓":"اتشال من المحفوظة");
        if(location.hash==="#/saved") route();
      }else if(dot.dataset.dot==="report"){
        toast("بلّغ الإدارة من نموذج تواصل معنا");
        location.hash="#/contact";
      }
      return;
    }
    const item=e.target.closest("[data-share]");
    if(item){ card.querySelector(".share-wrap .share-menu").hidden=true; doShare(card,item.dataset.share); }
  });
  document.addEventListener("submit",e=>{
    if(e.target.classList&&e.target.classList.contains("comment-form")){
      e.preventDefault();
      const card=e.target.closest("[data-post-card]");
      if(card) submitComment(card,e.target);
    }
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape") document.querySelectorAll(".share-menu").forEach(m=>m.hidden=true);
  });
}

function sideStatsHtml(pubCount){
  const items=[
    ["3","فئات مستفيدة",ICON_USERS,"tone-blue"],
    [setting("stat_branches")||String(branchList().length),"فرعاً ومكتب خدمة",ICON_BUILDING,"tone-gold"],
    [setting("stat_beneficiaries")||"مفتوح","تسجيل المستفيدين",ICON_IDCARD,"tone-green"],
    [pubCount>0?String(pubCount):"موثّقة","إعلانات وأخبار",ICON_NEWSPAPER,"tone-navy"]
  ];
  return `<div class="side-stats" aria-label="إحصائيات موجزة">${items.map(i=>
    `<div class="side-stat ${i[3]}"><span class="stat-ic" aria-hidden="true">${i[2]}</span><span class="stat-txt"><b>${esc(i[0])}</b><span>${esc(i[1])}</span></span></div>`).join("")}</div>`;
}

function pageInfoHtml(pubCount){
  const fb=setting("facebook_url")||CFG.FACEBOOK_URL;
  return `<aside class="page-info" aria-label="معلومات الإدارة">
    <div class="page-cover" ${siteSettings.cover_url?`style="background-image:url('${esc(siteSettings.cover_url)}')"`:""}></div>
    <img class="page-logo" src="${esc(logoSrc())}" alt="شعار الإدارة العامة لخدمات المتقاعدين وأسر الشهداء">
    <h2>${esc(ORG())}</h2>
    <p class="page-about">رعاية ووفاء لمن خدموا الوطن: خدمات المتقاعدين وأسر الشهداء والمفقودين والجرحى والمصابين، وإعلانات المنافع والمشروعات في مكان واحد.</p>
    ${sideStatsHtml(pubCount)}
    <a class="btn green page-reg" href="#/register">تسجيل المستفيدين</a>
    <button class="side-settings-btn" type="button" data-open-settings aria-haspopup="dialog" aria-expanded="false"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.51 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.24.6.86 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>إعدادات العرض</button>
    <details class="side-faq">
      <summary>الأسئلة الشائعة</summary>
      <div class="side-faq-body">${faqItemsHtml()}</div>
    </details>
    <nav class="page-links" aria-label="روابط سريعة">
      <a href="#/services"><span class="link-ic tone-blue">${ICON_CLIPBOARD}</span><span>دليل الخدمات الإلكترونية</span></a>
      <a href="#/about"><span class="link-ic tone-gold">${ICON_LANDMARK}</span><span>عن الإدارة</span></a>
      <a href="#/projects"><span class="link-ic tone-green">${ICON_BRIEFCASE}</span><span>المشروعات والشراكات</span></a>
      <a href="#/contact"><span class="link-ic tone-navy">${ICON_MAIL}</span><span>تواصل معنا والدعم الفني</span></a>
      <a href="#/saved"><span class="link-ic tone-gold">${ICON_BOOKMARK}</span><span>المنشورات المحفوظة</span></a>
      <a href="#/login"><span class="link-ic tone-blue">${ICON_USERROUND}</span><span>دخول مستفيد / إدارة</span></a>
      ${fb?`<a class="fb-link" href="${esc(fb)}" target="_blank" rel="noopener" aria-label="صفحتنا في فيسبوك">${ICON_FB}<span>فيسبوك</span></a>`:""}
    </nav>
  </aside>`;
}
function bindCopyButtons(){ document.querySelectorAll("[data-post-card]").forEach(updateCardCounts); loadEngagement(); }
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
const FAQ_ITEMS=[
    ["كيف أسجل كمستفيد؟","من زر «التسجيل» سجّل اسمك ورقم هاتفك وفئتك وولايتك داخل الموقع، وسيظهر لك رقم مرجعي للمتابعة. لا تدفع أي رسوم مقابل التسجيل."],
    ["كيف أعرف مواعيد صرف الطرود السلعية والمنح؟","تُنشر المواعيد في «أهم الإعلانات» بالصفحة الرئيسية والمركز الإعلامي، مع مكان الصرف وتاريخ الانتهاء وحالة الإعلان (جارٍ/انتهى)."],
    ["هل توجد رسوم مقابل الخدمات؟","لا تُدفع أي رسوم عبر رسائل أو حسابات شخصية. إن طُلب منك مال بهذه الطريقة فهو احتيال، وأبلغ الإدارة فوراً."],
    ["كيف أتابع شكواي أو مقترحي؟","عند إرسال النموذج في صفحة «تواصل معنا» يظهر لك رقم مرجعي؛ احتفظ به واذكره عند المتابعة مع مكتب الخدمة."],
    ["أين أجد أقرب مجمع استهلاكي أو مكتب خدمة؟","في صفحة «تواصل معنا» يمكنك تصفية المجمعات ومكاتب الخدمة حسب الولاية. القائمة تُحدّث باعتماد الإدارة."]
  ];
function faqItemsHtml(){
  return FAQ_ITEMS.map(f=>`<details class="faq"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join("");
}
function faqHtml(){
  return `<h2 class="section-title">أسئلة شائعة</h2>`+faqItemsHtml();
}
function renderHome(){
  document.title=ORG()+" | الرئيسية";
  const pub=publishedPosts().slice().sort((a,b)=>new Date(b.published_at||0)-new Date(a.published_at||0));
  const ticker=pub.filter(x=>x.urgent).concat(pub.filter(x=>!x.urgent)).slice(0,5);
  const announcements=pub.filter(x=>x.pinned||x.type==="إعلان مهم").slice(0,3);
  const latest=pub.slice(0,3);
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
      <a class="btn green" href="#/register">تسجيل المستفيدين</a>
      <a class="btn ghost" href="#/services">دليل الخدمات</a>
    </div>
  </section>
  <h2 class="section-title">أهم الإعلانات</h2>
  ${announcements.length?`<div class="feed">${announcements.map(x=>cardHtml(x,!!x.pinned)).join("")}</div>`
    :`<div class="empty">مواعيد صرف الطرود السلعية والمنح تُعلن هنا فور اعتمادها. سجّل بياناتك ليصلك جديد الإعلانات عند المتابعة مع مكتب خدمتك. <a href="#/register">تسجيل المستفيدين</a></div>`}
  ${fraudNoticeHtml()}
  <h2 class="section-title">آخر أخبار المركز الإعلامي</h2>
  ${latest.length?`<div class="feed">${latest.map(x=>cardHtml(x)).join("")}</div>
  <div class="center"><a class="btn ghost" href="#/media">كل أخبار المركز الإعلامي</a></div>`
    :`<div class="empty">تابع المركز الإعلامي: تُنشر هنا أخبار الزيارات الميدانية والإعلانات والبيانات الرسمية فور اعتمادها. <a href="#/services">تصفح دليل الخدمات</a></div>`}
  </div>
  </div>`;
  bindCopyButtons();
  renderUrgent();
}
function focusMediaSearch(){
  const i=$("#f-q"); if(!i) return;
  i.scrollIntoView({behavior:"smooth",block:"center"});
  setTimeout(()=>i.focus({preventScroll:true}),350);
}
function renderMedia(){
  const pub = publishedPosts();
  const pinned = pub.find(p=>p.pinned);
  const list = filteredPosts().filter(p=>!pinned || filters.type!=="الكل" || filters.q || filters.state || filters.unit ? true : p.id!==pinned.id);
  const shown = list.slice(0, filters.shown);
  $("#main").innerHTML = `
  <div class="inner-wrap">
  <section class="hero compact-hero">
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
  if(sessionStorage.getItem("spp_focus_search")==="1"){
    sessionStorage.removeItem("spp_focus_search"); focusMediaSearch();
  }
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
  $("#main").innerHTML = `
  <p><a class="btn ghost small" href="#/media">← المركز الإعلامي</a></p>
  <div class="feed post-feed">${cardHtml(p,!!p.pinned,{expanded:true,detail:true})}</div>
  <div class="share-row">
    <button class="btn ghost small" id="btn-copy-text" type="button">نسخ نص المنشور</button>
    <button class="btn ghost small" id="btn-print" type="button">طباعة المنشور</button>
  </div>
  ${related.length?`<h2 class="section-title">منشورات ذات صلة</h2><div class="feed">${related.map(x=>cardHtml(x)).join("")}</div>`:""}`;
  bindCopyButtons();
  $("#btn-print").onclick=()=>window.print();
  $("#btn-copy-text").onclick=()=>copyText(`${p.title}\n${fmtDate(p.published_at)}\n\n${p.body||""}\n\n${ORG()}\n${postUrl(p)}`,"اتنسخ نص المنشور ✓");
  renderUrgent();
}
function renderSaved(){
  document.title="المنشورات المحفوظة | "+ORG();
  const slugs=savedSlugs();
  const list=slugs.map(slug=>publishedPosts().find(x=>x.slug===slug)).filter(Boolean);
  $("#main").innerHTML=`
  <section class="hero compact-hero"><div class="gold-rule"></div><h1>المنشورات المحفوظة</h1>
  <p>منشورات حفظتها على هذا الجهاز من قائمة النقاط الثلاث (⋯) في أي منشور، لتعود إليها وقت ما تشاء. الحفظ محلي في متصفحك وبلا حساب.</p></section>
  ${list.length?`<div class="feed">${list.map(x=>cardHtml(x)).join("")}</div>`
    :`<div class="empty">لا منشورات محفوظة بعد. افتح قائمة النقاط الثلاث (⋯) في أي منشور واختر «حفظ المنشور».<br><a href="#/media">تصفح المركز الإعلامي</a></div>`}`;
  bindCopyButtons();
  renderUrgent();
}

function renderServices(){
  document.title="دليل الخدمات الإلكترونية | "+ORG();
  const cat=(title,items)=>`<section class="panel service-cat"><h2>${title}</h2><ul class="service-list">${items.map(i=>`<li>${i}</li>`).join("")}</ul></section>`;
  $("#main").innerHTML=`
  <section class="hero"><div class="gold-rule"></div><h1>دليل الخدمات الإلكترونية</h1>
  <p>خدمات الإدارة مقسمة حسب الفئة المستهدفة لتسهيل الوصول. تفاصيل الشروط والمستندات تُعتمد من الإدارة وتُحدّث هنا.</p>
  <div class="hero-actions"><a class="btn green" href="#/register">تسجيل المستفيدين</a></div></section>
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
      <p>سجّل اسمك ورقم هاتفك وفئتك وولايتك داخل الموقع، وسيظهر لك رقم مرجعي للمتابعة مع مكتب الخدمة.</p>
      <a class="btn green" href="#/register">تسجيل المستفيدين الآن</a>
      <p style="color:var(--muted);font-size:.9rem">خيار ثانوي: <a href="${esc(REG_URL())}" target="_blank" rel="noopener">بوابة التسجيل الخارجية المعتمدة</a> (تفتح في تبويب جديد). لا تسجل عبر روابط أو أرقام غير معلنة هنا، ولا تدفع أي رسوم.</p>
    </section>
  </div>
  ${fraudNoticeHtml()}`;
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
      <p class="director-word">${esc(setting("director_word"))}</p>
    </section>
    <section class="panel"><h2>الهيكل التنظيمي</h2>
      <ul>${setting("org_structure").split("\n").filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    </section>
    <section class="panel"><h2>الفروع والمكاتب الولائية</h2>
      <p>مكاتب خدمة المستفيدين والمجمعات الاستهلاكية في الولايات، وتُحدّث القائمة من لوحة تحكم الإدارة.</p>
      <ul class="branch-mini">${branchList().slice(0,8).map(b=>`<li>${esc(b.name)} — ${esc(b.state)}</li>`).join("")}</ul>
      <a class="btn ghost small" href="#/contact">كل المجمعات والمكاتب حسب الولاية</a>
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
      <ul class="service-list"><li>مشاريع إنتاجية صغيرة للأسر المستفيدة</li><li>مجمعات استهلاكية بأسعار مخفضة</li><li>صيوانات مناسبات اجتماعية</li><li>دعم موسمي في المناسبات والأعياد</li></ul>
    </section>
    <section class="panel"><h2>مذكرات التفاهم والشراكات</h2>
      <p>شراكات مع بنوك ومؤسسات تمويل أصغر وجهات داعمة لتقديم التمويل والخدمات للمستفيدين.</p>
      <ul class="service-list"><li>تمويل أصغر عبر مؤسسات وبنوك شريكة</li><li>شراكات مع جهات حكومية ومنظمات مجتمع مدني</li><li>دعم طبي وعلاجي بالتنسيق مع المستشفيات</li></ul>
      <p style="color:var(--muted)">تُعلن أسماء الشركاء وشروط الاستفادة في المركز الإعلامي فور اعتماد كل شراكة.</p>
    </section>
  </div>
  <h2 class="section-title">أخبار المشروعات والشراكات</h2>
  ${proj.length?`<div class="feed">${proj.map(x=>cardHtml(x)).join("")}</div>`
    :`<div class="empty">تُعلن أخبار المشروعات والشراكات هنا فور اعتمادها. للاستفادة ابدأ بـ<a href="#/register">تسجيل المستفيدين</a>.</div>`}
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
  const F=n=>form.elements.namedItem(n); /* form.name خاصية النموذج نفسه، لا حقل الاسم */
  F("message").oninput=()=>$("#inq-count").textContent=F("message").value.length;
  let turnstileToken="";
  if(CFG.TURNSTILE_SITE_KEY){
    const s=document.createElement("script");
    s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async=true;
    s.onload=()=>{ if(window.turnstile) window.turnstile.render("#turnstile-box",{sitekey:CFG.TURNSTILE_SITE_KEY,callback:t=>turnstileToken=t}); };
    document.head.appendChild(s);
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    const name=F("name").value.trim(), phone=F("phone").value.trim(), topic=F("topic").value, message=F("message").value.trim();
    if(F("website").value){ return; } // فخ سبام: صمت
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

function renderContact(){
  renderInquiry();
  const main=$("#main");
  const phone=setting("contact_phone"), wa=setting("whatsapp"), email=setting("contact_email");
  const row=(label,val,href)=>`<tr><td>${label}</td><td>${val?`<a class="call-link" href="${href}">${ICON_PHONE}<bdi>${esc(val)}</bdi></a>`:"— يُدخل من لوحة تحكم الإدارة"}</td></tr>`;
  const extra=document.createElement("div");
  extra.innerHTML=`
  <div class="grid-2" style="margin-bottom:16px">
    <section class="panel"><h2>هواتف التواصل والدعم الفني</h2>
      <table class="simple"><tr><th>القناة</th><th>التواصل</th></tr>
      ${row("الهاتف الموحد والدعم الفني",phone,"tel:"+phone)}
      ${row("واتساب الرسمي",wa,"https://wa.me/"+wa.replace(/[^0-9]/g,""))}
      <tr><td>البريد الإلكتروني</td><td>${email?`<a href="mailto:${esc(email)}"><bdi>${esc(email)}</bdi></a>`:"— يُدخل من لوحة تحكم الإدارة"}</td></tr>
      <tr><td>ساعات العمل</td><td>${esc(setting("working_hours"))}</td></tr></table>
      <p style="color:var(--muted)">لا تعتمد على أرقام متداولة في الرسائل؛ الأرقام الرسمية هي المعلنة هنا فقط.</p>
    </section>
    <section class="panel"><h2>المجمعات الاستهلاكية ومكاتب الخدمة</h2>
      <label class="field">تصفية حسب الولاية
        <select id="branch-state"><option value="">كل الولايات</option>${STATES.map(s=>`<option>${esc(s)}</option>`).join("")}</select>
      </label>
      <div id="branch-list" style="margin-top:10px"></div>
    </section>
  </div>`;
  const formPanel=main.querySelector(".panel");
  main.insertBefore(extra,formPanel);
  const draw=()=>{
    const st=$("#branch-state").value;
    const list=branchList().filter(b=>!st||b.state===st);
    $("#branch-list").innerHTML=list.length?`<div class="table-scroll"><table class="simple"><tr><th>الموقع</th><th>الولاية</th><th>العنوان</th><th>الهاتف</th></tr>${
      list.map(b=>`<tr><td>${esc(b.name)}</td><td>${esc(b.state)}</td><td>${esc(b.address)}</td><td>${b.phone?`<a class="call-link" href="tel:${esc(b.phone)}">${ICON_PHONE}<bdi>${esc(b.phone)}</bdi></a>`:"—"}</td></tr>`).join("")}</table></div>`
      :`<div class="empty">لا مواقع مدرجة لهذه الولاية بعد.</div>`;
  };
  $("#branch-state").onchange=draw; draw();
}

/* ---------- تسجيل المستفيدين داخل الموقع ---------- */
function renderRegister(){
  document.title="تسجيل المستفيدين | "+ORG();
  $("#main").innerHTML=`
  <section class="hero compact-hero"><div class="gold-rule"></div><h1>تسجيل المستفيدين</h1>
  <p>أنشئ حساب مستفيد ببياناتك وبريدك وكلمة سر. التسجيل مجاني، وحسابك يكون <strong>بانتظار موافقة الإدارة</strong> حتى تقبله من لوحة التحكم، ثم تدخل من «دخول مستفيد».</p></section>
  <section class="panel register-panel">
    ${fraudNoticeHtml()}
    <form id="reg-form" novalidate>
      <div class="form-grid">
        <label class="field">الاسم الكامل *<input name="full_name" required maxlength="100" autocomplete="name" placeholder="الاسم رباعياً"></label>
        <label class="field">رقم الهاتف *<input name="phone" required maxlength="20" inputmode="tel" autocomplete="tel" placeholder="09xxxxxxxx"></label>
        <label class="field">الفئة المستفيدة *
          <select name="category" required>
            <option value="">اختر الفئة</option>
            <option>متقاعد</option><option>أسرة شهيد أو مفقود</option><option>جريح أو مصاب</option>
          </select></label>
        <label class="field">الولاية *
          <select name="state" required><option value="">اختر الولاية</option>${STATES.map(s=>`<option>${esc(s)}</option>`).join("")}</select></label>
        <label class="field">المحلية / المدينة<input name="locality" maxlength="80" placeholder="مثال: ود مدني"></label>
        <label class="field">البريد الإلكتروني *<input name="email" type="email" dir="ltr" required maxlength="120" autocomplete="email" placeholder="name@example.com"></label>
        <label class="field">كلمة السر *<span class="pass-wrap"><input name="password" type="password" dir="ltr" required minlength="6" autocomplete="new-password"><button type="button" class="pass-toggle" data-pass-toggle aria-label="إظهار كلمة السر">${ICON_EYE}</button></span></label>
        <label class="field">تأكيد كلمة السر *<span class="pass-wrap"><input name="password2" type="password" dir="ltr" required minlength="6" autocomplete="new-password"><button type="button" class="pass-toggle" data-pass-toggle aria-label="إظهار كلمة السر">${ICON_EYE}</button></span></label>
        <label class="field full">ملاحظات (اختياري)<textarea name="notes" maxlength="600" placeholder="أي معلومة تساعد مكتب الخدمة، دون بيانات مالية أو طبية حساسة"></textarea></label>
        <label class="field full consent"><input type="checkbox" name="consent" required>
          <span>أوافق على حفظ بياناتي لدى الإدارة لغرض تقديم الخدمات والتواصل معي بشأنها. *</span></label>
        <label class="hp" aria-hidden="true">اترك هذا الحقل فارغاً<input name="website" tabindex="-1" autocomplete="off"></label>
      </div>
      <button class="btn green" type="submit" id="reg-submit" style="width:100%">إنشاء حساب مستفيد</button>
      <p style="text-align:center">لديك حساب مقبول؟ <a href="#/login">دخول مستفيد</a></p>
      <p id="reg-msg" role="status" style="margin-top:12px"></p>
      <p style="color:var(--muted);font-size:.9rem">خيار ثانوي: <a href="${esc(REG_URL())}" target="_blank" rel="noopener">بوابة التسجيل الخارجية المعتمدة</a>. لا تدفع أي رسوم مقابل التسجيل، ولا ترسل بياناتك لأرقام شخصية.</p>
    </form>
  </section>`;
  const form=$("#reg-form"), msg=$("#reg-msg"); bindPassToggles(form);
  form.onsubmit=async e=>{
    e.preventDefault();
    if(form.website.value) return;
    const data={
      full_name:form.full_name.value.trim(),
      phone:form.phone.value.trim(),
      category:form.category.value,
      state:form.state.value,
      locality:form.locality.value.trim()||null,
      email:form.email.value.trim().toLowerCase(),
      notes:form.notes.value.trim()||null,
      status:"pending",
      reference:"BEN-"+new Date().getFullYear()+"-"+String(Math.floor(100000+Math.random()*900000))
    };
    if(data.full_name.length<5){msg.textContent="اكتب الاسم الكامل من فضلك.";return;}
    if(!/^[0-9+\s-]{7,20}$/.test(data.phone)){msg.textContent="اكتب رقم هاتف صحيحاً.";return;}
    if(!data.category){msg.textContent="اختر الفئة المستفيدة.";return;}
    if(!data.state){msg.textContent="اختر الولاية.";return;}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)){msg.textContent="اكتب بريداً إلكترونياً صحيحاً؛ هو اسم دخولك.";return;}
    if(form.password.value.length<6){msg.textContent="كلمة السر 6 أحرف على الأقل.";return;}
    if(form.password.value!==form.password2.value){msg.textContent="كلمتا السر غير متطابقتين.";return;}
    if(!form.consent.checked){msg.textContent="وافق على حفظ البيانات لغرض تقديم الخدمة أولاً.";return;}
    const last=Number(localStorage.getItem("spp_last_register")||0);
    if(Date.now()-last<60000){msg.textContent="انتظر دقيقة قبل إرسال تسجيل آخر.";return;}
    $("#reg-submit").disabled=true; msg.textContent="جارٍ إرسال التسجيل…";
    try{
      if(SUPABASE_ON){
        const su=await sbFetch("/auth/v1/signup",{method:"POST",
          body:JSON.stringify({email:data.email,password:form.password.value,
            data:{full_name:data.full_name}})});
        const uid=(su&&su.user&&su.user.id)||(su&&su.id)||null;
        const token=(su&&su.access_token)||null;
        if(token){ userToken=token; sessionStorage.setItem("spp_user_token",token); }
        await sbFetch("/rest/v1/beneficiaries",{method:"POST",
          token:token||undefined,
          body:JSON.stringify({...data,user_id:uid}),
          headers:{Prefer:"return=minimal"}});
      }else{
        const accounts=JSON.parse(localStorage.getItem("spp_accounts")||"[]");
        if(accounts.some(a=>a.email===data.email)){ msg.textContent="هذا البريد مسجل من قبل؛ سجّل دخولك."; $("#reg-submit").disabled=false; return; }
        accounts.push({email:data.email,password:form.password.value});
        localStorage.setItem("spp_accounts",JSON.stringify(accounts));
        const all=JSON.parse(localStorage.getItem("spp_beneficiaries")||"[]");
        all.unshift({id:"ben-"+Date.now(),user_id:null,...data,created_at:new Date().toISOString()});
        localStorage.setItem("spp_beneficiaries",JSON.stringify(all));
      }
      sessionStorage.setItem("spp_user_name",data.full_name);
      sessionStorage.setItem("spp_user_email",data.email);
      localStorage.setItem("spp_last_register",String(Date.now()));
      form.reset();
      msg.innerHTML=`<span class="success-box">تم إنشاء حسابك، وهو الآن <strong>بانتظار موافقة الإدارة</strong>. رقمك المرجعي: <bdi><strong>${data.reference}</strong></bdi><br>بعد القبول سجّل دخولك من «دخول مستفيد» ببريدك وكلمة سرك. لا تدفع أي رسوم مقابل القبول.</span>`;
      toast("تم التسجيل ✓");
    }catch(err){
      msg.textContent="تعذر إنشاء الحساب الآن. قد يكون البريد مسجلاً من قبل؛ جرّب تسجيل الدخول، أو تواصل عبر صفحة «تواصل معنا».";
    }finally{ $("#reg-submit").disabled=false; }
  };
  renderUrgent();
}

/* ---------- دخول نوعان: إدارة / مستفيد (قبول يدوي) ---------- */
let userToken=sessionStorage.getItem("spp_user_token")||"";
let currentBeneficiary=null;
const BEN_STATUS={pending:"بانتظار الموافقة",new:"بانتظار الموافقة",reviewing:"قيد المراجعة",
  approved:"مقبول",rejected:"مرفوض",archived:"مؤرشف"};
function jwtClaims(token){
  try{ return JSON.parse(atob(token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))); }
  catch(e){ return {}; }
}
async function fetchMyBeneficiary(){
  if(!SUPABASE_ON){
    const email=sessionStorage.getItem("spp_user_email")||"";
    const all=JSON.parse(localStorage.getItem("spp_beneficiaries")||"[]");
    const b=all.find(x=>x.email===email)||null;
    if(b&&b.full_name) sessionStorage.setItem("spp_user_name",b.full_name);
    return b;
  }
  if(!userToken) return null;
  const claims=jwtClaims(userToken);
  let rows=[];
  if(claims.sub) rows=await sbFetch("/rest/v1/beneficiaries?select=*&user_id=eq."
    +encodeURIComponent(claims.sub),{token:userToken})||[];
  if(!rows.length&&claims.email) rows=await sbFetch("/rest/v1/beneficiaries?select=*&email=eq."
    +encodeURIComponent(claims.email),{token:userToken})||[];
  const b=rows[0]||null;
  if(b&&b.full_name) sessionStorage.setItem("spp_user_name",b.full_name);
  return b;
}
function renderLogin(){
  document.title="تسجيل الدخول | "+ORG();
  $("#main").innerHTML=`
  <section class="panel" style="max-width:520px;margin-inline:auto">
    <h2>تسجيل الدخول</h2>
    <div class="chips login-tabs" role="tablist" aria-label="نوع الدخول">
      <button type="button" class="chip active" data-login-tab="beneficiary">دخول مستفيد</button>
      <button type="button" class="chip" data-login-tab="admin">دخول إدارة</button>
    </div>
    <div id="login-beneficiary">
      <p style="color:var(--muted)">للمستفيدين المقبولين من الإدارة. إن لم يكن لديك حساب،
      <a href="#/register">أنشئ حساب مستفيد</a> وانتظر موافقة الإدارة.</p>
      <form id="ben-login-form"><div class="form-grid" style="grid-template-columns:1fr">
        <label class="field">البريد الإلكتروني<input name="email" type="email" dir="ltr" required autocomplete="username" placeholder="name@example.com"></label>
        <label class="field">كلمة السر<span class="pass-wrap"><input name="password" type="password" dir="ltr" required autocomplete="current-password"><button type="button" class="pass-toggle" data-pass-toggle aria-label="إظهار كلمة السر">${ICON_EYE}</button></span></label>
      </div>
      <p><button class="btn green" type="submit" style="width:100%">دخول المستفيد</button></p>
      <p id="ben-login-msg" role="status"></p></form>
    </div>
    <div id="login-admin" hidden>
      <div class="notice"><strong>دخول الإدارة مخصص لإدارة المنصة فقط</strong> بحسابها المعتمد،
      ولا يوجد إنشاء حساب إدارة من هنا.</div>
      <p><a class="btn" href="#/admin" style="width:100%;text-align:center">الانتقال إلى دخول الإدارة</a></p>
    </div>
  </section>`;
  document.querySelectorAll("[data-login-tab]").forEach(b=>b.onclick=()=>{
    document.querySelectorAll("[data-login-tab]").forEach(x=>x.classList.toggle("active",x===b));
    $("#login-beneficiary").hidden=b.dataset.loginTab!=="beneficiary";
    $("#login-admin").hidden=b.dataset.loginTab!=="admin";
  });
  bindPassToggles();
  $("#ben-login-form").onsubmit=async e=>{
    e.preventDefault(); const f=e.target,msg=$("#ben-login-msg");
    msg.textContent="جارٍ التحقق…";
    const email=f.email.value.trim().toLowerCase(),password=f.password.value;
    try{
      if(!SUPABASE_ON){
        const accounts=JSON.parse(localStorage.getItem("spp_accounts")||"[]");
        const acc=accounts.find(a=>a.email===email&&a.password===password);
        if(!acc){ msg.textContent="البريد أو كلمة السر غير صحيحة."; return; }
        sessionStorage.setItem("spp_user_email",email);
      }else{
        const r=await sbFetch("/auth/v1/token?grant_type=password",
          {method:"POST",body:JSON.stringify({email,password})});
        userToken=r.access_token; sessionStorage.setItem("spp_user_token",userToken);
      }
      currentBeneficiary=await fetchMyBeneficiary();
      if(!currentBeneficiary){
        msg.textContent="لا يوجد سجل مستفيد مرتبط بهذا الحساب. أنشئ حساب مستفيد أولاً أو تواصل مع الإدارة.";
        return;
      }
      if(currentBeneficiary.status==="pending"||currentBeneficiary.status==="new"||currentBeneficiary.status==="reviewing"){
        msg.innerHTML=`<span class="success-box">حسابك <strong>بانتظار موافقة الإدارة</strong>.
          ستصلك الخدمات بعد قبول طلبك، ويمكنك متابعة الحالة بتسجيل الدخول لاحقاً.
          رقمك المرجعي: <bdi>${esc(currentBeneficiary.reference||"")}</bdi></span>`;
        return;
      }
      if(currentBeneficiary.status==="rejected"){
        msg.textContent="نأسف، لم يُقبل طلبك. تواصل مع مكتب الخدمة في ولايتك لمعرفة السبب واستكمال المستندات.";
        return;
      }
      toast("مرحباً بك ✓"); location.hash="#/account";
    }catch(err){ msg.textContent="تعذر تسجيل الدخول. تحقق من البريد وكلمة السر."; }
  };
  renderUrgent();
}
async function renderAccount(){
  document.title="صفحة المستفيد | "+ORG();
  $("#main").innerHTML=loadingHtml("جاري تحميل المعلومات…");
  try{ currentBeneficiary=await fetchMyBeneficiary(); }catch(e){ currentBeneficiary=null; }
  const b=currentBeneficiary;
  if(!b||b.status!=="approved"){
    $("#main").innerHTML=`<section class="panel" style="max-width:560px;margin-inline:auto">
      <h2>صفحة المستفيد</h2>
      ${b?`<div class="notice">حسابك حالته: <strong>${esc(BEN_STATUS[b.status]||b.status)}</strong>.
        ${b.status==="rejected"?"تواصل مع مكتب الخدمة في ولايتك.":"ستظهر صفحتك وخدماتك بعد موافقة الإدارة على طلبك."}</div>`
        :`<div class="notice">سجّل دخولك كمستفيد مقبول لعرض صفحتك.</div>`}
      <p><a class="btn green" href="#/login">دخول مستفيد</a>
      <a class="btn ghost" href="#/register">إنشاء حساب مستفيد</a></p></section>`;
    renderUrgent(); return;
  }
  $("#main").innerHTML=`
  <section class="hero compact-hero"><div class="gold-rule"></div>
    <h1>مرحباً، ${esc(b.full_name)}</h1>
    <p>حالة طلبك: <strong>مقبول</strong> · ${esc(b.category)} · ${esc(b.state)}${b.locality?" / "+esc(b.locality):""}</p>
  </section>
  <div class="grid-2">
    <section class="panel"><h2>بياناتي</h2>
      <table class="simple">
        <tr><td>الاسم</td><td>${esc(b.full_name)}</td></tr>
        <tr><td>الهاتف</td><td><bdi>${esc(b.phone)}</bdi></td></tr>
        <tr><td>البريد</td><td><bdi>${esc(b.email||"")}</bdi></td></tr>
        <tr><td>الفئة</td><td>${esc(b.category)}</td></tr>
        <tr><td>الولاية / المحلية</td><td>${esc(b.state)}${b.locality?" / "+esc(b.locality):""}</td></tr>
        <tr><td>الرقم المرجعي</td><td><bdi>${esc(b.reference||"")}</bdi></td></tr>
        <tr><td>حالة الطلب</td><td>مقبول</td></tr>
      </table>
      <p><button class="btn ghost small" id="ben-logout" type="button">تسجيل خروج</button></p>
    </section>
    <section class="panel"><h2>خدمات سريعة</h2>
      <div class="quick-grid">
        <a class="quick-card" href="#/services"><strong>دليل الخدمات</strong><span>خدمات فئتك المستفيدة</span></a>
        <a class="quick-card" href="#/media"><strong>الإعلانات والأخبار</strong><span>مواعيد الطرود والمنح</span></a>
        <a class="quick-card" href="#/saved"><strong>المنشورات المحفوظة</strong><span>ما حفظته على جهازك</span></a>
        <a class="quick-card" href="#/contact"><strong>الشكاوى والمقترحات</strong><span>تواصل مع الإدارة</span></a>
      </div>
    </section>
  </div>
  ${fraudNoticeHtml()}`;
  $("#ben-logout").onclick=()=>{
    userToken=""; currentBeneficiary=null;
    sessionStorage.removeItem("spp_user_token"); sessionStorage.removeItem("spp_user_email"); sessionStorage.removeItem("spp_user_name");
    toast("اتسجل خروجك"); location.hash="#/login";
  };
  renderUrgent();
}
function bindPassToggles(root=document){
  root.querySelectorAll("[data-pass-toggle]").forEach(btn=>{
    if(btn._bound) return; btn._bound=true;
    btn.onclick=()=>{
      const input=btn.closest(".pass-wrap").querySelector("input");
      const show=input.type==="password";
      input.type=show?"text":"password";
      btn.setAttribute("aria-label",show?"إخفاء كلمة السر":"إظهار كلمة السر");
      input.focus();
    };
  });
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
      <label class="field">البريد الإلكتروني<input name="email" type="email" dir="ltr" required autocomplete="username" placeholder="بريد حساب الإدارة"></label>
      <label class="field">كلمة المرور<span class="pass-wrap"><input name="password" type="password" dir="ltr" required autocomplete="current-password"><button type="button" class="pass-toggle" id="pass-toggle" aria-label="إظهار كلمة المرور">${ICON_EYE}</button></span></label></div>
      <p><button class="btn" type="submit" style="width:100%">تسجيل الدخول</button></p>
      <p style="text-align:center"><button type="button" class="link-btn" id="forgot-pass">نسيت كلمة المرور؟</button></p>
      <p id="login-msg" role="status"></p></form></section>`;
    $("#pass-toggle").onclick=e=>{const i=$("#login-form").password;const show=i.type==="password";
      i.type=show?"text":"password";
      e.currentTarget.setAttribute("aria-label",show?"إخفاء كلمة المرور":"إظهار كلمة المرور");i.focus();};
    $("#forgot-pass").onclick=async()=>{const em=$("#login-form").email.value.trim();
      if(!em){$("#login-msg").textContent="اكتب بريد الأدمن أولاً ثم اضغط نسيت كلمة المرور.";return;}
      try{await sbFetch("/auth/v1/recover",{method:"POST",body:JSON.stringify({email:em})});
        $("#login-msg").textContent="لو البريد مسجل، حتصلك رسالة استعادة كلمة المرور.";}
      catch(e){$("#login-msg").textContent="تعذر إرسال رسالة الاستعادة الآن.";}};
    $("#login-form").onsubmit=async e=>{
      e.preventDefault(); const f=e.target; $("#login-msg").textContent="جارٍ التحقق…";
      try{
        const r=await sbFetch("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:f.email.value.trim(),password:f.password.value})});
        adminToken=r.access_token;
        if(!(await verifyAdmin())){
          adminToken=""; adminVerified=false; sessionStorage.removeItem("spp_admin_token");
          $("#login-msg").textContent="هذا الحساب غير مضاف في جدول admins، فلا يمكنه دخول لوحة التحكم.";
          return;
        }
        adminVerified=true; sessionStorage.setItem("spp_admin_token",adminToken);
        await loadPosts(); toast("مرحباً بك ✓"); renderAdmin();
      }catch(err){ $("#login-msg").textContent="تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور، وتأكد أن الحساب مضاف في جدول admins."; }
    };
    return;
  }
  const tabBtn=(id,icon,label)=>`<button class="admin-tab ${adminTab===id?"active":""}" data-tab="${id}" type="button">${icon}<span>${label}</span></button>`;
  $("#main").innerHTML=`
  <div class="admin-shell">
    <div class="admin-head">
      <img class="admin-head-logo" src="${esc(logoSrc())}" alt="">
      <div class="admin-head-text">
        <h1>لوحة تحكم الإدارة</h1>
        <p>${esc(ORG())}</p>
      </div>
      <span class="admin-status ${SUPABASE_ON?"on":"demo"}"><i></i>${SUPABASE_ON?"متصل بقاعدة البيانات":"وضع معاينة محلي"}</span>
      ${SUPABASE_ON?'<button class="btn ghost small" id="btn-logout" type="button">تسجيل خروج</button>':""}
    </div>
    ${SUPABASE_ON?"":'<div class="notice">معاينة فقط: التعديلات تحفظ في متصفحك (localStorage) ولا تصل الجمهور. هيّئ Supabase في config.js وشغّل supabase-setup-complete.sql للتشغيل الحقيقي.</div>'}
    <div class="admin-layout">
      <nav class="admin-tabs" aria-label="أقسام لوحة التحكم">
        ${tabBtn("posts",ICON_DOC,`المنشورات <b>${posts.length}</b>`)}
        ${tabBtn("new",ICON_PLUS,editingId?"تعديل منشور":"منشور جديد")}
        ${tabBtn("inquiries",ICON_MAIL,"الشكاوى والمقترحات")}
        ${tabBtn("comments",ICON_COMMENT,"تعليقات المنشورات")}
        ${tabBtn("beneficiaries",ICON_USERS,"المستفيدون المسجلون")}
        ${tabBtn("settings",ICON_GEAR,"إعدادات الموقع")}
      </nav>
      <div id="admin-body" class="admin-content"></div>
    </div>
  </div>`;
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{adminTab=b.dataset.tab;if(adminTab!=="new")editingId=null;renderAdmin();});
  const lo=$("#btn-logout"); if(lo) lo.onclick=()=>{adminToken="";adminVerified=false;sessionStorage.removeItem("spp_admin_token");postsLoaded=false;loadPosts().then(renderAdmin);};
  if(adminTab==="posts") renderAdminPosts();
  else if(adminTab==="new") renderAdminForm();
  else if(adminTab==="settings") renderAdminSettings();
  else if(adminTab==="beneficiaries") renderAdminBeneficiaries();
  else if(adminTab==="comments") renderAdminComments();
  else renderAdminInquiries();
  renderUrgent();
}
function renderAdminPosts(){
  const sorted=[...posts].sort((a,b)=>(b.pinned-a.pinned)||new Date(b.published_at||b.updated_at||0)-new Date(a.published_at||a.updated_at||0));
  $("#admin-body").innerHTML=`
    <div class="admin-section-head">
      <div><h2>المنشورات</h2><p>${posts.length} منشوراً · ${posts.filter(p=>p.status==="published").length} منشوراً للجمهور · ${posts.filter(p=>p.status!=="published").length} مسودة</p></div>
      <button class="btn green" id="admin-new-post" type="button">${ICON_PLUS} منشور جديد</button>
    </div>
    ${sorted.length?`<div class="admin-posts">${sorted.map(p=>`
    <article class="admin-post-card">
      <div class="admin-post-head">
        <img class="card-avatar" src="${esc(logoSrc())}" alt="">
        <div class="card-head-text"><strong>${esc(ORG())}</strong>
          <small>${fmtDate(p.published_at)}${p.state?" · "+esc(p.state):""}</small></div>
        <span class="status-pill ${p.status==="published"?"published":"draft"}">${p.status==="published"?"منشور":"مسودة"}</span>
      </div>
      <div class="admin-post-body">
        <h3>${esc(p.title)}</h3>
        <p>${esc((p.summary||p.body||"").slice(0,180))}</p>
        <div class="admin-post-tags">
          <span>${esc(p.type)}</span>${p.unit?`<span>${esc(p.unit)}</span>`:""}
          ${p.pinned?`<span class="tag-pin">${ICON_PIN} مثبّت</span>`:""}
          ${p.urgent?'<span class="tag-urgent">عاجل</span>':""}
          ${p.video_url?`<span>${ICON_VIDEO} فيديو</span>`:""}
        </div>
      </div>
      ${p.image_url?`<img class="admin-post-img" src="${esc(p.image_url)}" alt="${esc(p.image_alt||"")}" loading="lazy">`:""}
      <div class="admin-post-actions">
        <a class="btn ghost small" href="#/p/${encodeURIComponent(p.slug)}">${ICON_EYE} عرض</a>
        <button class="btn ghost small" data-edit="${esc(p.id)}" type="button">${ICON_EDIT} تعديل</button>
        <button class="btn ghost small" data-pin="${esc(p.id)}" type="button">${ICON_PIN} ${p.pinned?"إلغاء التثبيت":"تثبيت"}</button>
        <button class="btn danger small" data-del="${esc(p.id)}" type="button">${ICON_TRASH} حذف</button>
      </div>
    </article>`).join("")}</div>`
    :`<div class="empty">لا منشورات بعد. اضغط «منشور جديد» لكتابة أول منشور.</div>`}`;
  $("#admin-new-post").onclick=()=>{editingId=null;adminTab="new";renderAdmin();};
  document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{editingId=b.dataset.edit;adminTab="new";renderAdmin();});
  document.querySelectorAll("[data-pin]").forEach(b=>b.onclick=async()=>{
    const p=posts.find(x=>String(x.id)===b.dataset.pin); if(!p) return;
    try{
      if(SUPABASE_ON) await sbFetch("/rest/v1/posts?id=eq."+encodeURIComponent(p.id),
        {method:"PATCH",token:adminToken,body:JSON.stringify({pinned:!p.pinned}),headers:{Prefer:"return=minimal"}});
      p.pinned=!p.pinned; if(!SUPABASE_ON) savePreview();
      toast(p.pinned?"اتثبّت المنشور ✓":"اتلغى التثبيت"); renderAdminPosts();
    }catch(e){ toast("تعذر التثبيت"); }
  });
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
  clearPendingImages();
  const p = editingId?posts.find(x=>String(x.id)===String(editingId))||{}:{};
  const v=(k,d="")=>esc(p[k]??d);
  const toggle=(name,icon,label,on)=>`<button type="button" class="composer-toggle ${on?"on":""}" data-toggle="${name}" aria-pressed="${!!on}">${icon}<span>${label}</span></button>
    <input type="checkbox" name="${name}" ${on?"checked":""} hidden>`;
  $("#admin-body").innerHTML=`
  <div class="admin-section-head">
    <div><h2>${editingId?"تعديل المنشور":"إنشاء منشور"}</h2>
    <p>اكتب كما في فيسبوك، وشاهد المعاينة الحية قبل النشر.</p></div>
    <button class="btn ghost" type="button" id="post-cancel">رجوع للمنشورات</button>
  </div>
  <div class="composer-layout">
  <form id="post-form" class="composer panel">
    <div class="composer-head">
      <img class="card-avatar" src="${esc(logoSrc())}" alt="">
      <div class="card-head-text"><strong>${esc(ORG())}</strong>
        <small id="composer-status-label">${p.status==="published"?"منشور للجمهور":"مسودة"}</small></div>
      <select name="status" class="status-select" aria-label="حالة المنشور">
        <option value="published" ${p.status==="published"?"selected":""}>نشر للجمهور</option>
        <option value="draft" ${p.status!=="published"?"selected":""}>حفظ كمسودة</option>
      </select>
    </div>
    <input class="composer-title" name="title" required maxlength="180" value="${v("title")}"
      placeholder="عنوان المنشور…" aria-label="عنوان المنشور">
    <textarea class="composer-body" name="body" required placeholder="بمَ تفكر؟ اكتب نص المنشور هنا…" aria-label="نص المنشور">${v("body")}</textarea>
    <div class="composer-actions" role="group" aria-label="إضافة إلى المنشور">
      <span class="composer-actions-label">أضف إلى منشورك</span>
      <button type="button" class="composer-action act-photo" id="composer-photo">${ICON_IMAGE}<span>صورة</span></button>
      <button type="button" class="composer-action act-video" id="composer-video" aria-expanded="${p.video_url?"true":"false"}">${ICON_VIDEO}<span>فيديو</span></button>
      ${toggle("pinned",ICON_PIN,"تثبيت",p.pinned)}
      ${toggle("urgent",ICON_MAIL,"عاجل",p.urgent)}
    </div>
    <div class="composer-video" id="composer-video-box" ${p.video_url?"":"hidden"}>
      <label class="field">رابط الفيديو (يوتيوب أو MP4)
        <input name="video_url" dir="ltr" maxlength="500" value="${v("video_url")}" placeholder="https://www.youtube.com/watch?v=…"></label>
      <small>الصق رابط الفيديو وسيظهر داخل المنشور كما في فيسبوك.</small>
    </div>
    ${imageFieldHtml("image","صورة المنشور",p.image_url||"")}
    <div class="composer-options">
      <label class="field">نوع المنشور<select name="type">${options(TYPES,p.type)}</select></label>
      <label class="field">الفئة المستهدفة<select name="unit">${options(UNITS,p.unit)}</select></label>
      <label class="field">الولاية<select name="state">${options(STATES,p.state)}</select></label>
    </div>
    <details class="composer-more">
      <summary>خيارات إضافية</summary>
      <div class="form-grid">
        <label class="field full">الملخص (يظهر في البطاقة قبل «قراءة المزيد»)
          <textarea name="summary" maxlength="400" style="min-height:64px">${v("summary")}</textarea></label>
        <label class="field">المحلية / المدينة<input name="locality" maxlength="60" value="${v("locality")}"></label>
        <label class="field">تاريخ الحدث<input name="event_date" type="date" value="${v("event_date")}"></label>
        <label class="field">مكان / موعد الإعلان (إن وجد)<input name="claim_place" maxlength="120" value="${v("claim_place")}"></label>
        <label class="field">تاريخ انتهاء الإعلان<input name="claim_deadline" type="date" value="${v("claim_deadline")}"></label>
        <label class="field full">وسوم (افصل بفاصلة)<input name="tags" value="${esc((p.tags||[]).join("، "))}" placeholder="طرود سلعية، زيارة ميدانية"></label>
        <label class="field">النص البديل للصورة<input name="image_alt" maxlength="160" value="${v("image_alt")}" placeholder="وصف قصير للصورة"></label>
        <label class="field">رابط صورة جاهز (بديل عن الرفع)<input name="image_url" dir="ltr" value="${v("image_url")}" placeholder="https://…"></label>
      </div>
    </details>
    <div class="notice">قبل النشر: احترام خصوصية المستفيدين والأسر، عدم نشر أرقام هواتف أو بيانات مالية أو طبية حساسة، والتأكد من مواعيد الإعلانات وأماكنها.</div>
    <div class="composer-foot">
      <button class="btn ghost" type="submit" id="post-draft">حفظ مسودة</button>
      <button class="btn green publish-btn" type="submit" id="post-save">${editingId?"حفظ ونشر التعديل":"نشر الآن"}</button>
    </div>
    <p id="post-msg" role="status"></p>
  </form>
  <aside class="composer-preview-wrap" aria-label="معاينة حية للمنشور">
    <h3>معاينة حية</h3>
    <div id="composer-preview"></div>
  </aside>
  </div>`;
  const form=$("#post-form");
  bindImageInputs(form);
  const autoGrow=()=>{ const t=form.body; t.style.height="auto"; t.style.height=Math.max(120,t.scrollHeight)+"px"; };
  const preview=()=>{
    const title=form.title.value.trim()||"عنوان المنشور سيظهر هنا";
    const body=form.body.value.trim()||"نص المنشور سيظهر هنا كما سيراه الجمهور…";
    const imgSrc=(pendingImages.image&&pendingImages.image.url)||
      ((pendingImages.image&&pendingImages.image.removed)?"":form.image_url.value.trim());
    const vid=form.video_url.value.trim();
    $("#composer-preview").innerHTML=`<article class="card fb-card preview-card">
      <div class="card-head"><img class="card-avatar" src="${esc(logoSrc())}" alt="">
        <div class="card-head-text"><strong>${esc(ORG())}</strong>
        <small>الآن${form.state.value?" · "+esc(form.state.value):""}${form.pinned.checked?" · مثبّت":""}${form.urgent.checked?' · <span class="urgent-text">عاجل</span>':""}</small></div></div>
      <div class="card-body"><h3>${esc(title)}</h3>
        <p class="post-text">${esc(body)}</p></div>
      ${vid?videoEmbedHtml(vid):(imgSrc?`<div class="card-media"><img src="${esc(imgSrc)}" alt=""></div>`:"")}
      <div class="counts-row"><span class="count-item">${ICON_HEART}<b>0</b> إعجاب</span>
        <span class="count-item">${ICON_COMMENT}<b>0</b> تعليق</span></div>
      <div class="card-actions fb-actions">
        <button type="button" tabindex="-1">${ICON_HEART}<span>إعجاب</span></button>
        <button type="button" tabindex="-1">${ICON_COMMENT}<span>تعليقات</span></button>
        <button type="button" tabindex="-1">${ICON_SHARE}<span>مشاركة</span></button>
      </div></article>`;
    $("#composer-status-label").textContent=form.status.value==="published"?"منشور للجمهور":"مسودة";
  };
  form.addEventListener("input",()=>{ autoGrow(); preview(); });
  form.addEventListener("change",preview);
  form.addEventListener("upload-changed",preview);
  autoGrow(); preview();
  $("#composer-photo").onclick=()=>{
    const input=form.querySelector('[data-img-input="image"]');
    input.scrollIntoView({behavior:"smooth",block:"center"});
    setTimeout(()=>input.click(),250);
  };
  $("#composer-video").onclick=e=>{
    const box=$("#composer-video-box"); box.hidden=!box.hidden;
    e.currentTarget.setAttribute("aria-expanded",String(!box.hidden));
    if(!box.hidden) form.video_url.focus();
  };
  form.querySelectorAll("[data-toggle]").forEach(btn=>btn.onclick=()=>{
    const cb=form[btn.dataset.toggle]; cb.checked=!cb.checked;
    btn.classList.toggle("on",cb.checked);
    btn.setAttribute("aria-pressed",String(cb.checked));
    if(btn.dataset.toggle==="urgent"&&cb.checked){
      form.type.value="إعلان مهم";
    }
    preview();
  });
  $("#post-cancel").onclick=()=>{editingId=null;adminTab="posts";renderAdmin();};
  let submitStatus=null;
  $("#post-draft").onclick=()=>{ submitStatus="draft"; };
  $("#post-save").onclick=()=>{ submitStatus="published"; };
  form.onsubmit=async e=>{
    e.preventDefault(); const f=e.target, msg=$("#post-msg");
    const status=submitStatus||f.status.value; submitStatus=null;
    f.status.value=status;
    $("#post-save").disabled=true; $("#post-draft").disabled=true;
    msg.textContent=status==="published"?"جارٍ النشر…":"جارٍ حفظ المسودة…";
    try{
      let imageUrl=f.image_url.value.trim();
      if(pendingImages.image&&pendingImages.image.removed) imageUrl="";
      else if(pendingImages.image&&pendingImages.image.blob) imageUrl=await handleImage(pendingImages.image.blob);
      else if(f.image.files[0]) imageUrl=await handleImage(f.image.files[0]);
      const now=new Date().toISOString();
      const data={
        title:f.title.value.trim(), summary:f.summary.value.trim(), body:f.body.value.trim(),
        type:f.type.value, state:f.state.value, locality:f.locality.value.trim(), unit:f.unit.value,
        event_date:f.event_date.value||null, status,
        claim_place:f.claim_place.value.trim(), claim_deadline:f.claim_deadline.value||null,
        tags:f.tags.value.split(/[،,]/).map(s=>s.trim()).filter(Boolean),
        image_url:imageUrl, image_alt:f.image_alt.value.trim(),
        pinned:f.pinned.checked, urgent:f.urgent.checked,
        reference:p.reference||null,
        slug:p.slug||slugify(f.title.value), updated_at:now,
        published_at:p.published_at||(status==="published"?now:null)
      };
      const videoUrl=f.video_url.value.trim();
      if(videoUrl||p.video_url) data.video_url=videoUrl;
      if(SUPABASE_ON){
        if(editingId) await sbFetch("/rest/v1/posts?id=eq."+encodeURIComponent(editingId),{method:"PATCH",token:adminToken,body:JSON.stringify(data),headers:{Prefer:"return=minimal"}});
        else await sbFetch("/rest/v1/posts",{method:"POST",token:adminToken,body:JSON.stringify(data),headers:{Prefer:"return=minimal"}});
        await loadPosts();
      }else{
        if(editingId){ const i=posts.findIndex(x=>String(x.id)===String(editingId)); posts[i]={...posts[i],...data}; }
        else posts.unshift({id:"local-"+Date.now(),...data});
        savePreview();
      }
      editingId=null; adminTab="posts";
      toast(status==="published"?"اتنشر المنشور ✓":"اتحفظت المسودة ✓"); renderAdmin();
    }catch(err){
      msg.textContent="تعذر الحفظ: "+err.message+
        (/video_url/.test(err.message)?" — شغّل supabase-setup-complete.sql الأحدث مرة واحدة لإضافة عمود الفيديو.":"");
      $("#post-save").disabled=false; $("#post-draft").disabled=false;
    }
  };
}
function renderAdminSettings(){
  clearPendingImages();
  const v=k=>esc(setting(k));
  $("#admin-body").innerHTML=`
  <div class="admin-section-head">
    <div><h2>إعدادات الموقع</h2>
    <p>كل ما هنا يظهر في الواجهة العامة فور الحفظ.</p></div>
  </div>
  <form id="settings-form" class="settings-form">
    <section class="panel admin-card">
      <h3>${ICON_IMAGE} الهوية البصرية</h3>
      <div class="settings-preview">
        <div class="page-cover" ${siteSettings.cover_url?`style="background-image:url('${esc(siteSettings.cover_url)}')"`:""}></div>
        <img class="page-logo" src="${esc(logoSrc())}" alt="الشعار الحالي">
      </div>
      <div class="form-grid">
        ${imageFieldHtml("cover","صورة الغلاف",siteSettings.cover_url||"")}
        ${imageFieldHtml("logo","الشعار",siteSettings.logo_url||"")}
      </div>
    </section>
    <section class="panel admin-card">
      <h3>${ICON_PHONE} أرقام التواصل</h3>
      <div class="form-grid">
        <label class="field">الهاتف الموحد والدعم الفني<input name="contact_phone" dir="ltr" maxlength="25" value="${v("contact_phone")}" placeholder="0123456789"></label>
        <label class="field">واتساب الرسمي<input name="whatsapp" dir="ltr" maxlength="25" value="${v("whatsapp")}" placeholder="249123456789"></label>
        <label class="field">البريد الإلكتروني<input name="contact_email" type="email" dir="ltr" maxlength="120" value="${v("contact_email")}"></label>
        <label class="field">ساعات العمل<input name="working_hours" maxlength="120" value="${v("working_hours")}"></label>
        <label class="field full">رابط صفحة فيسبوك الرسمية<input name="facebook_url" dir="ltr" maxlength="300" value="${v("facebook_url")}" placeholder="https://www.facebook.com/…"></label>
      </div>
    </section>
    <section class="panel admin-card">
      <h3>${ICON_DOC} الإحصائيات المعتمدة</h3>
      <div class="form-grid">
        <label class="field">عدد المستفيدين المعتمد<input name="stat_beneficiaries" maxlength="40" value="${v("stat_beneficiaries")}" placeholder="مثال: +12,000"></label>
        <label class="field">عدد الفروع المعتمد<input name="stat_branches" maxlength="40" value="${v("stat_branches")}" placeholder="اتركه فارغاً ليُحسب من قائمة الفروع"></label>
      </div>
    </section>
    <section class="panel admin-card">
      <h3>${ICON_EDIT} المحتوى التعريفي</h3>
      <div class="form-grid">
        <label class="field full">كلمة مدير الإدارة<textarea name="director_word" maxlength="3000">${v("director_word")}</textarea></label>
        <label class="field full">الهيكل التنظيمي (سطر لكل إدارة/قسم)<textarea name="org_structure" maxlength="3000">${v("org_structure")}</textarea></label>
        <label class="field full">الفروع والمجمعات (سطر لكل موقع: الاسم|الولاية|العنوان|الهاتف)<textarea name="branches_text" maxlength="8000" style="min-height:170px">${v("branches_text")}</textarea></label>
      </div>
    </section>
    <div class="settings-savebar">
      <p id="settings-msg" role="status"></p>
      <button class="btn gold publish-btn" type="submit" id="settings-save">حفظ الإعدادات</button>
    </div>
  </form>`;
  bindImageInputs($("#settings-form"));
  $("#settings-form").onsubmit=async e=>{
    e.preventDefault(); const f=e.target, msg=$("#settings-msg");
    $("#settings-save").disabled=true; msg.textContent="جارٍ الحفظ…";
    try{
      if(pendingImages.cover&&pendingImages.cover.removed) siteSettings.cover_url="";
      else if(pendingImages.cover&&pendingImages.cover.blob) siteSettings.cover_url=await handleImage(pendingImages.cover.blob,"site");
      else if(f.cover.files[0]) siteSettings.cover_url=await handleImage(f.cover.files[0],"site");
      if(pendingImages.logo&&pendingImages.logo.removed) siteSettings.logo_url="";
      else if(pendingImages.logo&&pendingImages.logo.blob) siteSettings.logo_url=await handleImage(pendingImages.logo.blob,"site");
      else if(f.logo.files[0]) siteSettings.logo_url=await handleImage(f.logo.files[0],"site");
      ["contact_phone","whatsapp","contact_email","working_hours","facebook_url",
       "stat_beneficiaries","stat_branches","director_word","org_structure","branches_text"]
       .forEach(k=>siteSettings[k]=f[k].value.trim());
      if(SUPABASE_ON){
        const rows=Object.keys(DEFAULT_SETTINGS).map(k=>({key:k,value:siteSettings[k]||""}));
        await sbFetch("/rest/v1/site_settings?on_conflict=key",{method:"POST",token:adminToken,body:JSON.stringify(rows),
          headers:{Prefer:"resolution=merge-duplicates,return=minimal"}});
      }else localStorage.setItem("spp_settings",JSON.stringify(siteSettings));
      const bl=$("#brand-logo"); if(bl) bl.src=logoSrc();
      toast("اتحفظت إعدادات الموقع ✓"); renderAdmin();
    }catch(err){
      msg.textContent="تعذر الحفظ. تأكد من تشغيل supabase-setup-complete.sql الأحدث مرة واحدة. ("+err.message+")";
      $("#settings-save").disabled=false;
    }
  };
}
/* ---------- معالجة الصور تلقائياً + محرر قص/تدوير ---------- */
const pendingImages={}; /* name -> {blob,url,before,after} */
function fmtBytes(n){ if(!n&&n!==0) return "—";
  if(n<1024) return n+" بايت"; if(n<1024*1024) return (n/1024).toFixed(0)+" ك.ب";
  return (n/1024/1024).toFixed(2)+" م.ب"; }
function loadImageEl(src){ return new Promise((res,rej)=>{ const i=new Image();
  i.onload=()=>res(i); i.onerror=rej; i.src=src; }); }
async function processImageBlob(blob,{maxDim=1600,targetBytes=450*1024}={}){
  const url=URL.createObjectURL(blob);
  try{
    const img=await loadImageEl(url);
    const scale=Math.min(1,maxDim/Math.max(img.naturalWidth,img.naturalHeight));
    const c=document.createElement("canvas");
    c.width=Math.max(1,Math.round(img.naturalWidth*scale));
    c.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=c.getContext("2d"); ctx.imageSmoothingQuality="high";
    ctx.drawImage(img,0,0,c.width,c.height);
    const toBlob=(type,q)=>new Promise(r=>c.toBlob(r,type,q));
    let out=null;
    for(const q of [0.86,0.78,0.7,0.62,0.55]){
      out=await toBlob("image/webp",q);
      if(!out||out.type!=="image/webp"){ out=await toBlob("image/jpeg",q); }
      if(out&&out.size<=targetBytes) break;
    }
    return out||blob;
  }finally{ URL.revokeObjectURL(url); }
}
async function handleImage(fileOrBlob, folder="posts"){
  const blob=fileOrBlob instanceof Blob&&fileOrBlob.type.startsWith("image/")
    ? await processImageBlob(fileOrBlob) : fileOrBlob;
  if(!SUPABASE_ON){
    return await new Promise((res,rej)=>{ const r=new FileReader();
      r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(blob); });
  }
  const ext=blob.type==="image/webp"?"webp":"jpg";
  const path=folder+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+ext;
  const res=await fetch(CFG.SUPABASE_URL.replace(/\/$/,"")+"/storage/v1/object/press-media/"+path,{
    method:"POST",headers:{apikey:CFG.SUPABASE_ANON_KEY,Authorization:"Bearer "+adminToken,
    "Content-Type":blob.type||"image/jpeg","x-upsert":"false"},body:blob});
  if(!res.ok) throw new Error("رفع الصورة فشل ("+res.status+")");
  return CFG.SUPABASE_URL.replace(/\/$/,"")+"/storage/v1/object/public/press-media/"+path;
}
function clearPendingImages(){
  Object.values(pendingImages).forEach(x=>{ if(x&&x.url) URL.revokeObjectURL(x.url); });
  Object.keys(pendingImages).forEach(k=>delete pendingImages[k]);
}
function imageFieldHtml(name,label,currentUrl){
  const has=!!currentUrl;
  return `<div class="field upload-field" data-upload-field="${name}">
    <span class="field-label">${label}</span>
    <div class="upload-box ${has?"has-file":""}" data-upload-box="${name}" tabindex="0" role="button"
      aria-label="${label}: اضغط لاختيار صورة">
      <input name="${name}" type="file" accept="image/*" data-img-input="${name}" class="upload-input" tabindex="-1" aria-hidden="true">
      <div class="upload-empty" ${has?"hidden":""}>
        <span class="upload-icon">${ICON_IMAGE}</span>
        <strong>اضغط لاختيار صورة</strong>
        <small>أو اسحبها وأفلتها هنا · تُضغط تلقائياً مع حفظ الجودة</small>
      </div>
      <div class="upload-filled" ${has?"":"hidden"}>
        <img class="upload-thumb img-preview" src="${esc(currentUrl||"")}" alt="معاينة الصورة">
        <div class="upload-info">
          <strong class="upload-name" data-upload-name>${has?"الصورة الحالية":""}</strong>
          <small class="img-meta" data-img-meta></small>
          <div class="upload-actions">
            <button type="button" class="btn ghost small" data-upload-change>${ICON_IMAGE} تغيير</button>
            <button type="button" class="btn ghost small" data-img-edit="${name}">${ICON_EDIT} قص وتدوير</button>
            <button type="button" class="btn danger small" data-upload-remove="${name}">${ICON_TRASH} إزالة</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}
function setUploadPreview(name,root,src,metaText,fileName){
  const field=root.querySelector(`[data-upload-field="${name}"]`);
  if(!field) return;
  const box=field.querySelector(".upload-box");
  const empty=field.querySelector(".upload-empty"), filled=field.querySelector(".upload-filled");
  const img=field.querySelector(".upload-thumb"), meta=field.querySelector("[data-img-meta]");
  const nameEl=field.querySelector("[data-upload-name]");
  if(src){
    img.src=src; empty.hidden=true; filled.hidden=false; box.classList.add("has-file");
    if(fileName) nameEl.textContent=fileName;
    if(metaText!==undefined) meta.textContent=metaText;
  }else{
    img.removeAttribute("src"); empty.hidden=false; filled.hidden=true; box.classList.remove("has-file");
    nameEl.textContent=""; meta.textContent="";
  }
  root.dispatchEvent(new CustomEvent("upload-changed",{detail:{name}}));
}
function bindImageInputs(root=document){
  root.querySelectorAll("[data-img-input]").forEach(input=>{
    if(input._bound) return; input._bound=true;
    const name=input.dataset.imgInput;
    const field=root.querySelector(`[data-upload-field="${name}"]`);
    const box=field?field.querySelector(".upload-box"):null;
    const handleFile=async file=>{
      if(!file) return;
      if(!file.type.startsWith("image/")){ toast("اختر ملف صورة"); return; }
      setUploadPreview(name,root,URL.createObjectURL(file),"جارٍ معالجة الصورة تلقائياً…",file.name);
      try{
        const blob=await processImageBlob(file);
        if(pendingImages[name]&&pendingImages[name].url) URL.revokeObjectURL(pendingImages[name].url);
        pendingImages[name]={blob,url:URL.createObjectURL(blob),before:file.size,after:blob.size,fileName:file.name};
        setUploadPreview(name,root,pendingImages[name].url,
          `الحجم قبل: ${fmtBytes(file.size)} ← بعد المعالجة: ${fmtBytes(blob.size)} · الجودة محفوظة`,file.name);
      }catch(e){
        setUploadPreview(name,root,"","","");
        toast("تعذرت معالجة الصورة؛ جرّب صورة أخرى");
      }
    };
    input.addEventListener("change",()=>handleFile(input.files[0]));
    if(box){
      box.addEventListener("click",e=>{
        if(e.target.closest("[data-img-edit],[data-upload-remove]")) return;
        input.click();
      });
      box.addEventListener("keydown",e=>{
        if(e.key==="Enter"||e.key===" "){ e.preventDefault(); input.click(); }
      });
      ["dragenter","dragover"].forEach(ev=>box.addEventListener(ev,e=>{
        e.preventDefault(); box.classList.add("drag-over");
      }));
      ["dragleave","drop"].forEach(ev=>box.addEventListener(ev,e=>{
        e.preventDefault(); box.classList.remove("drag-over");
      }));
      box.addEventListener("drop",e=>{
        const file=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
        if(file){
          try{ const dt=new DataTransfer(); dt.items.add(file); input.files=dt.files; }catch(err){}
          handleFile(file);
        }
      });
      const removeBtn=box.querySelector("[data-upload-remove]");
      if(removeBtn) removeBtn.addEventListener("click",e=>{
        e.stopPropagation();
        if(pendingImages[name]&&pendingImages[name].url) URL.revokeObjectURL(pendingImages[name].url);
        pendingImages[name]={removed:true};
        input.value="";
        const urlField=root.querySelector('[name="image_url"]');
        if(name==="image"&&urlField) urlField.value="";
        setUploadPreview(name,root,"","","");
        toast("اتشالت الصورة");
      });
    }
  });
  root.querySelectorAll("[data-img-edit]").forEach(btn=>{
    if(btn._bound) return; btn._bound=true;
    btn.addEventListener("click",e=>{ e.stopPropagation(); openImageEditor(btn.dataset.imgEdit,root); });
  });
}
function openImageEditor(name,root=document){
  const tools=root.querySelector(`[data-upload-field="${name}"]`);
  const current=pendingImages[name];
  const src=(current&&current.url)?current.url:(tools&&tools.querySelector(".upload-thumb")?tools.querySelector(".upload-thumb").src:"");
  if(!src){ toast("اختر صورة أولاً"); return; }
  document.querySelectorAll(".img-editor-overlay").forEach(x=>x.remove());
  const overlay=document.createElement("div");
  overlay.className="img-editor-overlay";
  overlay.innerHTML=`<div class="img-editor" role="dialog" aria-modal="true" aria-label="تعديل الصورة">
    <div class="img-editor-head"><h3>تعديل الصورة</h3>
      <button type="button" class="settings-close" data-ed-close aria-label="إغلاق">✕</button></div>
    <div class="img-stage" data-ed-stage><img data-ed-img alt="الصورة قيد التعديل"></div>
    <p class="img-editor-hint">اسحب الصورة داخل الإطار لضبط موضعها، وكبّرها بالمنزلق.</p>
    <div class="img-editor-controls">
      <div class="chips" role="group" aria-label="نسبة القص">
        <button type="button" class="chip active" data-ratio="0">حرة</button>
        <button type="button" class="chip" data-ratio="1">مربعة 1:1</button>
        <button type="button" class="chip" data-ratio="1.7778">16:9</button>
        <button type="button" class="chip" data-ratio="1.3333">4:3</button>
      </div>
      <label class="field">التكبير<input type="range" data-ed-zoom min="50" max="300" value="100"></label>
      <div class="img-editor-btns">
        <button type="button" class="btn ghost small" data-ed-rot="-90">تدوير يسار</button>
        <button type="button" class="btn ghost small" data-ed-rot="90">تدوير يمين</button>
        <button type="button" class="btn ghost small" data-ed-reset>إعادة ضبط</button>
      </div>
      <div class="img-editor-btns">
        <button type="button" class="btn green" data-ed-apply>اعتماد التعديل</button>
        <button type="button" class="btn ghost" data-ed-close>إلغاء</button>
      </div>
      <p class="comment-msg" data-ed-msg role="status"></p>
    </div></div>`;
  document.body.appendChild(overlay);
  const stage=overlay.querySelector("[data-ed-stage]");
  const img=overlay.querySelector("[data-ed-img]");
  const state={ratio:0,zoom:1,rot:0,x:0,y:0};
  img.crossOrigin="anonymous"; img.src=src;
  const applyTransform=()=>{
    stage.style.aspectRatio=state.ratio?String(state.ratio):"4/3";
    img.style.transform=`translate(calc(-50% + ${state.x}px),calc(-50% + ${state.y}px)) rotate(${state.rot}deg) scale(${state.zoom})`;
  };
  img.onload=applyTransform; applyTransform();
  overlay.querySelectorAll("[data-ratio]").forEach(b=>b.onclick=()=>{
    overlay.querySelectorAll("[data-ratio]").forEach(x=>x.classList.toggle("active",x===b));
    state.ratio=Number(b.dataset.ratio); applyTransform();
  });
  overlay.querySelector("[data-ed-zoom]").oninput=e=>{ state.zoom=Number(e.target.value)/100; applyTransform(); };
  overlay.querySelectorAll("[data-ed-rot]").forEach(b=>b.onclick=()=>{
    state.rot=(state.rot+Number(b.dataset.edRot))%360; applyTransform(); });
  overlay.querySelector("[data-ed-reset]").onclick=()=>{
    state.zoom=1;state.rot=0;state.x=0;state.y=0;
    overlay.querySelector("[data-ed-zoom]").value=100; applyTransform(); };
  let drag=null;
  stage.addEventListener("pointerdown",e=>{ drag={x:e.clientX-state.x,y:e.clientY-state.y};
    stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove",e=>{ if(!drag) return;
    state.x=e.clientX-drag.x; state.y=e.clientY-drag.y; applyTransform(); });
  stage.addEventListener("pointerup",()=>drag=null);
  overlay.querySelectorAll("[data-ed-close]").forEach(b=>b.onclick=()=>overlay.remove());
  overlay.addEventListener("click",e=>{ if(e.target===overlay) overlay.remove(); });
  overlay.querySelector("[data-ed-apply]").onclick=async()=>{
    const msg=overlay.querySelector("[data-ed-msg]");
    try{
      const stageW=stage.clientWidth, stageH=stage.clientHeight;
      const outW=1200, outH=state.ratio?Math.round(outW/state.ratio):Math.round(outW*stageH/stageW);
      const c=document.createElement("canvas"); c.width=outW; c.height=outH;
      const ctx=c.getContext("2d");
      ctx.fillStyle="#fff"; ctx.fillRect(0,0,outW,outH);
      const k=outW/stageW;
      /* حجم الصورة المعروضة داخل المسرح (object-fit: contain تقريباً) */
      const fit=Math.min(stageW/img.naturalWidth,stageH/img.naturalHeight);
      const dispW=img.naturalWidth*fit, dispH=img.naturalHeight*fit;
      ctx.translate(outW/2+state.x*k,outH/2+state.y*k);
      ctx.rotate(state.rot*Math.PI/180);
      ctx.scale(state.zoom*k,state.zoom*k);
      ctx.drawImage(img,-dispW/2,-dispH/2,dispW,dispH);
      const raw=await new Promise(r=>c.toBlob(r,"image/png"));
      const blob=await processImageBlob(raw);
      if(pendingImages[name]&&pendingImages[name].url) URL.revokeObjectURL(pendingImages[name].url);
      pendingImages[name]={blob,url:URL.createObjectURL(blob),
        before:current?current.before:blob.size,after:blob.size};
      setUploadPreview(name,root,pendingImages[name].url,
        `بعد القص والمعالجة: ${fmtBytes(blob.size)} · الجودة محفوظة`,
        (current&&current.fileName)||"الصورة المعدّلة");
      overlay.remove(); toast("اتعدلت الصورة ✓");
    }catch(e){ msg.textContent="تعذر تعديل الصورة (قد تكون من مصدر خارجي يمنع التحرير). ارفعها من جهازك لتعديلها."; }
  };
}

async function renderAdminInquiries(){
  $("#admin-body").innerHTML=loadingHtml("جاري تحميل الشكاوى والمقترحات…");
  try{ await loadInquiries(); }catch(e){ $("#admin-body").innerHTML=`<div class="empty">تعذر تحميل الشكاوى والمقترحات.</div>`; return; }
  const statusAr={new:"جديد",read:"مقروء",replied:"تم الرد",archived:"مؤرشف"};
  $("#admin-body").innerHTML=`<div class="admin-section-head"><div><h2>الشكاوى والمقترحات</h2><p>${inquiries.length} رسالة واردة من الجمهور</p></div></div>`+
    (inquiries.length?`<div class="admin-list">${inquiries.map(q=>`
    <div class="admin-row"><div class="grow"><strong>${esc(q.name)}</strong> · ${esc(q.topic||"")}
    <small>${fmtDateTime(q.created_at)}${q.phone?" · <bdi>"+esc(q.phone)+"</bdi>":""}${q.reference?" · <bdi>"+esc(q.reference)+"</bdi>":""} · ${statusAr[q.status]||esc(q.status)}</small>
    <div class="inquiry-body">${esc(q.message)}</div></div>
    <select data-inq="${esc(q.id)}" aria-label="حالة الرسالة">${Object.entries(statusAr).map(([k,v])=>`<option value="${k}" ${q.status===k?"selected":""}>${v}</option>`).join("")}</select>
    </div>`).join("")}</div>`
    :`<div class="empty">لا رسائل بعد. جرّب إرسال رسالة من صفحة «تواصل معنا».</div>`);
  document.querySelectorAll("[data-inq]").forEach(sel=>sel.onchange=async()=>{
    const q=inquiries.find(x=>String(x.id)===sel.dataset.inq); if(!q) return;
    try{
      if(SUPABASE_ON) await sbFetch("/rest/v1/inquiries?id=eq."+encodeURIComponent(q.id),{method:"PATCH",token:adminToken,body:JSON.stringify({status:sel.value}),headers:{Prefer:"return=minimal"}});
      q.status=sel.value; if(!SUPABASE_ON) savePreview();
      toast("اتحدثت الحالة ✓");
    }catch(e){ toast("تعذر التحديث"); }
  });
}



let adminComments=[];
async function renderAdminComments(){
  $("#admin-body").innerHTML=loadingHtml("جاري تحميل التعليقات…");
  try{
    if(!SUPABASE_ON) adminComments=previewComments();
    else adminComments=await sbFetch("/rest/v1/post_comments?select=*&order=created_at.desc",{token:adminToken})||[];
  }catch(e){ $("#admin-body").innerHTML=`<div class="empty">تعذر تحميل التعليقات. تأكد من تشغيل supabase-setup-complete.sql الأحدث مرة واحدة.</div>`; return; }
  const titleOf=id=>{ const p=posts.find(x=>String(x.id)===String(id)); return p?p.title:"منشور محذوف"; };
  $("#admin-body").innerHTML=`<div class="admin-section-head"><div><h2>تعليقات المنشورات</h2><p>${adminComments.length} تعليقاً · الإخفاء والحذف من هنا</p></div></div>`+
    (adminComments.length?`<div class="admin-list">${adminComments.map(c=>`
    <div class="admin-row"><div class="grow"><strong>${esc(c.name)}</strong>
    <small>${fmtDateTime(c.created_at)} · على: ${esc(titleOf(c.post_id))} · ${c.status==="hidden"?"مخفي":"ظاهر"}</small>
    <div class="inquiry-body">${esc(c.body)}</div></div>
    <button class="btn ghost small" data-comment-toggle="${esc(c.id)}" type="button">${c.status==="hidden"?"إظهار":"إخفاء"}</button>
    <button class="btn danger small" data-comment-del="${esc(c.id)}" type="button">حذف</button></div>`).join("")}</div>`
    :`<div class="empty">لا تعليقات بعد.</div>`);
  const savePreviewComments=()=>localStorage.setItem("spp_comments",JSON.stringify(adminComments));
  document.querySelectorAll("[data-comment-toggle]").forEach(b=>b.onclick=async()=>{
    const c=adminComments.find(x=>String(x.id)===b.dataset.commentToggle); if(!c) return;
    const next=c.status==="hidden"?"visible":"hidden";
    try{
      if(SUPABASE_ON) await sbFetch("/rest/v1/post_comments?id=eq."+encodeURIComponent(c.id),
        {method:"PATCH",token:adminToken,body:JSON.stringify({status:next}),headers:{Prefer:"return=minimal"}});
      c.status=next; if(!SUPABASE_ON) savePreviewComments();
      toast(next==="hidden"?"اتخفى التعليق":"ظهر التعليق"); renderAdminComments();
    }catch(e){ toast("تعذر التحديث"); }
  });
  document.querySelectorAll("[data-comment-del]").forEach(b=>b.onclick=async()=>{
    if(!confirm("حذف هذا التعليق نهائياً؟")) return;
    try{
      if(SUPABASE_ON) await sbFetch("/rest/v1/post_comments?id=eq."+encodeURIComponent(b.dataset.commentDel),
        {method:"DELETE",token:adminToken,headers:{Prefer:"return=minimal"}});
      adminComments=adminComments.filter(x=>String(x.id)!==b.dataset.commentDel);
      if(!SUPABASE_ON) savePreviewComments();
      toast("اتحذف التعليق"); renderAdminComments();
    }catch(e){ toast("تعذر الحذف"); }
  });
}

async function loadBeneficiaries(){
  if(!SUPABASE_ON){ beneficiaries=JSON.parse(localStorage.getItem("spp_beneficiaries")||"[]"); return; }
  beneficiaries=await sbFetch("/rest/v1/beneficiaries?select=*&order=created_at.desc",{token:adminToken});
}
async function renderAdminBeneficiaries(){
  $("#admin-body").innerHTML=loadingHtml("جاري تحميل المستفيدين المسجلين…");
  try{ await loadBeneficiaries(); }
  catch(e){ $("#admin-body").innerHTML=`<div class="empty">تعذر تحميل المستفيدين. تأكد من تشغيل supabase-setup-complete.sql الأحدث مرة واحدة.</div>`; return; }
  const statusAr={pending:"بانتظار الموافقة",new:"بانتظار الموافقة",reviewing:"قيد المراجعة",approved:"مقبول",rejected:"مرفوض",archived:"مؤرشف"};
  $("#admin-body").innerHTML=`
    <div class="admin-section-head"><div><h2>المستفيدون المسجلون</h2>
    <p>القبول يدوي: راجع الطلب ثم اضغط قبول أو رفض.</p></div></div>
    <div class="admin-tools">
      <input id="ben-q" type="search" placeholder="ابحث بالاسم أو الهاتف أو الرقم المرجعي أو الولاية…" aria-label="بحث المستفيدين">
      <select id="ben-status-filter" aria-label="تصفية بالحالة"><option value="">كل الحالات</option>${Object.entries(statusAr).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select>
      <button class="btn gold small" id="ben-csv" type="button">تصدير CSV</button>
      <span class="badge type" id="ben-count"></span>
    </div>
    <div id="ben-list" class="admin-list"></div>`;
  const draw=()=>{
    const q=normalizeAr($("#ben-q").value), st=$("#ben-status-filter").value;
    const list=beneficiaries.filter(b=>(!st||b.status===st)&&
      (!q||normalizeAr([b.full_name,b.phone,b.reference,b.state,b.locality,b.category,b.email].join(" ")).includes(q)));
    $("#ben-count").textContent=list.length+" مستفيداً";
    $("#ben-list").innerHTML=list.length?list.map(b=>`
      <div class="admin-row"><div class="grow"><strong>${esc(b.full_name)}</strong> · ${esc(b.category)}
      <small>${fmtDateTime(b.created_at)} · <bdi>${esc(b.phone)}</bdi>${b.email?" · <bdi>"+esc(b.email)+"</bdi>":""} · ${esc(b.state)}${b.locality?" / "+esc(b.locality):""} · <bdi>${esc(b.reference||"")}</bdi></small>
      ${b.notes?`<div class="inquiry-body">${esc(b.notes)}</div>`:""}</div>
      <button class="btn green small" data-ben-accept="${esc(b.id)}" type="button">قبول</button>
      <button class="btn danger small" data-ben-reject="${esc(b.id)}" type="button">رفض</button>
      <select data-ben="${esc(b.id)}" aria-label="حالة المستفيد">${Object.entries(statusAr).map(([k,v])=>`<option value="${k}" ${b.status===k?"selected":""}>${v}</option>`).join("")}</select>
      </div>`).join(""):`<div class="empty">لا مستفيدين مطابقين.</div>`;
    document.querySelectorAll("[data-ben]").forEach(sel=>sel.onchange=async()=>{
      const b=beneficiaries.find(x=>String(x.id)===sel.dataset.ben); if(!b) return;
      try{
        if(SUPABASE_ON) await sbFetch("/rest/v1/beneficiaries?id=eq."+encodeURIComponent(b.id),{method:"PATCH",token:adminToken,body:JSON.stringify({status:sel.value}),headers:{Prefer:"return=minimal"}});
        else{ b.status=sel.value; localStorage.setItem("spp_beneficiaries",JSON.stringify(beneficiaries)); }
        b.status=sel.value; toast("اتحدثت الحالة ✓");
      }catch(e){ toast("تعذر التحديث"); }
    });
    const setBenStatus=async(id,status)=>{
      const b=beneficiaries.find(x=>String(x.id)===String(id)); if(!b) return;
      try{
        if(SUPABASE_ON) await sbFetch("/rest/v1/beneficiaries?id=eq."+encodeURIComponent(b.id),{method:"PATCH",token:adminToken,body:JSON.stringify({status}),headers:{Prefer:"return=minimal"}});
        b.status=status;
        if(!SUPABASE_ON) localStorage.setItem("spp_beneficiaries",JSON.stringify(beneficiaries));
        toast(status==="approved"?"اتقبل المستفيد ✓":"اترفض الطلب"); draw();
      }catch(e){ toast("تعذر التحديث"); }
    };
    document.querySelectorAll("[data-ben-accept]").forEach(btn=>btn.onclick=()=>setBenStatus(btn.dataset.benAccept,"approved"));
    document.querySelectorAll("[data-ben-reject]").forEach(btn=>btn.onclick=()=>setBenStatus(btn.dataset.benReject,"rejected"));
    return list;
  };
  $("#ben-q").oninput=draw; $("#ben-status-filter").onchange=draw; draw();
  $("#ben-csv").onclick=()=>{
    const list=draw();
    const head=["الرقم المرجعي","الاسم","الهاتف","البريد","الفئة","الولاية","المحلية","الحالة","تاريخ التسجيل","ملاحظات"];
    const cell=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
    const csv="\ufeff"+[head.join(",")].concat(list.map(b=>
      [b.reference,b.full_name,b.phone,b.email||"",b.category,b.state,b.locality||"",statusAr[b.status]||b.status,b.created_at,b.notes||""].map(cell).join(","))).join("\n");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    a.download="beneficiaries.csv"; a.click(); URL.revokeObjectURL(a.href);
  };
}

/* ---------- التوجيه والتهيئة ---------- */

/* ---------- إشعارات وتنبيهات + قائمة + بحث (عرض قريب لفيسبوك) ---------- */
const LS_NOTIF_READ="spp_notif_read";
function notifItems(){
  const pub=publishedPosts().slice().sort((a,b)=>new Date(b.published_at||0)-new Date(a.published_at||0));
  const pri=pub.filter(p=>p.urgent||p.pinned||p.type==="إعلان مهم");
  const rest=pub.filter(p=>!pri.includes(p));
  return pri.concat(rest).slice(0,10);
}
function notifReadIds(){ try{return new Set(JSON.parse(localStorage.getItem(LS_NOTIF_READ)||"[]"));}catch(e){return new Set();} }
function updateNotifBadge(){
  const badge=$("#notif-badge"); if(!badge) return;
  const read=notifReadIds();
  const n=notifItems().filter(p=>!read.has(String(p.slug))).length;
  badge.hidden=n===0; badge.textContent=n>9?"9+":String(n);
}
function renderNotifList(){
  const list=$("#notif-list"); if(!list) return;
  const read=notifReadIds(); const items=notifItems();
  list.innerHTML=items.length?items.map(p=>`
    <a class="notif-item ${read.has(String(p.slug))?"read":"unread"}" href="#/p/${encodeURIComponent(p.slug)}" data-notif-slug="${esc(p.slug)}">
      <img src="${esc(logoSrc())}" alt="">
      <span class="notif-text"><strong>${p.urgent?"تنبيه عاجل: ":p.pinned?"إعلان مثبّت: ":""}${esc(p.title)}</strong>
      <small>${fmtDateTime(p.published_at)}${p.state?" · "+esc(p.state):""}</small></span>
      ${read.has(String(p.slug))?"":'<i class="notif-dot" aria-label="غير مقروء"></i>'}
    </a>`).join("")
    :`<div class="empty">لا إشعارات حالياً. تظهر هنا أحدث الإعلانات والتنبيهات العاجلة والمثبّتة.</div>`;
  list.querySelectorAll("[data-notif-slug]").forEach(a=>a.onclick=()=>{
    const r=notifReadIds(); r.add(a.dataset.notifSlug);
    localStorage.setItem(LS_NOTIF_READ,JSON.stringify([...r]));
    closeSheet("#notif-overlay","#btn-notif"); updateNotifBadge();
  });
}
function openSheet(sel,btnSel){
  const o=$(sel); if(!o) return;
  o.hidden=false; const b=$(btnSel); if(b) b.setAttribute("aria-expanded","true");
  requestAnimationFrame(()=>o.classList.add("open"));
}
function closeSheet(sel,btnSel){
  const o=$(sel); if(!o||o.hidden) return;
  o.classList.remove("open"); const b=$(btnSel); if(b) b.setAttribute("aria-expanded","false");
  setTimeout(()=>{o.hidden=true;},240);
}
let openSettingsPanel=null;
function initTopChrome(){
  const search=$("#btn-search");
  if(search) search.onclick=()=>{
    sessionStorage.setItem("spp_focus_search","1");
    if(location.hash==="#/media") focusMediaSearch(); else location.hash="#/media";
  };
  const notif=$("#btn-notif");
  if(notif) notif.onclick=()=>{ renderNotifList(); openSheet("#notif-overlay","#btn-notif"); };
  const nc=$("#notif-close"); if(nc) nc.onclick=()=>closeSheet("#notif-overlay","#btn-notif");
  const ra=$("#notif-read-all");
  if(ra) ra.onclick=()=>{
    localStorage.setItem(LS_NOTIF_READ,JSON.stringify(notifItems().map(p=>String(p.slug))));
    renderNotifList(); updateNotifBadge(); toast("اتعلمت كل الإشعارات كمقروءة ✓");
  };
  const menu=$("#btn-menu");
  if(menu) menu.onclick=()=>openSheet("#menu-overlay","#btn-menu");
  const mc=$("#menu-close"); if(mc) mc.onclick=()=>closeSheet("#menu-overlay","#btn-menu");
  document.querySelectorAll(".menu-grid a").forEach(a=>
    a.addEventListener("click",()=>closeSheet("#menu-overlay","#btn-menu")));
  const ms=$("#menu-settings");
  if(ms) ms.onclick=()=>{ closeSheet("#menu-overlay","#btn-menu");
    setTimeout(()=>{ if(openSettingsPanel) openSettingsPanel(ms); },260); };
  ["#notif-overlay","#menu-overlay"].forEach(sel=>{
    const o=$(sel); if(!o) return;
    o.addEventListener("click",e=>{ if(e.target===o)
      closeSheet(sel,sel==="#notif-overlay"?"#btn-notif":"#btn-menu"); });
  });
  document.addEventListener("keydown",e=>{
    if(e.key!=="Escape") return;
    closeSheet("#notif-overlay","#btn-notif"); closeSheet("#menu-overlay","#btn-menu");
  });
  updateNotifBadge();
}
/* مؤشر منزلق لأزرار التنقل العلوي والسفلي */
function moveNavIndicators(){
  document.querySelectorAll(".topnav,.bottomnav").forEach(nav=>{
    let ind=nav.querySelector(".nav-indicator");
    if(!ind){ ind=document.createElement("span"); ind.className="nav-indicator"; ind.setAttribute("aria-hidden","true"); nav.prepend(ind); }
    const active=nav.querySelector("a.active");
    if(!active||nav.offsetParent===null&&getComputedStyle(nav).display==="none"){ ind.style.opacity="0"; return; }
    ind.style.opacity="1";
    ind.style.width=active.offsetWidth+"px";
    ind.style.transform=`translateX(${active.offsetLeft}px)`;
  });
}
function setNav(name){
  document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("active",a.dataset.nav===name));
  requestAnimationFrame(moveNavIndicators);
}
async function route(){
  const hash=location.hash||"#/";
  window.scrollTo({top:0});
  try{
    if(!currentBeneficiary&&(userToken||sessionStorage.getItem("spp_user_email"))){
      try{ currentBeneficiary=await fetchMyBeneficiary(); }catch(e){}
    }
    if(SUPABASE_ON&&!postsLoaded){
      $("#main").innerHTML=loadingHtml(hash.startsWith("#/media")||hash.startsWith("#/p/")
        ?"جاري تحميل المنشورات…":"جاري تحميل المعلومات…");
      try{ await loadPosts(); }catch(e){}
    }
    if(hash.startsWith("#/p/")){ setNav("media"); renderPost(decodeURIComponent(hash.slice(4))); }
    else if(hash==="#/about"){ setNav("about"); renderAbout(); }
    else if(hash==="#/services"){ setNav("services"); renderServices(); }
    else if(hash==="#/projects"){ setNav("projects"); renderProjects(); }
    else if(hash==="#/media"){ setNav("media"); renderMedia(); }
    else if(hash==="#/login"){ setNav("register"); renderLogin(); }
    else if(hash==="#/account"){ setNav("register"); await renderAccount(); }
    else if(hash==="#/saved"){ setNav("media"); renderSaved(); }
    else if(hash==="#/register"){ setNav("register"); renderRegister(); }
    else if(hash==="#/contact"||hash==="#/inquiry"){ setNav("contact"); renderContact(); }
    else if(hash==="#/admin"){ setNav("");
      if(SUPABASE_ON&&adminToken&&!adminVerified){
        $("#main").innerHTML=loadingHtml("جاري تحميل المعلومات…");
        adminVerified=await verifyAdmin();
        if(!adminVerified){ adminToken=""; sessionStorage.removeItem("spp_admin_token"); }
      }
      if(SUPABASE_ON&&adminToken) await loadPosts();
      renderAdmin(); }
    else{ setNav("home"); renderHome(); }
    const m=$("#main"); m.classList.remove("page-enter"); void m.offsetWidth; m.classList.add("page-enter");
    updateNotifBadge();
  }catch(err){
    $("#main").innerHTML=`<div class="empty">تعذر تحميل المحتوى الآن. تحقق من الاتصال وحاول مجدداً.<br><small>${esc(err.message)}</small></div>`;
  }
}
function initChrome(){
  $("#brand-logo").src=CFG.LOGO_PATH||"logo.jpg";
  /* الاسم في سطرين من HTML لئلا ينكسر الترويسة */
  $("#brand-sub").textContent=(CFG.ORG_PARENT||"");
  const tf=$("#trust-fb"); if(tf){ if(CFG.FACEBOOK_URL) tf.href=CFG.FACEBOOK_URL; else tf.style.display="none"; }
  
  $("#footer-note").textContent=SUPABASE_ON?"":"نسخة معاينة محلية — تُستبدل بالمحتوى والأرقام الرسمية المعتمدة قبل الإطلاق.";
  $("#preview-banner").hidden=SUPABASE_ON;
  const savedTheme=localStorage.getItem(LS_THEME);
  /* الافتراضي أبيض دائماً؛ الليلي باختيار الزائر من الإعدادات فقط */
  document.documentElement.dataset.theme=savedTheme==="dark"?"dark":"light";
  const overlay=$("#settings-overlay"); let settingsOpener=null;
  const themeSwitch=$("#set-theme"), dataSwitch=$("#set-data");
  const syncSettings=()=>{
    const dark=document.documentElement.dataset.theme==="dark";
    themeSwitch.setAttribute("aria-checked",String(dark));
    themeSwitch.classList.toggle("on",dark);
    const dataOn=document.body.classList.contains("data-saver");
    dataSwitch.setAttribute("aria-checked",String(dataOn));
    dataSwitch.classList.toggle("on",dataOn);
    document.querySelectorAll("[data-font]").forEach(b=>
      b.classList.toggle("active",Number(b.dataset.font)===fontIndex));
  };
  themeSwitch.onclick=()=>{
    const dark=document.documentElement.dataset.theme!=="dark";
    document.documentElement.dataset.theme=dark?"dark":"light";
    localStorage.setItem(LS_THEME,dark?"dark":"light"); syncSettings();
  };
  if(localStorage.getItem(LS_DATA)==="1") document.body.classList.add("data-saver");
  dataSwitch.onclick=()=>{
    const on=document.body.classList.toggle("data-saver");
    localStorage.setItem(LS_DATA,on?"1":"0"); syncSettings();
    toast(on?"وضع توفير البيانات: الصور مخفية":"الصور ظاهرة");
  };
  /* حجم الخط لكبار السن وضعاف النظر: ثلاث درجات محفوظة */
  const fontSizes=["100%","112%","125%"];
  let fontIndex=Math.min(2,Math.max(0,Number(localStorage.getItem("spp_font")||0)));
  const applyFont=()=>{document.documentElement.style.fontSize=fontSizes[fontIndex];};
  applyFont();
  document.querySelectorAll("[data-font]").forEach(b=>b.onclick=()=>{
    fontIndex=Number(b.dataset.font);
    localStorage.setItem("spp_font",String(fontIndex)); applyFont(); syncSettings();
  });
  const openSettings=(opener)=>{
    settingsOpener=opener||null;
    overlay.hidden=false;
    if(settingsOpener) settingsOpener.setAttribute("aria-expanded","true");
    requestAnimationFrame(()=>overlay.classList.add("open"));
    $("#settings-close").focus();
  };
  openSettingsPanel=openSettings;
  const closeSettings=()=>{
    overlay.classList.remove("open");
    if(settingsOpener) settingsOpener.setAttribute("aria-expanded","false");
    setTimeout(()=>{overlay.hidden=true;},220);
    if(settingsOpener&&document.contains(settingsOpener)) settingsOpener.focus();
  };
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-open-settings]");
    if(b) openSettings(b);
  });
  $("#settings-close").onclick=closeSettings;
  overlay.addEventListener("click",e=>{ if(e.target===overlay) closeSettings(); });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!overlay.hidden) closeSettings();
  });
  syncSettings();
}
window.addEventListener("hashchange",route);
bindEngagement();
initChrome();
initTopChrome();
window.addEventListener("resize",moveNavIndicators);
const loaderStartedAt=performance.now();
let loaderHidden=false;
function hideLoader(){
  if(loaderHidden) return; loaderHidden=true;
  const loader=$("#loader"); if(!loader) return;
  const wait=Math.max(0,1250-(performance.now()-loaderStartedAt));
  setTimeout(()=>{
    loader.classList.add("done");
    setTimeout(()=>loader.remove(),650);
  },wait);
}
setTimeout(hideLoader,4500); /* لا تعلق الشاشة أبداً لو تأخرت الشبكة */
Promise.allSettled([loadPosts(),loadSettings()]).then(async()=>{
  try{ await route(); }finally{ hideLoader(); }
});
