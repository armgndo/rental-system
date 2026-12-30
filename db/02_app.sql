-- =====================================================================
--  Phase 3: the app reads and writes the relational tables.
--  Each record keeps the app's full document in `doc` (nothing is lost),
--  and the server fills the real columns from it on every save, so the
--  rules (unique plate/chassis, one open contract per car, year lock,
--  branches, audit, two people editing) always apply.
--  Run after schema.sql.
-- =====================================================================
set search_path = rental, public;

-- ---------- one company per signed-in user ----------
alter table members add column if not exists created_at timestamptz not null default now();
create or replace function my_co() returns text language sql stable security definer set search_path = rental, public as $$
  select company_id from members where user_id = auth.uid() order by created_at limit 1 $$;

alter table members drop constraint if exists members_role_check;
alter table members add constraint members_role_check check (role in ('admin','manager','employee','viewer','user'));

-- ---------- the main branch comes from the app's settings ----------
create or replace function main_branch(c text) returns text language sql stable security definer set search_path = rental, public as $$
  select coalesce((select data->'branches'->0->>'id' from settings where company_id = c), 'main') $$;
create or replace function br_of(c text, b text) returns text language sql stable security definer set search_path = rental, public as $$
  select case when b is not null and b <> '' and exists (select 1 from settings s, jsonb_array_elements(coalesce(s.data->'branches','[]')) x
                     where s.company_id = c and x->>'id' = b) then b else main_branch(c) end $$;
create or replace function sees_branch(c text, b text) returns boolean language sql stable security definer set search_path = rental, public as $$
  select exists (select 1 from members m where m.user_id = auth.uid() and m.company_id = c
     and (m.role = 'admin' or m.all_branches or coalesce(b, main_branch(c)) = coalesce(nullif(m.branch_id,''), main_branch(c)))) $$;

-- members: the app sends role 'user'/'admin' and keeps branch inside perms
create or replace function members_fill() returns trigger language plpgsql as $$ begin
  if new.company_id is null then new.company_id := my_co(); end if;
  new.branch_id := nullif(new.perms->>'branch','');
  new.all_branches := coalesce((new.perms->>'allBr')::boolean, false);
  return new; end $$;
drop trigger if exists a0_fill on members;
create trigger a0_fill before insert or update on members for each row execute function members_fill();

-- ---------- safe readers for values typed in the app ----------
create or replace function jd(t text) returns date language plpgsql immutable as $$
  begin if t ~ '^\d{4}-\d{2}-\d{2}' then return left(t,10)::date; end if; return null; exception when others then return null; end $$;
create or replace function jts(t text) returns timestamp language plpgsql immutable as $$
  begin if t ~ '^\d{4}-\d{2}-\d{2}' then return replace(left(t,16),'T',' ')::timestamp; end if; return null; exception when others then return null; end $$;
create or replace function jn(t text) returns numeric language sql immutable as $$
  select case when t ~ '^\s*-?\d+(\.\d+)?\s*$' then t::numeric end $$;
create or replace function ji(t text) returns int language sql immutable as $$
  select case when t ~ '^\s*-?\d{1,9}' then substring(t from '-?\d{1,9}')::int end $$;
create or replace function jb(t text) returns boolean language sql immutable as $$
  select coalesce(t in ('true','1'), false) $$;

-- ---------- every mapped table keeps the whole document ----------
do $$ declare t text; begin foreach t in array array['customers','cars','contracts','invoices','payments','expenses','fines','journal','moves','cases','notes','accounts','entries'] loop
  execute format('alter table %I add column if not exists doc jsonb', t); end loop;
  foreach t in array array['journal','moves','notes','accounts','entries'] loop
  execute format('alter table %I add column if not exists version int not null default 1', t);
  execute format('drop trigger if exists bump_version on %I', t);
  execute format('create trigger bump_version before update on %I for each row execute function bump_version()', t); end loop; end $$;

