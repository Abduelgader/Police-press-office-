-- إعدادات موقع المكتب الصحفي: صورة الغلاف والشعار القابلان للتعديل من لوحة الأدمن.
-- شغّل هذا الملف مرة واحدة في Supabase > SQL Editor داخل مشروع Police Press Office.
-- يعتمد على دالة is_admin() وجدول admins من supabase-setup.sql.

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
  ('logo_url', ''),
  ('cover_url', '')
on conflict (key) do nothing;
