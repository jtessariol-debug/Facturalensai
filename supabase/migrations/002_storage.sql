begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('lens-private','lens-private',false,4000000,array['image/jpeg','image/png','image/webp','application/pdf']);
create policy lens_read on storage.objects for select to authenticated using(bucket_id='lens-private' and (storage.foldername(name))[1]=auth.uid()::text);
create policy lens_insert on storage.objects for insert to authenticated with check(bucket_id='lens-private' and (storage.foldername(name))[1]=auth.uid()::text);
commit;