-- fill the real columns from the document (runs first, before the other rules)
create or replace function fill_from_doc() returns trigger language plpgsql as $$
declare d jsonb := new.doc; c text := new.company_id;
begin
  if d is null then return new; end if;
  new.id := coalesce(new.id, d->>'id');
  case tg_table_name
  when 'customers' then new.name := coalesce(nullif(d->>'name',''),'—'); new.phone := d->>'phone'; new.civil_id := d->>'civilId';
  when 'cars' then new.plate := coalesce(nullif(d->>'plate',''), new.id); new.chassis := nullif(d->>'chassis',''); new.branch_id := br_of(c, d->>'branch');
    new.make := d->>'make'; new.model := d->>'model'; new.year := ji(d->>'year'); new.status := coalesce(nullif(d->>'status',''),'متاحة');
    new.buy_price := jn(d->>'buyPrice'); new.buy_date := jd(d->>'buyDate'); new.sold_date := jd(d->>'soldDate');
    new.ins_type := case when d->>'insType' in ('شامل','ضد الغير') then d->>'insType' end; new.ins_exp := jd(d->>'insExp');
  when 'contracts' then new.no := ji(d->>'no'); new.customer_id := d->>'customerId'; new.car_id := d->>'carId'; new.branch_id := br_of(c, d->>'branch');
    new.start_at := coalesce(jts(d->>'start'), jts(d->>'created'), now()::timestamp); new.end_at := jts(d->>'end'); new.return_at := jts(d->>'returnAt');
    new.closed := jb(d->>'closed'); new.lease := jb(d->>'lease'); new.lease_type := d->>'leaseType'; new.plan := d->>'plan';
    new.rate := coalesce(jn(d->>'rate'),0); new.extras := coalesce(jn(d->>'extras'),0); new.discount := coalesce(jn(d->>'discount'),0);
    new.damages := coalesce(jn(d->>'damages'),0); new.fuel_charge := coalesce(jn(d->>'fuelCharge'),0);
    new.km_out := ji(d->>'kmOut'); new.km_in := ji(d->>'kmIn'); new.created_by := d->>'by';
  when 'invoices' then new.no := ji(d->>'no'); new.date := coalesce(jd(d->>'date'), current_date);
    new.customer_id := case when exists (select 1 from customers x where x.company_id = c and x.id = d->>'customerId') then d->>'customerId' end;
    new.bill_to := d->>'billTo'; new.branch_id := br_of(c, d->>'branch');
  when 'payments' then new.no := ji(d->>'no'); new.series := case when d->>'src' = 'DriveXpress' then 'DX' else '' end;
    new.date := coalesce(jd(d->>'date'), current_date); new.amount := coalesce(jn(d->>'amount'),0); new.method := d->>'method'; new.ref := d->>'ref';
    new.customer_id := d->>'customerId';
    new.contract_id := case when exists (select 1 from contracts x where x.company_id = c and x.id = d->>'contractId') then d->>'contractId' end;
    new.invoice_id := case when exists (select 1 from invoices x where x.company_id = c and x.id = d->>'invoiceId') then d->>'invoiceId' end;
    new.advance := jb(d->>'advance'); new.branch_id := br_of(c, d->>'branch'); new.note := d->>'note';
  when 'expenses' then new.date := coalesce(jd(d->>'date'), current_date); new.category := coalesce(nullif(d->>'category',''),'أخرى');
    new.amount := abs(coalesce(jn(d->>'amount'),0)); new.pay := d->>'pay'; new.car_id := d->>'carId'; new.branch_id := br_of(c, d->>'branch'); new.note := d->>'note';
  when 'fines' then new.date := coalesce(jd(d->>'date'), current_date); new.car_id := d->>'carId'; new.contract_id := d->>'contractId';
    new.amount := coalesce(jn(d->>'amount'),0); new.charge := jb(d->>'charge'); new.paid := jb(d->>'paid'); new.branch_id := br_of(c, d->>'branch');
  when 'journal' then new.no := ji(d->>'no'); new.date := coalesce(jd(d->>'date'), current_date); new.side := case when d->>'side' = 'cr' then 'cr' else 'dr' end;
    new.customer_id := d->>'customerId'; new.contract_id := d->>'contractId'; new.amount := coalesce(jn(d->>'amount'),0); new.branch_id := br_of(c, d->>'branch'); new.note := d->>'note';
  when 'moves' then new.date := jd(d->>'date'); new.car_id := d->>'carId'; new.kind := d->>'kind'; new.to_branch := d->>'toBr'; new.from_branch := d->>'fromBr'; new.branch_id := br_of(c, d->>'branch');
  when 'cases' then new.contract_id := d->>'contractId'; new.state := d->>'state'; new.amount := jn(d->>'amount'); new.branch_id := br_of(c, d->>'branch');
  when 'notes' then new.customer_id := d->>'customerId'; new.date := jd(d->>'date'); new.done := jb(d->>'done'); new.branch_id := br_of(c, d->>'branch');
  when 'accounts' then new.code := coalesce(nullif(d->>'code',''), new.id); new.name := coalesce(nullif(d->>'name',''), new.code); new.type := d->>'type'; new.parent_id := nullif(d->>'parent','');
  when 'entries' then new.no := ji(d->>'no'); new.date := coalesce(jd(d->>'date'), current_date); new.kind := d->>'kind'; new.descr := d->>'desc';
  end case;
  return new; end $$;
do $$ declare t text; begin foreach t in array array['customers','cars','contracts','invoices','payments','expenses','fines','journal','moves','cases','notes','accounts','entries'] loop
  execute format('drop trigger if exists a0_fill on %I', t);
  execute format('create trigger a0_fill before insert or update on %I for each row execute function fill_from_doc()', t); end loop; end $$;

