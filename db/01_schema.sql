-- =====================================================================
--  Car rental system — relational schema for Supabase (PostgreSQL)
--  Phase 2 + 3: real tables, unique rules, year lock, audit log,
--  company/branch isolation (RLS) and safe multi-step operations.
--  Every table keeps the fields the screens use as columns, and any
--  other field in `extra` (jsonb) so nothing is lost in the move.
-- =====================================================================
create schema if not exists rental;
set search_path = rental, public;

-- ---------- companies, branches, members ----------
create table companies (id text primary key, name text not null, created_at timestamptz default now());
create table branches (
  company_id text not null references companies(id) on delete cascade, id text not null, name text not null, code text, extra jsonb default '{}',
  primary key (company_id, id), unique (company_id, name));
create table members (
  user_id uuid not null, company_id text not null references companies(id) on delete cascade,
  username text not null, name text, role text not null default 'employee' check (role in ('admin','manager','employee','viewer')),
  branch_id text, all_branches boolean not null default false, perms jsonb default '{}',
  primary key (user_id, company_id), unique (company_id, username));
create table settings (company_id text primary key references companies(id) on delete cascade, data jsonb not null default '{}', lock_to date);

-- ---------- helpers used by the security rules ----------
create or replace function current_uid() returns uuid language sql stable as $$ select auth.uid() $$;
create or replace function my_companies() returns setof text language sql stable security definer set search_path = rental, public as $$
  select company_id from members where user_id = current_uid() $$;
create or replace function my_role(c text) returns text language sql stable security definer set search_path = rental, public as $$
  select role from members where user_id = current_uid() and company_id = c $$;
create or replace function sees_branch(c text, b text) returns boolean language sql stable security definer set search_path = rental, public as $$
  select exists (select 1 from members m where m.user_id = current_uid() and m.company_id = c
                 and (m.role = 'admin' or m.all_branches or coalesce(b,'main') = coalesce(m.branch_id,'main'))) $$;
create or replace function can_write(c text) returns boolean language sql stable as $$ select coalesce(my_role(c),'viewer') <> 'viewer' $$;

-- ---------- chart of accounts ----------
create table accounts (
  company_id text not null references companies(id) on delete cascade, id text not null, code text not null, name text not null,
  type text not null check (type in ('asset','liab','equity','rev','exp')), parent_id text,
  primary key (company_id, id), unique (company_id, code),
  foreign key (company_id, parent_id) references accounts(company_id, id) on delete restrict);

-- ---------- master data ----------
create table customers (
  company_id text not null references companies(id) on delete cascade, id text not null, name text not null, phone text, civil_id text,
  extra jsonb default '{}', primary key (company_id, id));
create index on customers (company_id, name);
-- pages are read newest first, per branch
create table cars (
  company_id text not null references companies(id) on delete cascade, id text not null, plate text not null,
  plate_norm text generated always as (replace(replace(regexp_replace(plate, '[\s ]', '', 'g'), '-', '/'), '—', '/')) stored,
  branch_id text default 'main', make text, model text, year int, status text default 'متاحة',
  chassis text, chassis_norm text generated always as (upper(regexp_replace(coalesce(chassis,''), '[\s ]', '', 'g'))) stored,
  buy_price numeric(14,3), buy_date date, sold_date date, ins_type text check (ins_type in ('شامل','ضد الغير') or ins_type is null), ins_exp date,
  extra jsonb default '{}', primary key (company_id, id));
-- the same plate can't be on two cars that are still in the fleet
create unique index cars_plate_active on cars (company_id, plate_norm) where status not in ('مباعة','سكراب');
-- the same chassis number can't be on two cars still in the fleet (when it is filled in)
create unique index cars_chassis_active on cars (company_id, chassis_norm) where chassis_norm <> '' and status not in ('مباعة','سكراب');

-- ---------- contracts ----------
create table contracts (
  company_id text not null references companies(id) on delete cascade, id text not null, no int not null,
  customer_id text not null, car_id text not null, branch_id text default 'main',
  start_at timestamp not null, end_at timestamp, return_at timestamp, closed boolean not null default false,
  lease boolean not null default false, lease_type text, plan text, rate numeric(14,3) default 0,
  extras numeric(14,3) default 0, discount numeric(14,3) default 0, damages numeric(14,3) default 0, fuel_charge numeric(14,3) default 0,
  km_out int, km_in int, created_by text, extra jsonb default '{}',
  primary key (company_id, id), unique (company_id, no),
  foreign key (company_id, customer_id) references customers(company_id, id) on delete restrict,
  foreign key (company_id, car_id) references cars(company_id, id) on delete restrict);
