-- ============================================================
-- موقع الإدارة العامة لخدمات المتقاعدين وأسر الشهداء
-- ملف SQL كامل واحد: posts + inquiries + beneficiaries + admins + site_settings
-- + bucket الصور + RLS. آمن للتشغيل مرة واحدة على المشروع الحالي
-- (idempotent قدر الإمكان: create if not exists / drop policy if exists).
-- لا يحذف أي بيانات موجودة. قبل التشغيل على قاعدة حية خذ نسخة احتياطية.
-- مفتاح service_role لا يوضع في الواجهة أو config.js أبداً.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- الأدمن الواحد ----------
-- بعد تشغيل هذا الملف:
-- 1) أنشئ حساب الأدمن من Authentication > Users > Add user
--    (بريد رسمي + كلمة مرور قوية، وفعّل 2FA/TOTP من إعدادات الحساب).
-- 2) انسخ User UID ثم نفّذ:
--    insert into public.admins (user_id, email)
--    values ('ضع-المعرف-هنا', 'admin@example.gov.sd');
-- 3) أغلق التسجيل العام: Authentication > Providers > Email
--    ثم عطّل «Allow new users to sign up».
create table if not exists public.admins (
  user_id uuid primary key,
  email text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

-- ---------- المنشورات ----------
create sequence if not exists public.post_ref_seq start with 1000;

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 3 and 180),
  summary text not null default '' check (char_length(summary) <= 400),
  body text not null check (char_length(body) between 1 and 20000),
  type text not null,
  state text not null default '',
  locality text not null default '',
  unit text not null default '',
  event_date date,
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  tags text[] not null default '{}',
  image_url text not null default '',
  image_alt text not null default '',
  pinned boolean not null default false,
  urgent boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  reference text unique,
  claim_place text not null default '',
  claim_deadline date,
  created_at timestamptz not null default now()
);

create or replace function public.posts_before_write()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  if new.reference is null or btrim(new.reference) = '' then
    new.reference := 'RTS-' || to_char(now(), 'YYYY') || '-' ||
                     lpad(nextval('public.post_ref_seq')::text, 4, '0');
  end if;
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists posts_before_write on public.posts;
create trigger posts_before_write
  before insert or update on public.posts
  for each row execute function public.posts_before_write();

-- رابط فيديو المنشور (يوتيوب أو MP4) يظهر داخل بطاقة المنشور
alter table public.posts add column if not exists video_url text not null default '';

create index if not exists posts_published_idx
  on public.posts (status, published_at desc);
create index if not exists posts_filter_idx
  on public.posts (type, state, unit);
create index if not exists posts_tags_idx
  on public.posts using gin (tags);

-- ---------- استعلامات الجمهور (بلا حساب، لا تظهر علناً) ----------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  phone text check (phone is null or char_length(phone) <= 20),
  topic text not null default 'أخرى' check (char_length(topic) <= 60),
  message text not null check (char_length(btrim(message)) between 10 and 1200),
  status text not null default 'new'
    check (status in ('new','read','replied','archived')),
  reference text,
  created_at timestamptz not null default now()
);

-- للجداول الموجودة مسبقاً: عمود الرقم المرجعي لمتابعة الشكاوى
alter table public.inquiries add column if not exists reference text;
create unique index if not exists inquiries_reference_idx
  on public.inquiries (reference) where reference is not null;

create index if not exists inquiries_created_idx
  on public.inquiries (created_at desc);

-- ---------- RLS ----------
alter table public.admins enable row level security;
alter table public.posts enable row level security;
alter table public.inquiries enable row level security;

-- admins: لا قراءة عامة؛ الأدمن يرى سطره فقط (is_admin تتجاوز بأمان)
drop policy if exists admins_select_own on public.admins;
create policy admins_select_own on public.admins
  for select to authenticated using (user_id = auth.uid());

