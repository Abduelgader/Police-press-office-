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


-- ---------- تسجيل المستفيدين داخل الموقع (بلا حساب، لا يظهر علناً) ----------
create table if not exists public.beneficiaries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 5 and 100),
  phone text not null check (phone ~ '^[0-9+ -]{7,20}$'),
  category text not null check (category in ('متقاعد','أسرة شهيد أو مفقود','جريح أو مصاب')),
  state text not null check (char_length(btrim(state)) between 2 and 60),
  locality text check (locality is null or char_length(locality) <= 80),
  email text check (email is null or (char_length(email) <= 120 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  notes text check (notes is null or char_length(notes) <= 600),
  status text not null default 'new'
    check (status in ('new','reviewing','approved','rejected','archived')),
  reference text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists beneficiaries_created_idx
  on public.beneficiaries (created_at desc);
create index if not exists beneficiaries_status_idx
  on public.beneficiaries (status, state, category);

alter table public.beneficiaries enable row level security;

-- الزائر يدخل تسجيلاً جديداً فقط بقيود تحقق، ولا يقرأ أبداً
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
    and status = 'new'
  );

-- الإدارة وحدها تقرأ وتحدّث وتحذف
drop policy if exists beneficiaries_admin_all on public.beneficiaries;
create policy beneficiaries_admin_all on public.beneficiaries
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant insert on public.beneficiaries to anon, authenticated;
grant select, update, delete on public.beneficiaries to authenticated;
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