-- one open contract per car
create unique index contracts_one_open on contracts (company_id, car_id) where not closed;

-- ---------- invoices and their lines ----------
create table invoices (
  company_id text not null references companies(id) on delete cascade, id text not null, no int not null, date date not null,
  customer_id text, bill_to text, branch_id text default 'main', extra jsonb default '{}',
  primary key (company_id, id), unique (company_id, no),
  foreign key (company_id, customer_id) references customers(company_id, id) on delete restrict);
create table invoice_lines (
  company_id text not null, invoice_id text not null, line_no int not null, contract_id text, car_id text,
  mode text not null default 'd' check (mode in ('d','m')), start_d date, end_d date, qty numeric(10,3) default 1, rate numeric(14,6) default 0,
  m30 boolean default false, descr text, extra jsonb default '{}',
  primary key (company_id, invoice_id, line_no),
  foreign key (company_id, invoice_id) references invoices(company_id, id) on delete cascade);

-- ---------- receipts (a receipt on an invoice blocks deleting the invoice) ----------
create table payments (
  company_id text not null references companies(id) on delete cascade, id text not null, no int not null, date date not null,
  amount numeric(14,3) not null, method text, ref text, customer_id text, contract_id text, invoice_id text,
  advance boolean not null default false, branch_id text default 'main', note text, extra jsonb default '{}',
  series text not null default '',  -- '' = numbered by this system; imported receipts keep their old numbers under their own series
  primary key (company_id, id),
  foreign key (company_id, invoice_id) references invoices(company_id, id) on delete restrict,
  foreign key (company_id, contract_id) references contracts(company_id, id) on delete restrict);

create unique index payments_no on payments (company_id, no) where series = '';

-- ---------- other operations ----------
create table expenses (company_id text not null references companies(id) on delete cascade, id text not null, date date not null, category text not null,
  amount numeric(14,3) not null check (amount >= 0), pay text, car_id text, branch_id text default 'main', note text, extra jsonb default '{}', primary key (company_id, id));
create table fines (company_id text not null references companies(id) on delete cascade, id text not null, date date not null, car_id text, contract_id text,
  amount numeric(14,3) not null, charge boolean default false, paid boolean default false, branch_id text default 'main', extra jsonb default '{}', primary key (company_id, id));
create table journal (company_id text not null references companies(id) on delete cascade, id text not null, no int, date date not null, side text check (side in ('dr','cr')),
  customer_id text, contract_id text, amount numeric(14,3) not null, branch_id text default 'main', note text, extra jsonb default '{}', primary key (company_id, id));
create table moves (company_id text not null references companies(id) on delete cascade, id text not null, date date, car_id text, kind text, to_branch text, from_branch text,
  branch_id text default 'main', extra jsonb default '{}', primary key (company_id, id));
create table cases (company_id text not null references companies(id) on delete cascade, id text not null, contract_id text, state text, amount numeric(14,3),
  branch_id text default 'main', extra jsonb default '{}', primary key (company_id, id));
create table notes (company_id text not null references companies(id) on delete cascade, id text not null, customer_id text, date date, done boolean default false,
  branch_id text default 'main', extra jsonb default '{}', primary key (company_id, id));
create table docs (company_id text not null references companies(id) on delete cascade, col text not null, id text not null, data jsonb not null,
  primary key (company_id, col, id));  -- everything else (budgets, templates, car documents…) stays as documents

-- ---------- manual journal entries ----------
create table entries (company_id text not null references companies(id) on delete cascade, id text not null, no int, date date not null, kind text, descr text,
  primary key (company_id, id));
create table entry_lines (company_id text not null, entry_id text not null, line_no int not null, account_id text not null,
  dr numeric(14,3) not null default 0 check (dr >= 0), cr numeric(14,3) not null default 0 check (cr >= 0), note text,
  primary key (company_id, entry_id, line_no),
  foreign key (company_id, entry_id) references entries(company_id, id) on delete cascade,
  foreign key (company_id, account_id) references accounts(company_id, id) on delete restrict);
-- an entry must balance: checked at the end of the transaction, so its lines can be written one by one
create or replace function check_entry_balanced() returns trigger language plpgsql as $$
declare d numeric; c numeric; e text := coalesce(new.entry_id, old.entry_id); co text := coalesce(new.company_id, old.company_id);
begin
  if not exists (select 1 from entries where company_id = co and id = e) then return null; end if;
  select coalesce(sum(dr),0), coalesce(sum(cr),0) into d, c from entry_lines where company_id = co and entry_id = e;
  if abs(d - c) > 0.0005 then raise exception 'القيد % غير متوازن: مدين % ودائن %', e, d, c using errcode = 'P0001'; end if;
  return null; end $$;