-- posts: الزائر يقرأ المنشور فقط وحان وقته؛ الأدمن وحده CRUD كامل
drop policy if exists posts_public_read on public.posts;
create policy posts_public_read on public.posts
  for select to anon, authenticated
  using (status = 'published' and published_at is not null and published_at <= now());

drop policy if exists posts_admin_all on public.posts;
create policy posts_admin_all on public.posts
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- inquiries: الزائر يدخل فقط بقيود تحقق ولا يقرأ أبداً؛ الأدمن يقرأ ويدير
drop policy if exists inquiries_public_insert on public.inquiries;
create policy inquiries_public_insert on public.inquiries
  for insert to anon, authenticated
  with check (
    char_length(btrim(name)) between 2 and 80
    and char_length(btrim(message)) between 10 and 1200
    and status = 'new'
  );

drop policy if exists inquiries_admin_all on public.inquiries;
create policy inquiries_admin_all on public.inquiries
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- منح الصلاحيات الأساسية (RLS هي الحاجز الفعلي)
grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;
grant select on public.admins to authenticated;
revoke all on public.admins from anon;


-- ---------- حسابات المستفيدين (تسجيل + قبول يدوي من الإدارة) ----------
-- ملحوظة تشغيل مرة واحدة: أغلق تأكيد البريد من Supabase:
-- Authentication > Providers > Email > عطّل «Confirm email»
-- حتى يعمل إنشاء حساب المستفيد فوراً بلا رسالة تأكيد.
create table if not exists public.beneficiaries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 5 and 100),
  phone text not null check (phone ~ '^[0-9+ -]{7,20}$'),
  category text not null check (category in ('متقاعد','أسرة شهيد أو مفقود','جريح أو مصاب')),
  state text not null check (char_length(btrim(state)) between 2 and 60),
  locality text check (locality is null or char_length(locality) <= 80),
  email text check (email is null or (char_length(email) <= 120 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  notes text check (notes is null or char_length(notes) <= 600),
  user_id uuid,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','new','reviewing','archived')),
  reference text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists beneficiaries_created_idx
  on public.beneficiaries (created_at desc);
create index if not exists beneficiaries_status_idx
  on public.beneficiaries (status, state, category);

-- ترقية الجدول الموجود: ربط الحساب + حالات القبول اليدوي
alter table public.beneficiaries add column if not exists user_id uuid;
alter table public.beneficiaries alter column status set default 'pending';
alter table public.beneficiaries drop constraint if exists beneficiaries_status_check;
alter table public.beneficiaries add constraint beneficiaries_status_check
  check (status in ('pending','approved','rejected','new','reviewing','archived'));
update public.beneficiaries set status = 'pending' where status = 'new';
create unique index if not exists beneficiaries_user_idx
  on public.beneficiaries (user_id) where user_id is not null;
create index if not exists beneficiaries_email_idx
  on public.beneficiaries (lower(email));

alter table public.beneficiaries enable row level security;

-- إنشاء حساب مستفيد: إدخال بانتظار الموافقة فقط، بلا قراءة عامة
drop policy if exists beneficiaries_public_insert on public.beneficiaries;
create policy beneficiaries_public_insert on public.beneficiaries
  for insert to anon, authenticated
  with check (
    char_length(btrim(full_name)) between 5 and 100
    and phone ~ '^[0-9+ -]{7,20}$'
    and category in ('متقاعد','أسرة شهيد أو مفقود','جريح أو مصاب')
    and char_length(btrim(state)) between 2 and 60
    and (locality is null or char_length(locality) <= 80)
    and (email is null or char_length(email) <= 120)
    and (notes is null or char_length(notes) <= 600)
    and email is not null and char_length(email) <= 120
    and status = 'pending'
    and (auth.uid() is null or user_id is null or user_id = auth.uid())
  );

-- المستفيد المسجل يقرأ سجله فقط (بحسابه أو بريده)، ولا يعدّل حالته
drop policy if exists beneficiaries_own_read on public.beneficiaries;
create policy beneficiaries_own_read on public.beneficiaries
  for select to authenticated
  using (user_id = auth.uid()
    or lower(coalesce(email,'')) = lower(coalesce(auth.jwt() ->> 'email','')));

-- الإدارة وحدها تقرأ وتحدّث وتحذف
drop policy if exists beneficiaries_admin_all on public.beneficiaries;
create policy beneficiaries_admin_all on public.beneficiaries
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant insert on public.beneficiaries to anon, authenticated;
grant select on public.beneficiaries to authenticated;
grant update, delete on public.beneficiaries to authenticated;
revoke select, update, delete on public.beneficiaries from anon;

-- ---------- إعدادات الموقع (كل محتوى الواجهة من لوحة تحكم الإدارة) ----------
create table if not exists public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "site_settings public read" on public.site_settings;
create policy "site_settings public read"
  on public.site_settings for select
  using (true);

drop policy if exists "site_settings admin write" on public.site_settings;
create policy "site_settings admin write"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;

insert into public.site_settings (key, value) values
  ('logo_url', ''), ('cover_url', ''),
  ('contact_phone', ''), ('whatsapp', ''), ('contact_email', ''),
  ('working_hours', ''), ('facebook_url', ''),
  ('stat_beneficiaries', ''), ('stat_branches', ''),
  ('director_word', ''), ('org_structure', ''), ('branches_text', '')
on conflict (key) do nothing;

-- ---------- تخزين الصور ----------
insert into storage.buckets (id, name, public)
values ('press-media', 'press-media', true)
on conflict (id) do update set public = true;

drop policy if exists press_media_public_read on storage.objects;
create policy press_media_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'press-media');

drop policy if exists press_media_admin_insert on storage.objects;
create policy press_media_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'press-media' and public.is_admin());

