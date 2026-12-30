-- car documents bucket for the test project (private; only signed-in members of the company)
insert into storage.buckets (id, name, public) values ('car-files', 'car-files', false) on conflict (id) do nothing;
drop policy if exists "rental car files read" on storage.objects;
drop policy if exists "rental car files add" on storage.objects;
drop policy if exists "rental car files remove" on storage.objects;
create policy "rental car files read" on storage.objects for select to authenticated using (bucket_id = 'car-files' and rental.my_co() is not null);
create policy "rental car files add" on storage.objects for insert to authenticated with check (bucket_id = 'car-files' and rental.my_co() is not null and rental.can_write(rental.my_co()));
create policy "rental car files remove" on storage.objects for delete to authenticated using (bucket_id = 'car-files' and rental.my_co() is not null and rental.can_write(rental.my_co()));
