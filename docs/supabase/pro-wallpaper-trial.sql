begin;

do $$
begin
  if not exists (
    select 1 from storage.buckets
    where id = 'mango-pro-wallpapers' and public is false
  ) then
    raise exception 'Create mango-pro-wallpapers as a private bucket first.';
  end if;
end;
$$;

create schema if not exists mango_private;
revoke all on schema mango_private from public, anon, authenticated;

create table if not exists mango_private.pro_wallpaper_trials (
  user_id uuid primary key references auth.users(id) on delete cascade,
  expires_at timestamptz not null
);
alter table mango_private.pro_wallpaper_trials enable row level security;
revoke all on table mango_private.pro_wallpaper_trials from public, anon, authenticated;

create or replace function public.mango_has_pro_wallpaper_trial()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from mango_private.pro_wallpaper_trials
    where user_id = (select auth.uid()) and expires_at > now()
  );
$$;
revoke all on function public.mango_has_pro_wallpaper_trial() from public, anon, authenticated;
grant execute on function public.mango_has_pro_wallpaper_trial() to anon, authenticated;

-- Existing generic read policies cannot grant access to this bucket.
drop policy if exists "Mango PRO require trial for wallpaper reads" on storage.objects;
create policy "Mango PRO require trial for wallpaper reads"
on storage.objects as restrictive for select to public
using (
  bucket_id <> 'mango-pro-wallpapers'
  or (select public.mango_has_pro_wallpaper_trial())
);

drop policy if exists "Mango PRO allow trial wallpaper reads" on storage.objects;
create policy "Mango PRO allow trial wallpaper reads"
on storage.objects for select to authenticated
using (
  bucket_id = 'mango-pro-wallpapers'
  and (select public.mango_has_pro_wallpaper_trial())
);

-- Keep writes to the trial bucket in the Dashboard or trusted server context.
drop policy if exists "Mango PRO block client wallpaper uploads" on storage.objects;
create policy "Mango PRO block client wallpaper uploads"
on storage.objects as restrictive for insert to public
with check (bucket_id <> 'mango-pro-wallpapers');

drop policy if exists "Mango PRO block client wallpaper updates" on storage.objects;
create policy "Mango PRO block client wallpaper updates"
on storage.objects as restrictive for update to public
using (bucket_id <> 'mango-pro-wallpapers')
with check (bucket_id <> 'mango-pro-wallpapers');

drop policy if exists "Mango PRO block client wallpaper deletes" on storage.objects;
create policy "Mango PRO block client wallpaper deletes"
on storage.objects as restrictive for delete to public
using (bucket_id <> 'mango-pro-wallpapers');

commit;