drop policy if exists press_media_admin_update on storage.objects;
create policy press_media_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'press-media' and public.is_admin())
  with check (bucket_id = 'press-media' and public.is_admin());

drop policy if exists press_media_admin_delete on storage.objects;
create policy press_media_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'press-media' and public.is_admin());

-- ============================================================
-- بعد التشغيل تحقق سريعاً:
-- select public.is_admin();            -- false وأنت غير مسجل كأدمن
-- select count(*) from public.posts;   -- 0 في مشروع جديد
-- حساب الأدمن: أنشئه من Authentication > Users ثم أضفه لجدول admins،
-- وجرّب: زائر يقرأ منشوراً منشوراً فقط، ولا يرى المسودات
-- ولا الاستعلامات ولا المستفيدين؛ والأدمن ينشر ويدير الشكاوى والمستفيدين والإعدادات.
-- ============================================================


-- ============================================================
-- تفاعل المنشورات: إعجاب بلا حساب + تعليقات زوار
-- الإعجاب: device_id عشوائي من متصفح الزائر، فريد لكل منشور.
-- التعليقات: اسم ونص بلا حساب، ظاهرة فوراً، والإدارة تخفي/تحذف.
-- ============================================================
create table if not exists public.post_likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  device_id text not null check (char_length(device_id) between 8 and 80),
  created_at timestamptz not null default now(),
  unique (post_id, device_id)
);
create index if not exists post_likes_post_idx on public.post_likes (post_id);

create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 40),
  body text not null check (char_length(btrim(body)) between 2 and 500),
  status text not null default 'visible' check (status in ('visible','hidden')),
  created_at timestamptz not null default now()
);
create index if not exists post_comments_post_idx
  on public.post_comments (post_id, status, created_at);

alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;

-- الإعجاب: الزائر يضيف/يحذف إعجاب جهازه فقط (device_id عشوائي غير قابل للتخمين)،
-- ولا قراءة مباشرة للصفوف؛ العدّادات عبر دوال آمنة أسفل.
drop policy if exists post_likes_public_insert on public.post_likes;
create policy post_likes_public_insert on public.post_likes
  for insert to anon, authenticated
  with check (char_length(device_id) between 8 and 80
    and exists (select 1 from public.posts p
                where p.id = post_id and p.status = 'published'));