-- lines post to detail accounts only (not to a group that has sub-accounts)
create or replace function check_leaf_account() returns trigger language plpgsql as $$
begin if exists (select 1 from accounts where company_id = new.company_id and parent_id = new.account_id) then
  raise exception 'الحساب % حساب رئيسي — اختار حساب فرعي', new.account_id using errcode = 'P0004'; end if; return new; end $$;
create trigger leaf_only before insert or update on entry_lines for each row execute function check_leaf_account();
create constraint trigger entry_balanced after insert or update or delete on entry_lines deferrable initially deferred
  for each row execute function check_entry_balanced();

-- ---------- year lock: nothing dated in a closed year can be added, changed or deleted ----------
create or replace function lock_date(tbl text, r jsonb) returns date language sql immutable as $$
  select case tbl when 'contracts' then case when (r->>'closed')::boolean then coalesce((r->>'return_at')::timestamp, (r->>'end_at')::timestamp)::date end
                  else (r->>'date')::date end $$;
create or replace function enforce_year_lock() returns trigger language plpgsql as $$
declare lk date; d1 date; d2 date; co text := coalesce(new.company_id, old.company_id);
begin
  select lock_to into lk from settings where company_id = co; if lk is null then return coalesce(new, old); end if;
  if tg_op <> 'INSERT' then d1 := lock_date(tg_table_name, to_jsonb(old)); end if;
  if tg_op <> 'DELETE' then d2 := lock_date(tg_table_name, to_jsonb(new)); end if;
  if (d1 is not null and d1 <= lk) or (d2 is not null and d2 <= lk) then
    raise exception 'السنة مقفلة حتى %', lk using errcode = 'P0002'; end if;
  return coalesce(new, old); end $$;
do $$ declare t text; begin
  foreach t in array array['contracts','invoices','payments','expenses','fines','journal','entries'] loop
    execute format('create trigger year_lock before insert or update or delete on %I for each row execute function enforce_year_lock()', t); end loop; end $$;
-- lines follow their entry / invoice
create or replace function enforce_year_lock_lines() returns trigger language plpgsql as $$
declare lk date; d date; co text := coalesce(new.company_id, old.company_id);
begin
  select lock_to into lk from settings where company_id = co; if lk is null then return coalesce(new, old); end if;
  if tg_table_name = 'entry_lines' then select date into d from entries where company_id = co and id = coalesce(new.entry_id, old.entry_id);
  else select date into d from invoices where company_id = co and id = coalesce(new.invoice_id, old.invoice_id); end if;
  if d is not null and d <= lk then raise exception 'السنة مقفلة حتى %', lk using errcode = 'P0002'; end if;
  return coalesce(new, old); end $$;
create trigger year_lock before insert or update or delete on entry_lines for each row execute function enforce_year_lock_lines();
create trigger year_lock before insert or update or delete on invoice_lines for each row execute function enforce_year_lock_lines();

-- ---------- audit log: who changed what, when, and from what to what ----------
create table audit_log (id bigserial primary key, company_id text, tbl text not null, row_id text, action text not null,
  old_row jsonb, new_row jsonb, user_id uuid, at timestamptz not null default now());
create index on audit_log (company_id, tbl, row_id);
create or replace function write_audit() returns trigger language plpgsql security definer set search_path = rental, public as $$
begin
  insert into audit_log (company_id, tbl, row_id, action, old_row, new_row, user_id)
  values (coalesce(new.company_id, old.company_id), tg_table_name, coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id', to_jsonb(new)->>'invoice_id', to_jsonb(new)->>'entry_id'),
          lower(tg_op), case when tg_op <> 'INSERT' then to_jsonb(old) end, case when tg_op <> 'DELETE' then to_jsonb(new) end, current_uid());
  return null; end $$;
do $$ declare t text; begin
  foreach t in array array['cars','customers','contracts','invoices','invoice_lines','payments','expenses','fines','journal','entries','entry_lines','accounts','settings','members','cases'] loop
    execute format('create trigger audit after insert or update or delete on %I for each row execute function write_audit()', t); end loop; end $$;

