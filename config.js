/* ============================================================
   إعدادات موقع الإدارة العامة لخدمات المتقاعدين وأسر الشهداء
   عدّل القيم هنا فقط. لا تضع أي مفتاح سري في هذا الملف أبداً.
   - SUPABASE_ANON_KEY: المفتاح العام (publishable / anon) فقط.
   - مفتاح service_role لا يوضع في الواجهة نهائياً.
   اترك SUPABASE_URL فارغاً ليعمل الموقع في «وضع المعاينة» المحلي.
   ============================================================ */
window.PLATFORM_CONFIG = {
  // مثال: "https://xxxxxxxxxxxx.supabase.co"
  SUPABASE_URL: "https://wckxliizcztrxbiwsanb.supabase.co",
  // المفتاح العام فقط (anon / publishable)
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indja3hsaWl6Y3p0cnhiaXdzYW5iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwMzM3NzgsImV4cCI6MjExMzYwOTc3OH0.AqZpvyRQ-QmU8N0h1htX29TjFJMmk0Cj-9ayv4q9xJE",

  // اختياري: Site Key العام من Cloudflare Turnstile لحماية نموذج الشكاوى والمقترحات
  // (التحقق الخادمي من الرمز يحتاج Edge Function لاحقاً – انظر README)
  TURNSTILE_SITE_KEY: "",

  // الهوية والروابط الرسمية (قابلة للتعديل عند الاعتماد)
  ORG_NAME: "الإدارة العامة لخدمات المتقاعدين وأسر الشهداء",
  ORG_PARENT: "هيئة التوجيه والخدمات",
  LOGO_PATH: "logo.jpg", // شعار الإدارة كما هو، بلا أي تعديل
  FACEBOOK_URL: "", // رابط صفحة الإدارة في فيسبوك يُعتمد من الإدارة
  BENEFICIARY_REG_URL: "http://217.79.180.130:8077/m", // بوابة تسجيل المستفيدين
  POSTS_PER_PAGE: 6
};