drop policy if exists post_likes_public_delete on public.post_likes;
create policy post_likes_public_delete on public.post_likes
  for delete to anon, authenticated
  using (char_length(device_id) between 8 and 80);

drop policy if exists post_likes_admin_all on public.post_likes;
create policy post_likes_admin_all on public.post_likes
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- التعليقات: العامة ترى الظاهرة فقط وتضيف بقيود؛ الإدارة تدير الكل
drop policy if exists post_comments_public_read on public.post_comments;
create policy post_comments_public_read on public.post_comments
  for select to anon, authenticated
  using (status = 'visible'
    and exists (select 1 from public.posts p
                where p.id = post_id and p.status = 'published'));

drop policy if exists post_comments_public_insert on public.post_comments;
create policy post_comments_public_insert on public.post_comments
  for insert to anon, authenticated
  with check (
    char_length(btrim(name)) between 2 and 40
    and char_length(btrim(body)) between 2 and 500
    and status = 'visible'
    and (select count(*) from regexp_matches(body, 'https?://', 'g')) <= 1
    and exists (select 1 from public.posts p
                where p.id = post_id and p.status = 'published')
  );

drop policy if exists post_comments_admin_all on public.post_comments;
create policy post_comments_admin_all on public.post_comments
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant insert, delete on public.post_likes to anon, authenticated;
grant select, update, delete on public.post_likes to authenticated;
revoke select, update on public.post_likes from anon;
grant select, insert on public.post_comments to anon, authenticated;
grant update, delete on public.post_comments to authenticated;

-- عدّادات آمنة بلا كشف device_id
create or replace function public.post_like_counts()
returns table (post_id uuid, cnt bigint)
language sql stable security definer set search_path = public
as $$ select post_id, count(*) from public.post_likes group by post_id $$;

create or replace function public.post_comment_counts()
returns table (post_id uuid, cnt bigint)
language sql stable security definer set search_path = public
as $$ select post_id, count(*) from public.post_comments
      where status = 'visible' group by post_id $$;

create or replace function public.my_liked_posts(p_device_id text)
returns table (post_id uuid)
language sql stable security definer set search_path = public
as $$ select post_id from public.post_likes where device_id = p_device_id $$;

grant execute on function public.post_like_counts() to anon, authenticated;
grant execute on function public.post_comment_counts() to anon, authenticated;
grant execute on function public.my_liked_posts(text) to anon, authenticated;

-- ============================================================
-- منشورات بذرة تجريبية (10) مبنية على تقارير منشورة عن الإدارة
-- أصلها غالباً المكتب الصحفي للشرطة. موسومة «منشور تجريبي»
-- وقابلة للتعديل أو الحذف من لوحة التحكم. إعادة تشغيل الملف
-- إعادة التشغيل تحدّث صورة/نص البذرة فقط (slug يبدأ بـ seed-) ولا تمس منشورات الإدارة.
-- ============================================================
insert into public.posts
  (slug,title,summary,body,type,state,locality,unit,event_date,published_at,tags,image_url,image_alt,pinned,urgent,status,reference,claim_place,claim_deadline)
