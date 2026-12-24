-- Supabase only (the local database skips this file).
-- Public read bucket for product and blog images. Uploads go through the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/webp', 'image/png', 'image/jpeg', 'image/avif'])
on conflict (id) do nothing;
