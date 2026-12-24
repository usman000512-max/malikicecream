-- Optional search titles and descriptions, longer guides, and edit dates for the sitemap.
alter table public.products add column seo_title text not null default '', add column seo_description text not null default '';
alter table public.flavours add column seo_title text not null default '', add column seo_description text not null default '', add column guide text not null default '', add column updated_at timestamptz not null default now();
alter table public.categories add column seo_title text not null default '', add column seo_description text not null default '', add column guide text not null default '', add column updated_at timestamptz not null default now();
alter table public.blog_posts add column seo_title text not null default '', add column seo_description text not null default '', add column updated_at timestamptz not null default now();

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
revoke all on function public.touch_updated_at() from public, anon, authenticated;
create trigger flavours_touch before update on public.flavours for each row execute function public.touch_updated_at();
create trigger categories_touch before update on public.categories for each row execute function public.touch_updated_at();
create trigger blog_posts_touch before update on public.blog_posts for each row execute function public.touch_updated_at();

-- Who changed what in the admin. Read by owners only, through the server.
create table public.admin_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  who text not null,
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index admin_log_created_idx on public.admin_log (created_at desc);
create index admin_log_user_idx on public.admin_log (user_id);
alter table public.admin_log enable row level security;
revoke all on public.admin_log from anon, authenticated;

create index carts_guest_age_idx on public.carts (updated_at) where user_id is null;
create index wishlists_guest_age_idx on public.wishlists (created_at) where user_id is null;