values
('seed-field-visits-khartoum-2026',
 'زيارات ميدانية لأسر الشهداء والمتقاعدين والمفقودين والجرحى بمحليات الخرطوم',
 'ضمن احتفالات أعياد الشرطة السودانية (72) ويوم الشرطة العربية، نفذت الإدارة زيارات ميدانية للوقوف على أوضاع الأسر والمتقاعدين والاستماع لاحتياجاتهم.',
 'نفذت الإدارة العامة لخدمات المتقاعدين وأسر الشهداء زيارات ميدانية لعدد من أسر الشهداء والمتقاعدين والمفقودين والجرحى بمحليات ولاية الخرطوم، بقيادة اللواء شرطة حقوقي عبدالله أبكر آدم مدير الإدارة، وبمشاركة العميد شرطة الطيب عبدالرحمن عرفة مدير دائرة الخدمات والإنتاج، والعميد شرطة آدم محمد صالح جدو مدير دائرة الشؤون العامة، وذلك ضمن خطة رئاسة قوات الشرطة للاحتفال بأعياد الشرطة السودانية (72) ويوم الشرطة العربية وتحت إشراف رئيس هيئة التوجيه والخدمات.

وقف الوفد ميدانياً على الأوضاع المعيشية والاجتماعية للأسر والمتقاعدين، واستمع إلى قضاياهم واحتياجاتهم للعمل على معالجتها وتقديم الدعم والمساندة اللازمة، تأكيداً أن رعاية هذه الشرائح نهج مؤسسي متواصل لا يقتصر على المناسبات.

المصدر: تقرير منشور في المسار نيوز بتاريخ 15 ديسمبر 2026، وأصله المكتب الصحفي للشرطة. منشور تجريبي قابل للتعديل من لوحة التحكم.',
 'زيارة ميدانية','الخرطوم','محليات ولاية الخرطوم','عام','2026-12-15','2026-12-15T08:24:51+02:00',
 array['منشور تجريبي','زيارات ميدانية','أعياد الشرطة'],
 'https://almasarnews.com/wp-content/uploads/2026/12/WhatsApp-Image-2026-12-15-at-6.51.07-AM-2.jpeg',
 'زيارات ميدانية لأسر الشهداء والمتقاعدين بالخرطوم',true,false,'published','SEED-2026-01','',null),
('seed-consumer-complex-khartoum-west',
 'تفقد المجمع الاستهلاكي بالخرطوم غرب لخدمة المتقاعدين وأسر الشهداء',
 'تفقد مدير الإدارة المجمع الاستهلاكي بالخرطوم غرب ضمن مشروعات تطوير خدمات المتقاعدين وأسر الشهداء وتخفيف أعباء المعيشة.',
 'تفقد اللواء شرطة حقوقي عبدالله أبكر آدم مدير الإدارة العامة لخدمات المتقاعدين وأسر الشهداء المجمع الاستهلاكي بالخرطوم غرب، واطلع على سير العمل والخدمات المقدمة للمستفيدين، في إطار مشروعات رئاسة قوات الشرطة الهادفة إلى تطوير خدمات المتقاعدين وأسر الشهداء وتخفيف أعباء المعيشة عنهم.

يوفر المجمع السلع الأساسية بأسعار مخفضة لمنسوبي الشرطة المتقاعدين وأسر الشهداء والجرحى، وتتابع الإدارة تطوير منافذ الخدمة ومكاتبها في الولايات.

المصدر: منشور المكتب الصحفي للشرطة وتقرير المسار نيوز بتاريخ 12 نوفمبر 2026. منشور تجريبي قابل للتعديل من لوحة التحكم.',
 'خدمة ومنفعة','الخرطوم','الخرطوم غرب','عام','2026-11-12','2026-11-12T12:00:00+02:00',
 array['منشور تجريبي','مجمع استهلاكي'],
 'https://almasarnews.com/wp-content/uploads/2026/11/WhatsApp-Image-2026-11-13-at-10.57.26-AM.jpeg',
 'المجمع الاستهلاكي بالخرطوم غرب',false,false,'published','SEED-2026-02','المجمع الاستهلاكي بالخرطوم غرب',null),
