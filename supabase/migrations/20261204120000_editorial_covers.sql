-- Portadas públicas de noticias. Solo el equipo editorial puede cargar archivos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portadas-sansi', 'portadas-sansi', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "sansi_editor_upload_cover"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'portadas-sansi'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (select 1 from public.editorial_profiles p
    where p.user_id = (select auth.uid()) and p.role in ('admin', 'editor'))
);

create policy "sansi_editor_own_cover_select"
on storage.objects for select to authenticated
using (
  bucket_id = 'portadas-sansi' and owner_id = (select auth.uid())::text
  and exists (select 1 from public.editorial_profiles p
    where p.user_id = (select auth.uid()) and p.role in ('admin', 'editor'))
);

create policy "sansi_editor_own_cover_delete"
on storage.objects for delete to authenticated
using (
  bucket_id = 'portadas-sansi' and owner_id = (select auth.uid())::text
  and exists (select 1 from public.editorial_profiles p
    where p.user_id = (select auth.uid()) and p.role in ('admin', 'editor'))
);
