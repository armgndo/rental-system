/* Runs the schema in an in-memory PostgreSQL (PGlite), moves the test data in, and checks every rule. */
const { PGlite } = require('@electric-sql/pglite'); const fs = require('fs'); const { migrate, dryRun } = require('./migrate.js');
const C = require(require('path').join(__dirname,'..','app','core','core.js'));
(async () => { try {
  const db = new PGlite(); let pass = 0, fail = 0; const R = [];
  const ok = (name, cond, info = '') => { cond ? pass++ : fail++; R.push((cond ? '✅ ' : '❌ ') + name + (info ? ' — ' + info : '')); };
  const err = async (sql, params) => { try { params ? await db.query(sql, params) : await db.exec(sql); return null; } catch (e) { await db.exec('rollback').catch(() => {}); return e.message; } };
  // Supabase provides auth.uid(); here a stand-in reads the signed-in user from a setting
  await db.exec(`create schema auth; create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
    create role authenticated nologin; create role anon nologin;`);
  await db.exec(fs.readFileSync(require('path').join(__dirname,'01_schema.sql'), 'utf8'));
  await db.exec(`grant usage on schema rental to authenticated; grant all on all tables in schema rental to authenticated; grant all on all sequences in schema rental to authenticated; grant execute on all functions in schema rental to authenticated;`);
  ok('schema created', true);
  // ---- move the data in ----
  const X = JSON.parse(fs.readFileSync(require('path').join(__dirname,'..','tests','fixtures','sample.json'), 'utf8'));
  X.settings.branches = [{ id: 'main', name: 'الفرع الرئيسي' }, { id: 'b2', name: 'فرع الجهراء' }];
  X.cars[0].branch = 'b2'; const jahraCar = X.cars[0];
  const t0 = Date.now(); const M = migrate(X, 'uni', 'يونيفرسال');
  let e = null; try { await db.exec(M.sql); } catch (x) { e = x.message + ' ' + (x.detail || '') + ' ' + (x.where || ''); await db.exec('rollback').catch(() => {}); } ok('migration ran in one transaction', !e, e || (M.count + ' rows in ' + (Date.now() - t0) + ' ms'));
  if (e) { console.log(R.join('\n')); console.log('MIGRATION ERROR:', e.slice(0, 600)); process.exit(1); }
  if (M.warn.length) R.push('   ملاحظات النقل: ' + M.warn.slice(0, 5).join(' | '));
  const cnt = async t => +(await db.query(`select count(*)::int n from rental.${t}`)).rows[0].n;
  for (const [t, k] of [['cars', 'cars'], ['customers', 'customers'], ['contracts', 'contracts'], ['invoices', 'invoices'], ['payments', 'payments'], ['expenses', 'expenses'], ['fines', 'fines'], ['journal', 'journal'], ['moves', 'moves'], ['cases', 'cases'], ['notes', 'notes'], ['entries', 'entries'], ['accounts', 'accounts']])
    ok(`${t}: ${X[k].length} → ${await cnt(t)}`, (await cnt(t)) === X[k].length);
  const lines = X.invoices.reduce((s, i) => s + (i.lines || []).length, 0); ok(`invoice lines: ${lines}`, (await cnt('invoice_lines')) === lines);
  // money survived: sum of receipts and of line amounts (same 30-day rule, from RentalCore)
  const ps = +(await db.query(`select sum(amount)::float s from rental.payments`)).rows[0].s, px = X.payments.reduce((s, p) => s + (+p.amount || 0), 0);
  ok('total of receipts unchanged', Math.abs(ps - px) < 0.01, ps.toFixed(3));
  const back = (await db.query(`select i.id, json_agg(json_build_object('mode',l.mode,'start',l.start_d,'end',l.end_d,'qty',l.qty,'rate',l.rate,'m30',l.m30) order by l.line_no) lines from rental.invoices i join rental.invoice_lines l on l.invoice_id=i.id group by i.id`)).rows;
  const orig = new Map(X.invoices.map(i => [i.id, C.invTot(i)])); let mism = 0;
  for (const r of back) { const t = C.invTot({ lines: r.lines.map(l => ({ ...l, start: String(l.start).slice(0, 10), end: String(l.end).slice(0, 10), qty: +l.qty, rate: +l.rate })) }); if (Math.abs(t - orig.get(r.id)) > 0.001) mism++; }
  ok('every invoice total identical after the move', mism === 0, back.length + ' invoices');
  // ---- rules enforced by the database itself ----
  let m = await err(`insert into rental.cars (company_id,id,plate) values ('uni','dup1',$1)`, [X.cars[5].plate.replace('/', ' / ')]);
  ok('duplicate plate rejected (even with spaces)', !!m, m && m.slice(0, 60));
  m = await err(`insert into rental.invoices (company_id,id,no,date) values ('uni','dupinv',$1,'2026-12-01')`, [X.invoices[0].no]); ok('duplicate invoice number rejected', !!m);
  const pinv = X.payments.find(p => p.invoiceId && X.invoices.some(i => i.id === p.invoiceId));
  m = await err(`delete from rental.invoices where company_id='uni' and id=$1`, [pinv.invoiceId]); ok('invoice with a receipt can\'t be deleted', !!m, m && m.slice(0, 60));
  m = await err(`delete from rental.customers where company_id='uni' and id=$1`, [X.contracts[0].customerId]); ok('customer with contracts can\'t be deleted', !!m);
  m = await err(`begin; insert into rental.entries (company_id,id,date,descr) values ('uni','eX','2026-12-20','test'); insert into rental.entry_lines values ('uni','eX',1,'a5203',50,0,null),('uni','eX',2,'a1101',0,30,null); commit;`);
  await db.exec('rollback').catch(() => {}); ok('unbalanced entry rejected', !!m, m && m.slice(0, 50));
  m = await err(`begin; insert into rental.entries (company_id,id,date,descr) values ('uni','eY','2026-12-20','test'); insert into rental.entry_lines values ('uni','eY',1,'a5203',40,0,null),('uni','eY',2,'a1101',0,40,null); commit;`);
  ok('balanced entry accepted', !m, m || ''); m = await err(`insert into rental.entry_lines values ('uni','eY',3,'a52',5,5,null)`); ok('posting to a group account rejected', !!m, m && m.slice(0, 50));
  const openCar = X.contracts.find(k => !k.closed).carId;
  m = await err(`insert into rental.contracts (company_id,id,no,customer_id,car_id,start_at) values ('uni','kx',99999,$1,$2,'2026-12-27')`, [X.customers[0].id, openCar]); ok('second open contract on the same car rejected', !!m);
  // ---- year lock ----
  await db.query(`update rental.settings set lock_to='2025-12-31' where company_id='uni'`);
  const i25 = X.invoices.find(i => String(i.date).startsWith('2025'));
  m = await err(`update rental.invoices set bill_to='x' where company_id='uni' and id=$1`, [i25.id]); ok('2025 invoice locked after closing the year', !!m, m && m.slice(0, 40));
  m = await err(`update rental.invoice_lines set rate=rate+1 where company_id='uni' and invoice_id=$1`, [i25.id]); ok('…and its lines', !!m);
  m = await err(`insert into rental.expenses (company_id,id,date,category,amount) values ('uni','x1','2025-06-01','أخرى',5)`); ok('new 2025 expense rejected', !!m);
  m = await err(`insert into rental.expenses (company_id,id,date,category,amount) values ('uni','x2','2026-12-27','أخرى',5)`); ok('2026 expense accepted', !m, m || '');
  m = await err(`update rental.invoices set date='2025-12-15' where company_id='uni' and id=$1`, [X.invoices.find(i => String(i.date).startsWith('2026')).id]); ok('moving a 2026 invoice into 2025 rejected', !!m);
  await db.query(`update rental.settings set lock_to=null where company_id='uni'`);
  // ---- audit log ----
  await db.query(`update rental.cars set status='صيانة' where company_id='uni' and id=$1`, [X.cars[3].id]);
  const a = (await db.query(`select action, old_row->>'status' o, new_row->>'status' n from rental.audit_log where tbl='cars' and row_id=$1 order by id desc limit 1`, [X.cars[3].id])).rows[0];
  ok('audit log keeps before and after', a && a.action === 'update' && a.n === 'صيانة', a && `${a.o} → ${a.n}`);
  // ---- safe operation: contract + receipt together ----
  const free = X.cars.find(c => !X.contracts.some(k => !k.closed && k.carId === c.id) && !['مباعة', 'سكراب'].includes(c.status));
  const r = (await db.query(`select rental.open_contract('uni', $1::jsonb, 165, 'كي نت') r`, [JSON.stringify({ customer_id: X.customers[1].id, car_id: free.id, start_at: '2026-12-27 10:00', end_at: '2027-12-27 10:00', lease: true, plan: 'شهري', rate: 165 })])).rows[0].r;
  const pk = (await db.query(`select no, advance from rental.payments where contract_id=$1`, [r.id])).rows[0];
  ok('open_contract: contract and receipt in one step, numbered by the server', r.no > 0 && pk && pk.advance === true, `#${r.no}, receipt #${pk && pk.no}, advance=${pk && pk.advance}`);
  m = await err(`select rental.open_contract('uni', $1::jsonb, 50)`, [JSON.stringify({ customer_id: X.customers[1].id, car_id: free.id, start_at: '2026-12-28' })]);
  const pc = +(await db.query(`select count(*)::int n from rental.payments where note like '%' || (select max(no) from rental.contracts)::text`)).rows[0].n;
  ok('failed open_contract leaves nothing half-done', !!m && (await cnt('contracts')) === X.contracts.length + 1);
  // ---- Gemini's three ideas ----
  { const c0 = X.cars.find(c => !['مباعة','سكراب'].includes(c.status) && c.chassis), c1 = X.cars.find(c => c !== c0 && !['مباعة','سكراب'].includes(c.status));
    m = await err(`update rental.cars set chassis=$1 where company_id='uni' and id=$2`, [' ' + String(c0.chassis).toLowerCase(), c1.id]);
    ok('same chassis on two fleet cars is refused (spaces/case ignored)', !!m, m && m.slice(0, 60));
    const v = (await db.query(`select version from rental.cars where company_id='uni' and id=$1`, [c1.id])).rows[0].version;
    m = await err(`update rental.cars set make='A', version=$2 where company_id='uni' and id=$1`, [c1.id, v]); ok('first employee saves with the version he read', !m, m || '');
    m = await err(`update rental.cars set make='B', version=$2 where company_id='uni' and id=$1`, [c1.id, v]); ok('second employee with the old version is refused, not overwriting', !!m && /EDIT_CONFLICT/.test(m), m && m.slice(0, 60));
    const mk = (await db.query(`select make, version from rental.cars where company_id='uni' and id=$1`, [c1.id])).rows[0]; ok('the first save is kept', mk.make === 'A' && mk.version === v + 1, JSON.stringify(mk)); }
  { const D = dryRun(X); ok('dry run on the test data: report, nothing written', D.rowsToWrite > 0 && D.counts.cars === X.cars.length, `active plate dups ${D.duplicatePlatesActive.length}, sold plate dups ${D.duplicatePlatesSold.length}, chassis dups ${D.duplicateChassisActive.length}, no chassis ${D.carsWithoutChassis}`);
    const Y = JSON.parse(JSON.stringify(X)); const a = Y.cars.filter(c => !['مباعة','سكراب'].includes(c.status)); a[1].plate = a[0].plate; a[2].chassis = a[0].chassis;
    const E = dryRun(Y); ok('dry run catches a duplicate plate and chassis before anything moves', !E.ok && E.duplicatePlatesActive.length === 1 && E.duplicateChassisActive.length >= 1); }
  // ---- who sees what (row level security) ----
  const U1 = '11111111-1111-1111-1111-111111111111', U2 = '22222222-2222-2222-2222-222222222222', U3 = '33333333-3333-3333-3333-333333333333';
  await db.query(`insert into rental.members (user_id,company_id,username,role,branch_id) values ($1,'uni','boss','admin','main'),($2,'uni','jahra','employee','b2'),($3,'uni','view','viewer','main')`, [U1, U2, U3]);
  await db.exec(`insert into rental.companies (id,name) values ('other','شركة تانية'); insert into rental.customers (company_id,id,name) values ('other','oc1','عميل شركة تانية');`);
  const as = async (u, sql, p) => { await db.exec(`set role authenticated; set request.jwt.claim.sub = '${u}';`); try { return await db.query(sql, p); } finally { await db.exec(`reset role; reset request.jwt.claim.sub;`); } };
  const asErr = async (u, sql, p) => { try { const r = await as(u, sql, p); return r.affectedRows === 0 ? 'no rows' : null; } catch (e) { return e.message; } };
  const nCars = async u => (await as(u, `select count(*)::int n from rental.cars`)).rows[0].n;
  ok('admin sees all cars', (await nCars(U1)) === X.cars.length + 0, String(await nCars(U1)));
  ok('Jahra employee sees only the Jahra car', (await nCars(U2)) === 1, String(await nCars(U2)));
  ok('another company\'s data is invisible', (await as(U1, `select count(*)::int n from rental.customers where company_id='other'`)).rows[0].n === 0);
  m = await asErr(U3, `insert into rental.expenses (company_id,id,date,category,amount) values ('uni','v1','2026-12-27','أخرى',1)`); ok('viewer can\'t write', !!m);
  m = await asErr(U2, `update rental.cars set status='صيانة' where company_id='uni' and id=$1`, [X.cars[10].id]); ok('employee can\'t change another branch\'s car', !!m, m || '');
  m = await asErr(U2, `update rental.settings set lock_to='2026-06-30' where company_id='uni'`); ok('only the admin can close a year', !!m, m && m.slice(0, 40));
  m = await asErr(U1, `update rental.settings set lock_to='2024-12-31' where company_id='uni'`); ok('admin can close a year', !m, m || '');
  // ---- speed with a big company: 100k extra invoices ----
  const t1 = Date.now(); await db.exec(`insert into rental.invoices (company_id,id,no,date,customer_id,branch_id) select 'uni','big'||g, 100000+g, date '2026-01-01' + (g % 360), '${X.customers[0].id}', case when g%2=0 then 'main' else 'b2' end from generate_series(1,100000) g;`);
  const t2 = Date.now(); const pg = await as(U2, `select id,no,date from rental.invoices order by no desc limit 50 offset 100`); const t3 = Date.now();
  ok('100,000 more invoices: one page for the Jahra employee', pg.rows.length === 50, `insert ${t2 - t1} ms, page ${t3 - t2} ms`);
  // the real company export moves in too (separate database)
  // a real backup can be checked too (never commit one): REAL_EXPORT=path/to/backup.json node test.js
  if (process.env.REAL_EXPORT) { const db2 = new PGlite(); await db2.exec(`create schema auth; create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$; create role authenticated nologin; create role anon nologin;`); await db2.exec(fs.readFileSync(require('path').join(__dirname,'01_schema.sql'), 'utf8'));
    const RX = JSON.parse(fs.readFileSync(process.env.REAL_EXPORT, 'utf8')); const M2 = migrate(RX, 'co1', 'الشركة');
    let e2 = null; try { await db2.exec(M2.sql); } catch (x) { e2 = x.message + ' ' + (x.detail || ''); }
    const DR = dryRun(RX); ok('dry run on the real backup (counts only)', true, `active plate dups ${DR.duplicatePlatesActive.length}, sold plate dups ${DR.duplicatePlatesSold.map(x => x.key).join(' ')}, chassis dups ${DR.duplicateChassisActive.length}, no chassis ${DR.carsWithoutChassis}, receipt no dups: app ${DR.duplicateReceiptNos} / DX ${DR.duplicateReceiptNosDX}`);
    ok('real backup moves in cleanly', !e2, e2 || (M2.count + ' rows' + (M2.warn.length ? '; ' + M2.warn.length + ' notes: ' + M2.warn.slice(0, 3).join(' | ') : ''))); }
  console.log(R.join('\n')); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
} catch (x) { console.log('STOPPED:', String(x.message || x).slice(0, 400), x.where ? String(x.where).slice(0, 300) : ''); process.exit(2); } })();