('seed-subsidized-parcels-launch',
 'تدشين توزيع الطرود السلعية بأسعار مخفضة للمستفيدين',
 'دشنت الإدارة توزيع الطرود السلعية بأسعار مخفضة للمتقاعدين وأسر الشهداء عبر المجمع الاستهلاكي بالخرطوم غرب.',
 'دشنت الإدارة العامة لخدمات المتقاعدين وأسر الشهداء توزيع الطرود السلعية بأسعار مخفضة للمستفيدين من المتقاعدين وأسر الشهداء، عبر المجمع الاستهلاكي بالخرطوم غرب، ضمن برامج الدعم العيني الرامية إلى تخفيف أعباء المعيشة.

وتعلن الإدارة مواعيد الصرف وأماكنه للمستفيدين المسجلين عبر مكاتب الخدمة ومنصاتها الرسمية، وتنبه إلى عدم دفع أي رسوم عبر رسائل أو أرقام شخصية مقابل الخدمات.

المصدر: منشور المكتب الصحفي للشرطة وتقرير المسار نيوز بتاريخ 12 نوفمبر 2026. منشور تجريبي قابل للتعديل من لوحة التحكم.',
 'إعلان مهم','الخرطوم','الخرطوم غرب','عام','2026-11-12','2026-11-12T13:00:00+02:00',
 array['منشور تجريبي','طرود سلعية'],
 'https://almasarnews.com/wp-content/uploads/2026/11/WhatsApp-Image-2026-11-13-at-10.57.26-AM.jpeg',
 'تدشين توزيع الطرود السلعية بأسعار مخفضة',true,false,'published','SEED-2026-03','المجمع الاستهلاكي بالخرطوم غرب',null),
('seed-occasion-awnings-service',
 'صيوانات المناسبات في خدمة أسر المستفيدين',
 'توفر الإدارة صيوانات المناسبات لأسر المتقاعدين والشهداء والجرحى في مناسباتهم الاجتماعية ضمن حزمة الخدمات والمنافع.',
 'توفر الإدارة العامة لخدمات المتقاعدين وأسر الشهداء صيوانات المناسبات لأسر المتقاعدين والشهداء والمفقودين والجرحى والمصابين في مناسباتهم الاجتماعية، أفراحاً وأتراحاً، ضمن حزمة الخدمات والمنافع المقدمة للمستفيدين.

للاستفادة من الخدمة يتواصل المستفيد مع مكتب خدمة الإدارة في ولايته لاستكمال الإجراءات وترتيب الموعد، دون دفع أي رسوم عبر أرقام أو حسابات شخصية.

المصدر: خدمة مذكورة ضمن برامج الإدارة المنشورة. منشور تجريبي قابل للتعديل من لوحة التحكم.',
 'خدمة ومنفعة','الخرطوم','','عام',null,now() - interval '9 days',
 array['منشور تجريبي','صيوانات مناسبات'],'','',false,false,'published','SEED-2026-04','',null),
('seed-production-means-phase-two',
 'تدشين وسائل الإنتاج لأسر الشهداء في مرحلتها الثانية',
 'دشنت الإدارة المرحلة الثانية من وسائل الإنتاج لأسر الشهداء لتمكين الأسر اقتصادياً وتحسين دخلها.',
 'شهد مقر الإدارة العامة لخدمات المتقاعدين وأسر الشهداء تدشين وسائل الإنتاج لأسر الشهداء في مرحلتها الثانية، برعاية مدير عام قوات الشرطة وإشراف رئيس هيئة التوجيه والخدمات ومتابعة مدير الإدارة، وبحضور ممثلين عن صندوق الضباط المتقاعدين بولاية الخرطوم ومنظمة الشهيد وبنك أمدرمان الوطني وشركة جياد وديوان الزكاة.

ويهدف البرنامج إلى تمكين أسر الشهداء اقتصادياً عبر وسائل إنتاج مناسبة تختار بعد الدراسة الاجتماعية، بما يحقق الاستقرار المعيشي والاعتماد على الذات.

المصدر: تقرير منشور في عربية نيوز 24 عن تدشين وسائل الإنتاج والمستلزمات المدرسية والجمعية التعاونية. منشور تجريبي قابل للتعديل من لوحة التحكم.',
 'مشروع وشراكة','الخرطوم','','أسر الشهداء والمفقودين',null,now() - interval '8 days',
 array['منشور تجريبي','وسائل إنتاج','مشروعات إنتاجية'],'','',false,false,'published','SEED-2026-05','',null),