-- invoice lines and journal-entry lines are rebuilt from the document
create or replace function lines_from_doc() returns trigger language plpgsql as $$
declare l jsonb; i int := 0;
begin
  if new.doc is null then return null; end if;
  if tg_op = 'UPDATE' and old.doc is not distinct from new.doc then return null; end if;
  if tg_table_name = 'invoices' then
    delete from invoice_lines where company_id = new.company_id and invoice_id = new.id;
    for l in select * from jsonb_array_elements(coalesce(new.doc->'lines','[]')) loop i := i + 1;
      insert into invoice_lines (company_id, invoice_id, line_no, contract_id, car_id, mode, start_d, end_d, qty, rate, m30, descr, extra)
      values (new.company_id, new.id, i, l->>'contractId', l->>'carId', case when l->>'mode' = 'm' then 'm' else 'd' end, jd(l->>'start'), jd(l->>'end'),
              coalesce(jn(l->>'qty'),1), coalesce(jn(l->>'rate'),0), jb(l->>'m30'), l->>'desc', '{}'); end loop;
  else
    delete from entry_lines where company_id = new.company_id and entry_id = new.id;
    for l in select * from jsonb_array_elements(coalesce(new.doc->'lines','[]')) loop i := i + 1;
      insert into entry_lines (company_id, entry_id, line_no, account_id, dr, cr, note)
      values (new.company_id, new.id, i, l->>'a', coalesce(jn(l->>'dr'),0), coalesce(jn(l->>'cr'),0), l->>'n'); end loop;
  end if;
  return null; end $$;
drop trigger if exists lines on invoices; drop trigger if exists lines on entries;
create trigger lines after insert or update on invoices for each row execute function lines_from_doc();
create trigger lines after insert or update on entries for each row execute function lines_from_doc();

-- the year lock follows the app's setting
create or replace function settings_fill() returns trigger language plpgsql as $$ begin
  new.lock_to := jd(new.data->>'lockTo'); return new; end $$;
drop trigger if exists a0_fill on settings;
create trigger a0_fill before insert or update on settings for each row execute function settings_fill();

-- ---------- what the app calls ----------
create or replace function tbl_of(col text) returns text language sql immutable as $$
  select case when col in ('customers','cars','contracts','invoices','payments','expenses','fines','journal','moves','cases','notes','accounts','entries') then col end $$;