-- ---------- row level security: a user sees only their company, and only their branch unless allowed ----------
do $$ declare t text; begin
  foreach t in array array['branches','settings','accounts','customers','docs','entries','entry_lines','invoice_lines','audit_log'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy co_read on %I for select using (company_id in (select my_companies()))', t);
    if t <> 'audit_log' then
      execute format('create policy co_write on %I for all using (company_id in (select my_companies()) and can_write(company_id)) with check (company_id in (select my_companies()) and can_write(company_id))', t);
    end if; end loop;
  foreach t in array array['cars','contracts','invoices','payments','expenses','fines','journal','moves','cases','notes'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy br_read on %I for select using (sees_branch(company_id, branch_id))', t);
    execute format('create policy br_write on %I for all using (sees_branch(company_id, branch_id) and can_write(company_id)) with check (sees_branch(company_id, branch_id) and can_write(company_id))', t);
  end loop; end $$;
alter table members enable row level security;
create policy me_read on members for select using (company_id in (select my_companies()));
create policy admin_write on members for all using (my_role(company_id) = 'admin') with check (my_role(company_id) = 'admin');
alter table companies enable row level security;
create policy co_read on companies for select using (id in (select my_companies()));
-- only admins may change the year lock
create or replace function guard_lock() returns trigger language plpgsql as $$
begin if new.lock_to is distinct from old.lock_to and coalesce(my_role(new.company_id),'') <> 'admin' and current_uid() is not null then
  raise exception 'إقفال السنة للمدير بس' using errcode = 'P0003'; end if; return new; end $$;
create trigger guard_lock before update on settings for each row execute function guard_lock();

-- ---------- safe multi-step operations (all or nothing) ----------
-- open a contract and, if money was paid, its receipt, in one transaction; numbers come from the server
create or replace function open_contract(c text, k jsonb, paid numeric default 0, method text default 'نقدي') returns jsonb
language plpgsql as $$
declare kid text := coalesce(k->>'id', md5(random()::text)); kno int; pno int; pid text;
begin
  perform pg_advisory_xact_lock(hashtext(c || ':contracts'));
  select coalesce(max(no),0)+1 into kno from contracts where company_id = c;
  insert into contracts (company_id, id, no, customer_id, car_id, branch_id, start_at, end_at, lease, lease_type, plan, rate, km_out, created_by, extra)
  values (c, kid, kno, k->>'customer_id', k->>'car_id', coalesce(k->>'branch_id','main'), (k->>'start_at')::timestamp, (k->>'end_at')::timestamp,
          coalesce((k->>'lease')::boolean,false), k->>'lease_type', k->>'plan', coalesce((k->>'rate')::numeric,0), (k->>'km_out')::int, k->>'created_by', coalesce(k->'extra','{}'));
  if paid > 0 then
    perform pg_advisory_xact_lock(hashtext(c || ':payments'));
    select coalesce(max(no),0)+1 into pno from payments where company_id = c and series = ''; pid := md5(random()::text);
    insert into payments (company_id, id, no, date, amount, method, customer_id, contract_id, advance, branch_id, note)
    values (c, pid, pno, (k->>'start_at')::date, paid, method, k->>'customer_id', kid,
            coalesce((k->>'lease')::boolean,false), coalesce(k->>'branch_id','main'), 'دفعة مقدمة لعقد #' || kno);
  end if;
  return jsonb_build_object('id', kid, 'no', kno, 'payment_no', pno);
end $$;

-- ---------- indexes for paging and the branch filter ----------
create index on invoices (company_id, branch_id, no desc);
create index on payments (company_id, branch_id, date desc);
create index on contracts (company_id, branch_id, no desc);
create index on expenses (company_id, branch_id, date desc);
create index on invoice_lines (company_id, contract_id);
create index on payments (company_id, invoice_id);
create index on payments (company_id, contract_id);

-- ---------- two people editing the same record ----------
-- every main record carries a version. The app sends back the version it read;
-- if someone saved in between, the save is refused instead of wiping their work.
do $$ declare t text; begin foreach t in array array['customers','cars','contracts','invoices','payments','expenses','fines','cases'] loop
  execute format('alter table %I add column if not exists version int not null default 1', t); end loop; end $$;
create or replace function bump_version() returns trigger language plpgsql as $$ begin
  if new.version is distinct from old.version then
    raise exception 'EDIT_CONFLICT: اتعدّل من موظف تاني — افتحه تاني' using errcode = 'P0005'; end if;
  new.version := old.version + 1; return new; end $$;
do $$ declare t text; begin foreach t in array array['customers','cars','contracts','invoices','payments','expenses','fines','cases'] loop
  execute format('create trigger bump_version before update on %I for each row execute function bump_version()', t); end loop; end $$;

-- ---------- who may touch the tables (RLS above still decides which rows) ----------
grant usage on schema rental to authenticated;
grant select, insert, update, delete on all tables in schema rental to authenticated;
revoke insert, update, delete on audit_log from authenticated;   -- the audit log can't be edited from the app
grant usage, select on all sequences in schema rental to authenticated;
grant execute on all functions in schema rental to authenticated;
revoke all on schema rental from anon;