('seed-school-supplies-retirees-children',
 'مستلزمات مدرسية لأبناء المتقاعدين دعماً لتعليمهم',
 'ضمن برامج الرعاية، وفرت الإدارة المستلزمات المدرسية لأبناء المتقاعدين تخفيفاً لأعباء الأسر مع بداية العام الدراسي.',
 'وفرت الإدارة العامة لخدمات المتقاعدين وأسر الشهداء المستلزمات المدرسية لأبناء المتقاعدين، ضمن حزمة برامج الرعاية الاجتماعية التي تشمل الدعم العيني والمادي ووسائل الإنتاج والجمعية التعاونية.

ويأتي البرنامج تخفيفاً لأعباء الأسر المستفيدة ودعماً لاستمرار أبنائها في التعليم، وتعلن الإدارة تفاصيل الاستفادة ومواعيدها عبر مكاتب الخدمة بالولايات.

المصدر: تقرير منشور في عربية نيوز 24 عن تدشين وسائل الإنتاج والمستلزمات المدرسية والجمعية التعاونية. منشور تجريبي قابل للتعديل من لوحة التحكم.',
 'خدمة ومنفعة','الخرطوم','','المتقاعدون',null,now() - interval '7 days',
 array['منشور تجريبي','مستلزمات مدرسية'],'','',false,false,'published','SEED-2026-06','',null),
('seed-cooperative-society-opening',
 'افتتاح الجمعية التعاونية لخدمة المستفيدين',
 'افتتحت الإدارة جمعيتها التعاونية ضمن مشروعات تطوير الخدمات وتوفير السلع والاحتياجات للمستفيدين بأسعار مناسبة.',
 'افتتحت الإدارة العامة لخدمات المتقاعدين وأسر الشهداء الجمعية التعاونية بمقر الإدارة، بالتزامن مع تدشين وسائل الإنتاج لأسر الشهداء والمستلزمات المدرسية لأبناء المتقاعدين وافتتاح مرحلة جديدة من صيانة وتأهيل مقر الإدارة.

وتعمل الجمعية على توفير السلع والاحتياجات الأساسية للمستفيدين بأسعار مناسبة، ضمن مشروعات الإدارة الإنتاجية والخدمية الرامية إلى تخفيف أعباء المعيشة.

المصدر: تقرير منشور في عربية نيوز 24 عن تدشين وسائل الإنتاج والمستلزمات المدرسية والجمعية التعاونية. منشور تجريبي قابل للتعديل من لوحة التحكم.',
 'مشروع وشراكة','الخرطوم','','عام',null,now() - interval '6 days',
 array['منشور تجريبي','جمعية تعاونية'],'','',false,false,'published','SEED-2026-07','',null),
('seed-periodic-support-martyrs-families',
 'دعم مادي دوري كل ثلاثة أشهر لأسر الشهداء وطرد سلعي مجاني',
 'تشمل برامج رعاية أسر الشهداء طرداً سلعياً مجانياً ودعماً مادياً كل ثلاثة أشهر وخدمات علاجية وزيارات تفقدية.',
 'دشنت الإدارة العامة لخدمات المتقاعدين وأسر الشهداء الطرد السلعي وتسليمه لأسر الشهداء من الضباط وصف الضباط والجنود، بتشريف رئيس هيئة التوجيه والخدمات وحضور مدير الإدارة وعدد من قادتها.

وتشمل برامج الرعاية الشاملة لأسر الشهداء الطرد السلعي المجاني من السلع الأساسية، والمستلزمات المدرسية المتكاملة للأبناء، والخدمات العلاجية المتكاملة، والزيارات التفقدية، والدعم في المناسبات والأعياد وشهر رمضان، إضافة إلى دعم مادي يقدم كل ثلاثة أشهر، والسعي لتمليك الأسر وسائل إنتاج بعد الدراسة الاجتماعية.

المصدر: تقرير مرسال نيوز بتاريخ 24 أغسطس 2025 نقلاً عن المكتب الصحفي للشرطة. منشور تجريبي قابل للتعديل من لوحة التحكم.',
 'خدمة ومنفعة','الخرطوم','','أسر الشهداء والمفقودين','2025-08-24','2025-08-24T01:29:25+02:00',
 array['منشور تجريبي','دعم دوري','طرد سلعي'],
 'https://morsal.net/wp-content/uploads/2025/08/FB_IMG_1755991434708-780x470.jpg',
 'تدشين الطرد السلعي لأسر الشهداء',false,false,'published','SEED-2026-08','',null),
