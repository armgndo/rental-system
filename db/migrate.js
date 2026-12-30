/* Turns a full export of the app (the JSON from «نسخة احتياطية») into SQL for the relational schema.
   node migrate.js export.json COMPANY_ID "Company name" > data.sql      — nothing is changed in the export */
const fs = require('fs');
const q = v => v === null || v === undefined || v === '' ? 'null' : typeof v === 'number' ? (isFinite(v) ? String(v) : 'null') : typeof v === 'boolean' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const j = o => q(JSON.stringify(o || {})) + '::jsonb';
const n = v => { const x = parseFloat(v); return isFinite(x) ? x : null; };
const d = v => { const s = String(v || '').slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null; };
const ts = v => { const s = String(v || ''); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.replace('T', ' ').slice(0, 16) : null; };
const omit = (o, ks) => Object.fromEntries(Object.entries(o).filter(([k]) => !ks.includes(k)));
function migrate(X, co, coName) {
  const out = [], warn = [], ins = (t, cols, vals) => out.push(`insert into rental.${t} (${cols.join(',')}) values (${vals.join(',')});`);
  const S = X.settings || {}, br = b => b || 'main';
  ins('companies', ['id', 'name'], [q(co), q(coName || S.company || co)]);
  const branches = (S.branches && S.branches.length ? S.branches : [{ id: 'main', name: 'الفرع الرئيسي' }]);
  if (!branches.some(b => b.id === 'main')) branches.unshift({ id: 'main', name: 'الفرع الرئيسي' });
  for (const b of branches) ins('branches', ['company_id', 'id', 'name', 'code', 'extra'], [q(co), q(b.id), q(b.name), q(b.code), j(omit(b, ['id', 'name', 'code']))]);
  ins('settings', ['company_id', 'data', 'lock_to'], [q(co), j(omit(S, ['users', 'branches'])), q(d(S.lockTo))]);
  // accounts: parents first
  const A = X.accounts || [], done = new Set(); let guard = 0;
  while (done.size < A.length && guard++ < 20) for (const a of A) if (!done.has(a.id) && (!a.parent || done.has(a.parent))) { ins('accounts', ['company_id', 'id', 'code', 'name', 'type', 'parent_id'], [q(co), q(a.id), q(a.code), q(a.name), q(a.type), q(a.parent || null)]); done.add(a.id); }
  const cu = new Set((X.customers || []).map(c => c.id)), cars = new Set((X.cars || []).map(c => c.id));
  for (const c of X.customers || []) ins('customers', ['company_id', 'id', 'name', 'phone', 'civil_id', 'extra'], [q(co), q(c.id), q(c.name || '—'), q(c.phone), q(c.civilId), j(omit(c, ['id', 'name', 'phone', 'civilId']))]);
  for (const c of X.cars || []) ins('cars', ['company_id', 'id', 'plate', 'chassis', 'branch_id', 'make', 'model', 'year', 'status', 'buy_price', 'buy_date', 'sold_date', 'ins_type', 'ins_exp', 'extra'],
    [q(co), q(c.id), q(c.plate || c.id), q(c.chassis || null), q(br(c.branch)), q(c.make), q(c.model), q(parseInt(c.year) || null), q(c.status || 'متاحة'), q(n(c.buyPrice)), q(d(c.buyDate)), q(d(c.soldDate)), q(['شامل', 'ضد الغير'].includes(c.insType) ? c.insType : null), q(d(c.insExp)),
     j(omit(c, ['id', 'plate', 'chassis', 'branch', 'make', 'model', 'year', 'status', 'buyPrice', 'buyDate', 'soldDate', 'insType', 'insExp']))]);
  const ks = new Set();
  for (const k of X.contracts || []) { if (!cu.has(k.customerId) || !cars.has(k.carId)) { warn.push(`عقد #${k.no}: عميل أو سيارة مش موجودين`); continue; } ks.add(k.id);
    ins('contracts', ['company_id', 'id', 'no', 'customer_id', 'car_id', 'branch_id', 'start_at', 'end_at', 'return_at', 'closed', 'lease', 'lease_type', 'plan', 'rate', 'extras', 'discount', 'damages', 'fuel_charge', 'km_out', 'km_in', 'created_by', 'extra'],
      [q(co), q(k.id), q(n(k.no)), q(k.customerId), q(k.carId), q(br(k.branch)), q(ts(k.start)), q(ts(k.end)), q(ts(k.returnAt)), q(!!k.closed), q(!!k.lease), q(k.leaseType), q(k.plan), q(n(k.rate) || 0), q(n(k.extras) || 0), q(n(k.discount) || 0), q(n(k.damages) || 0), q(n(k.fuelCharge) || 0), q(parseInt(k.kmOut) || null), q(parseInt(k.kmIn) || null), q(k.by),
       j(omit(k, ['id', 'no', 'customerId', 'carId', 'branch', 'start', 'end', 'returnAt', 'closed', 'lease', 'leaseType', 'plan', 'rate', 'extras', 'discount', 'damages', 'fuelCharge', 'kmOut', 'kmIn', 'by']))]); }
  const invs = new Set();
  for (const i of X.invoices || []) { invs.add(i.id);
    ins('invoices', ['company_id', 'id', 'no', 'date', 'customer_id', 'bill_to', 'branch_id', 'extra'], [q(co), q(i.id), q(n(i.no)), q(d(i.date)), q(cu.has(i.customerId) ? i.customerId : null), q(i.billTo), q(br(i.branch)), j(omit(i, ['id', 'no', 'date', 'customerId', 'billTo', 'branch', 'lines']))]);
    (i.lines || []).forEach((l, x) => ins('invoice_lines', ['company_id', 'invoice_id', 'line_no', 'contract_id', 'car_id', 'mode', 'start_d', 'end_d', 'qty', 'rate', 'm30', 'descr', 'extra'],
      [q(co), q(i.id), q(x + 1), q(l.contractId), q(l.carId), q(l.mode === 'm' ? 'm' : 'd'), q(d(l.start)), q(d(l.end)), q(n(l.qty) ?? 1), q(n(l.rate) || 0), q(!!l.m30), q(l.desc), j(omit(l, ['contractId', 'carId', 'mode', 'start', 'end', 'qty', 'rate', 'm30', 'desc']))])); }
  for (const p of X.payments || []) { const iv = invs.has(p.invoiceId) ? p.invoiceId : null, kc = ks.has(p.contractId) ? p.contractId : null; if (p.contractId && !kc) warn.push(`سند #${p.no}: العقد مش موجود`);
    ins('payments', ['company_id', 'id', 'no', 'series', 'date', 'amount', 'method', 'ref', 'customer_id', 'contract_id', 'invoice_id', 'advance', 'branch_id', 'note', 'extra'],
      [q(co), q(p.id), q(n(p.no)), (p.src === 'DriveXpress' ? "'DX'" : "''"), q(d(p.date)), q(n(p.amount) || 0), q(p.method), q(p.ref), q(cu.has(p.customerId) ? p.customerId : null), q(kc), q(iv), q(!!p.advance), q(br(p.branch)), q(p.note), j(omit(p, ['id', 'no', 'date', 'amount', 'method', 'ref', 'customerId', 'contractId', 'invoiceId', 'advance', 'branch', 'note']))]); }
  for (const e of X.expenses || []) ins('expenses', ['company_id', 'id', 'date', 'category', 'amount', 'pay', 'car_id', 'branch_id', 'note', 'extra'], [q(co), q(e.id), q(d(e.date)), q(e.category || 'أخرى'), q(Math.abs(n(e.amount) || 0)), q(e.pay), q(e.carId), q(br(e.branch)), q(e.note), j(omit(e, ['id', 'date', 'category', 'amount', 'pay', 'carId', 'branch', 'note']))]);
  for (const f of X.fines || []) ins('fines', ['company_id', 'id', 'date', 'car_id', 'contract_id', 'amount', 'charge', 'paid', 'branch_id', 'extra'], [q(co), q(f.id), q(d(f.date)), q(f.carId), q(f.contractId), q(n(f.amount) || 0), q(!!f.charge), q(!!f.paid), q(br(f.branch)), j(omit(f, ['id', 'date', 'carId', 'contractId', 'amount', 'charge', 'paid', 'branch']))]);
  for (const x of X.journal || []) ins('journal', ['company_id', 'id', 'no', 'date', 'side', 'customer_id', 'contract_id', 'amount', 'branch_id', 'note', 'extra'], [q(co), q(x.id), q(n(x.no)), q(d(x.date)), q(x.side === 'cr' ? 'cr' : 'dr'), q(x.customerId), q(x.contractId), q(n(x.amount) || 0), q(br(x.branch)), q(x.note), j(omit(x, ['id', 'no', 'date', 'side', 'customerId', 'contractId', 'amount', 'branch', 'note']))]);
  for (const m of X.moves || []) ins('moves', ['company_id', 'id', 'date', 'car_id', 'kind', 'to_branch', 'from_branch', 'branch_id', 'extra'], [q(co), q(m.id), q(d(m.date)), q(m.carId), q(m.kind), q(m.toBr), q(m.fromBr), q(br(m.branch)), j(omit(m, ['id', 'date', 'carId', 'kind', 'toBr', 'fromBr', 'branch']))]);
  for (const c of X.cases || []) ins('cases', ['company_id', 'id', 'contract_id', 'state', 'amount', 'branch_id', 'extra'], [q(co), q(c.id), q(c.contractId), q(c.state), q(n(c.amount)), q(br(c.branch)), j(omit(c, ['id', 'contractId', 'state', 'amount', 'branch']))]);
  for (const x of X.notes || []) ins('notes', ['company_id', 'id', 'customer_id', 'date', 'done', 'branch_id', 'extra'], [q(co), q(x.id), q(x.customerId), q(d(x.date)), q(!!x.done), q(br(x.branch)), j(omit(x, ['id', 'customerId', 'date', 'done', 'branch']))]);
  for (const e of X.entries || []) { ins('entries', ['company_id', 'id', 'no', 'date', 'kind', 'descr'], [q(co), q(e.id), q(n(e.no)), q(d(e.date)), q(e.kind), q(e.desc)]);
    (e.lines || []).forEach((l, x) => ins('entry_lines', ['company_id', 'entry_id', 'line_no', 'account_id', 'dr', 'cr', 'note'], [q(co), q(e.id), q(x + 1), q(l.a), q(n(l.dr) || 0), q(n(l.cr) || 0), q(l.n)])); }
  for (const col of Object.keys(X)) if (!['settings', 'accounts', 'customers', 'cars', 'contracts', 'invoices', 'payments', 'expenses', 'fines', 'journal', 'moves', 'cases', 'notes', 'entries', 'replaceAll', 'exported'].includes(col) && Array.isArray(X[col]))
    for (const o of X[col]) ins('docs', ['company_id', 'col', 'id', 'data'], [q(co), q(col), q(o.id), j(o)]);
  return { sql: 'begin;\nset constraints all deferred;\n' + out.join('\n') + '\ncommit;\n', count: out.length, warn };
}
// look before moving: nothing is written, the report says what would happen
function dryRun(X) {
  const sold = s => ['مباعة', 'سكراب'].includes(s), nz = v => String(v || '').replace(/[\s\u00a0]/g, '').toUpperCase();
  const np = v => nz(v).replace(/[-—]/g, '/'), dup = (arr, key) => { const m = new Map(); for (const x of arr) { const k = key(x); if (!k) continue; m.set(k, (m.get(k) || []).concat(x.id)); } return [...m].filter(([, v]) => v.length > 1).map(([k, ids]) => ({ key: k, ids })); };
  const cars = X.cars || [], active = cars.filter(c => !sold(c.status));
  const r = migrate(X, 'dry', 'dry');
  const pays = (X.payments || []).filter(p => p.src !== 'DriveXpress');
  return {
    counts: Object.fromEntries(['customers', 'cars', 'contracts', 'invoices', 'payments', 'expenses', 'fines', 'cases', 'journal', 'moves'].map(k => [k, (X[k] || []).length])),
    duplicatePlatesActive: dup(active, c => np(c.plate)),
    duplicatePlatesSold: dup(cars.filter(c => sold(c.status)), c => np(c.plate)),
    duplicateChassisActive: dup(active, c => nz(c.chassis)),
    carsWithoutChassis: cars.filter(c => !nz(c.chassis)).length,
    duplicateReceiptNos: dup(pays, p => p.no && String(p.no)).length, duplicateReceiptNosDX: dup((X.payments || []).filter(p => p.src === 'DriveXpress'), p => p.no && String(p.no)).length,
    notes: r.warn, rowsToWrite: r.count,
    ok: !dup(active, c => np(c.plate)).length && !dup(active, c => nz(c.chassis)).length };
}
module.exports = { migrate, dryRun };
if (require.main === module && process.argv[2] === '--dry') { console.log(JSON.stringify(dryRun(JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))), null, 1)); } else if (require.main === module) { const [f, co, name] = process.argv.slice(2); const r = migrate(JSON.parse(fs.readFileSync(f, 'utf8')), co || 'co1', name); process.stdout.write(r.sql); console.error(r.count + ' rows', r.warn.length ? '\n' + r.warn.join('\n') : ''); }