-- save one record. The version travels inside the document as "_v":
-- an old copy (someone else saved in between) is refused.
create or replace function put_doc(col text, d jsonb) returns jsonb language plpgsql set search_path = rental, public as $$
#variable_conflict use_column
declare c text := my_co(); t text := tbl_of(col); rid text := d->>'id'; ver int := ji(d->>'_v'); v int;
begin
  if c is null then raise exception 'NO_COMPANY' using errcode = '42501'; end if;
  d := d - '_v';
  if col = 'settings' then
    insert into settings (company_id, data) values (c, d - 'users') on conflict (company_id) do update set data = excluded.data;
    return '{}'; end if;
  if rid is null or rid = '' then raise exception 'NO_ID'; end if;
  if t is null then
    insert into docs (company_id, col, id, data) values (c, col, rid, d) on conflict (company_id, col, id) do update set data = excluded.data;
    return '{}'; end if;
  execute format('insert into %I as x (company_id, id, doc) values ($1, $2, $3)
                  on conflict (company_id, id) do update set doc = excluded.doc, version = coalesce($4, x.version) returning version', t)
    using c, rid, d, ver into v;
  if v is null then raise exception 'denied' using errcode = '42501'; end if;
  return jsonb_build_object('version', v);
end $$;

create or replace function del_doc(col text, rid text) returns void language plpgsql set search_path = rental, public as $$
declare c text := my_co(); t text := tbl_of(col); n int;
begin
  if t is null then delete from docs where company_id = c and docs.col = del_doc.col and id = rid;
  else execute format('delete from %I where company_id = $1 and id = $2', t) using c, rid; end if;
  get diagnostics n = row_count; if n = 0 then raise exception 'denied' using errcode = '42501'; end if;
end $$;

-- read a page of one collection (the app asks page after page)
create or replace function get_docs(col text, after text default '', n int default 1000) returns table (id text, doc jsonb)
language plpgsql stable set search_path = rental, public as $$
declare c text := my_co(); t text := tbl_of(col);
begin
  if col = 'settings' then return query select 'main'::text, s.data from settings s where s.company_id = c; return; end if;
  if t is null then return query select x.id, x.data from docs x where x.company_id = c and x.col = get_docs.col and x.id > after order by x.id limit n; return; end if;
  return query execute format('select x.id, x.doc || jsonb_build_object(''_v'', x.version) from %I x where x.company_id = $1 and x.id > $2 and x.doc is not null order by x.id limit $3', t)
    using c, after, n;
end $$;

-- restore / move a backup: many records of one collection in one call (all or nothing)
create or replace function put_docs(col text, ds jsonb) returns int language plpgsql set search_path = rental, public as $$
declare d jsonb; k int := 0; begin
  for d in select * from jsonb_array_elements(ds) loop perform put_doc(col, d - '_v'); k := k + 1; end loop; return k; end $$;

-- ---------- sign-in helpers ----------
create or replace function has_members() returns boolean language sql stable security definer set search_path = rental, public as $$
  select exists (select 1 from members) $$;
-- the very first sign-up becomes the admin of a new company
create or replace function claim_admin(p_username text, p_name text) returns boolean language plpgsql security definer set search_path = rental, public as $$
begin
  if auth.uid() is null then return false; end if;
  perform pg_advisory_xact_lock(hashtext('claim_admin'));
  if exists (select 1 from members) then return false; end if;
  insert into companies (id, name) values ('co1', coalesce(nullif(p_name,''), p_username)) on conflict do nothing;
  insert into settings (company_id, data) values ('co1', '{}') on conflict do nothing;
  insert into members (user_id, company_id, username, name, role, perms) values (auth.uid(), 'co1', p_username, coalesce(nullif(p_name,''), p_username), 'admin', '{}');
  return true; end $$;
create or replace function admin_set_password(p_user uuid, p_password text) returns void language plpgsql security definer set search_path = rental, public, extensions as $$
begin
  if my_role(my_co()) <> 'admin' or not exists (select 1 from members where user_id = p_user and company_id = my_co()) then raise exception 'denied' using errcode = '42501'; end if;
  if length(p_password) < 6 then raise exception 'short'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')) where id = p_user; end $$;
create or replace function admin_delete_user(p_user uuid) returns void language plpgsql security definer set search_path = rental, public as $$
begin
  if my_role(my_co()) <> 'admin' or p_user = auth.uid() or not exists (select 1 from members where user_id = p_user and company_id = my_co()) then raise exception 'denied' using errcode = '42501'; end if;
  delete from members where user_id = p_user and company_id = my_co();
  delete from auth.users where id = p_user; end $$;
-- a new employee's sign-up gets no company until the admin adds him (members insert is admin-only by policy)

-- docs (other collections) also go through branches = company level
-- the audit log: the admin can read his company's log
drop policy if exists co_read on audit_log;
create policy co_read on audit_log for select using (company_id in (select my_companies()) and my_role(company_id) = 'admin');

-- ---------- permissions ----------
grant usage on schema rental to anon, authenticated;
grant select, insert, update, delete on all tables in schema rental to authenticated;
revoke insert, update, delete on audit_log from authenticated;
grant usage, select on all sequences in schema rental to authenticated;
revoke execute on all functions in schema rental from public, anon;
grant execute on all functions in schema rental to authenticated;
grant execute on function has_members() to anon;

-- live updates for the other screens (Supabase Realtime)
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin execute 'alter publication supabase_realtime add table rental.customers, rental.cars, rental.contracts, rental.invoices, rental.payments, rental.expenses, rental.fines, rental.journal, rental.moves, rental.cases, rental.notes, rental.accounts, rental.entries, rental.docs, rental.settings, rental.members';
    exception when duplicate_object then null; end;
  end if; end $$;
select 'phase3 OK' as done;
-- full restore ("replace everything"): the admin empties the company's data in one step, all or nothing
create or replace function rental.wipe_data() returns int language plpgsql set search_path = rental, public as $$
declare c text := my_co(); k int;
begin
if c is null or my_role(c) <> 'admin' then raise exception 'denied' using errcode = '42501'; end if;
if (select lock_to from settings where company_id = c) is not null then raise exception 'السنة مقفلة — افتح القفل الأول قبل الاستبدال الكامل' using errcode = 'P0002'; end if;
delete from payments where company_id = c; delete from journal where company_id = c; delete from fines where company_id = c; delete from expenses where company_id = c;
delete from invoices where company_id = c; delete from entries where company_id = c; delete from cases where company_id = c; delete from notes where company_id = c;
delete from moves where company_id = c; delete from contracts where company_id = c; delete from cars where company_id = c; delete from customers where company_id = c;
loop delete from accounts a where a.company_id = c and not exists (select 1 from accounts b where b.company_id = c and b.parent_id = a.id); get diagnostics k = row_count; exit when k = 0; end loop;
delete from docs where company_id = c;
return 1; end $$;
grant execute on function rental.wipe_data() to authenticated;
revoke execute on function rental.wipe_data() from public, anon;
-- every function finds the rental tables, even when another service (file storage) calls it
do $$ declare r record; begin for r in select p.oid::regprocedure f from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'rental' loop
  execute format('alter function %s set search_path = rental, public, extensions', r.f); end loop; end $$;