('seed-rabat-hospital-visit',
 'تفقد منسوبي الشرطة الذين يتلقون العلاج بمستشفى الرباط الجامعي',
 'تفقدت قيادة الإدارة المرضى والمصابين بمستشفى الرباط الجامعي واطمأنت على أوضاعهم الصحية وسير علاجهم.',
 'تفقدت قيادة الإدارة العامة لخدمات المتقاعدين وأسر الشهداء منسوبي الشرطة الذين يتلقون العلاج بمستشفى الرباط الجامعي بالخرطوم، واطمأنت على أوضاعهم الصحية وسير علاجهم، وقدمت الدعم والمساندة لهم ولأسرهم.

وتشمل برامج الإدارة الخدمات العلاجية المتكاملة للمستفيدين ومن في كفالتهم، والزيارات التفقدية للمرضى والجرحى بالمستشفيات، ضمن رسالتها في الرعاية والوفاء.

المصدر: منشور المكتب الصحفي للشرطة في ديسمبر 2026 وبرامج الإدارة العلاجية المنشورة. منشور تجريبي قابل للتعديل من لوحة التحكم.',
 'زيارة ميدانية','الخرطوم','مستشفى الرباط الجامعي','الجرحى والمصابون','2026-12-02','2026-12-02T12:00:00+02:00',
 array['منشور تجريبي','مستشفى الرباط','علاج'],'','',false,false,'published','SEED-2026-09','',null),
('seed-northern-state-retirees-office',
 'مكتب للمتقاعدين بالولاية الشمالية وطرد سلعي للوافدين وأسر الشهداء بدنقلا',
 'وجهت الإدارة بإنشاء مكتب للمتقاعدين برئاسة شرطة الولاية الشمالية، ووزعت الطرد السلعي على المتقاعدين الوافدين وأسر الشهداء بدنقلا.',
 'التقى مدير شرطة الولاية الشمالية بمكتبه في دنقلا مدير الإدارة العامة لخدمات المتقاعدين بحضور الضباط المتقاعدين بالولاية، وأكد حرص شرطة الولاية على رعاية المتقاعدين وأسر الشهداء وتوفير المشروعات الخدمية التي تخفف أعباء المعيشة عنهم.

ووجه مدير الإدارة بإنشاء مكتب للمتقاعدين برئاسة شرطة الولاية لتقديم الخدمات الاجتماعية للمتقاعدين وأسر الشهداء، وتنفيذ مشروعات إنتاجية كالجمعيات التعاونية والصناديق التكافلية والتمويل الأصغر. كما تم توزيع الطرد السلعي على المتقاعدين الوافدين للولاية وأسر الشهداء.

المصدر: تقرير النيلين بتاريخ 26 مارس 2024 نقلاً عن المكتب الصحفي للشرطة. منشور تجريبي قابل للتعديل من لوحة التحكم.',
 'خدمة ومنفعة','الشمالية','دنقلا','عام','2024-03-26','2024-03-26T11:10:28+02:00',
 array['منشور تجريبي','الولاية الشمالية','طرد سلعي'],
 'https://www.alnilin.com/wp-content/uploads/2023/10/dongola_2121.jpg',
 'دنقلا بالولاية الشمالية',false,false,'published','SEED-2026-10','دنقلا',null)
on conflict (slug) do update set
  title = excluded.title,
  summary = excluded.summary,
  body = excluded.body,
  image_url = excluded.image_url,
  image_alt = excluded.image_alt
where public.posts.slug like 'seed-%';
