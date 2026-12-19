-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;            -- no policies: unreachable from the public API

create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create table public.categories (id uuid primary key default gen_random_uuid(), name text not null unique check (char_length(name) between 1 and 40), sort_order int not null default 0);
create table public.artworks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  description text check (char_length(description) <= 2000), medium text check (char_length(medium) <= 80),
  year int check (year between 1900 and 2100),
  category_id uuid references public.categories(id) on delete restrict,
  image_path text not null, thumb_path text,
  width int not null check (width > 0), height int not null check (height > 0),
  alt_text text check (char_length(alt_text) <= 300),
  featured boolean not null default false, published boolean not null default true,
  sort_order int not null default 0, created_at timestamptz not null default now());
create index on public.artworks (published, sort_order, created_at desc);
create table public.site_settings (
  id int primary key default 1 check (id = 1), tagline text, about text, process jsonb not null default '[]'::jsonb,
  whatsapp_number text check (whatsapp_number is null or whatsapp_number ~ '^[0-9]{8,15}$'), whatsapp_message text,
  profile_image_path text, updated_at timestamptz not null default now());
create table public.reactions (
  artwork_id uuid not null references public.artworks(id) on delete cascade, visitor_id uuid not null,
  reaction text not null check (reaction in ('heart','star','fire','clap','art')),
  updated_at timestamptz not null default now(), primary key (artwork_id, visitor_id));

alter table public.categories enable row level security; alter table public.artworks enable row level security;
alter table public.site_settings enable row level security; alter table public.reactions enable row level security;
create policy "public read" on public.categories for select using (true);
create policy "admin write" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public read published" on public.artworks for select using (published or public.is_admin());
create policy "admin write" on public.artworks for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public read" on public.site_settings for select using (true);
create policy "admin write" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin read" on public.reactions for select to authenticated using (public.is_admin());
create policy "admin delete" on public.reactions for delete to authenticated using (public.is_admin());
-- Visitors get NO direct access to reactions. They can only call the four functions below.

create function public.reaction_counts(p_artwork uuid) returns table(reaction text, total bigint) language sql stable security definer set search_path = public as
$$ select r.reaction, count(*) from public.reactions r join public.artworks a on a.id = r.artwork_id where r.artwork_id = p_artwork and a.published group by r.reaction $$;
create function public.my_reaction(p_artwork uuid, p_visitor uuid) returns text language sql stable security definer set search_path = public as
$$ select reaction from public.reactions where artwork_id = p_artwork and visitor_id = p_visitor $$;
create function public.react(p_artwork uuid, p_visitor uuid, p_reaction text) returns void language plpgsql security definer set search_path = public as $$
begin
  if p_reaction not in ('heart','star','fire','clap','art') then raise exception 'invalid reaction'; end if;
  if not exists (select 1 from public.artworks where id = p_artwork and published) then raise exception 'unknown artwork'; end if;
  if (select count(*) from public.reactions where visitor_id = p_visitor and updated_at > now() - interval '1 minute') >= 20 then raise exception 'slow down'; end if;
  insert into public.reactions (artwork_id, visitor_id, reaction) values (p_artwork, p_visitor, p_reaction)
  on conflict (artwork_id, visitor_id) do update set reaction = excluded.reaction, updated_at = now();
end $$;
create function public.unreact(p_artwork uuid, p_visitor uuid) returns void language sql security definer set search_path = public as
$$ delete from public.reactions where artwork_id = p_artwork and visitor_id = p_visitor $$;
revoke all on function public.reaction_counts(uuid), public.my_reaction(uuid, uuid), public.react(uuid, uuid, text), public.unreact(uuid, uuid) from public;
grant execute on function public.reaction_counts(uuid), public.my_reaction(uuid, uuid), public.react(uuid, uuid, text), public.unreact(uuid, uuid) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('artworks','artworks',true,5242880,array['image/jpeg','image/png','image/webp']),
  ('site','site',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
create policy "admin upload" on storage.objects for insert to authenticated with check (bucket_id in ('artworks','site') and public.is_admin());
create policy "admin update" on storage.objects for update to authenticated using (bucket_id in ('artworks','site') and public.is_admin()) with check (bucket_id in ('artworks','site') and public.is_admin());
create policy "admin delete" on storage.objects for delete to authenticated using (bucket_id in ('artworks','site') and public.is_admin());

insert into public.categories (name, sort_order) values ('Portraits',1),('Animals',2),('Nature',3),('Still Life',4),('Other',5) on conflict do nothing;
insert into public.site_settings (id) values (1) on conflict do nothing;
