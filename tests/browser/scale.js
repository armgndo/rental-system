// make the test data N times bigger (older copies, closed contracts), written straight into the local database
const { Client } = require('pg'), X = require(process.env.DATA || require('path').join(__dirname,'..','fixtures','sample.json')), N = +process.argv[2] || 10;
const shift = (v, k) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) ? String(+v.slice(0, 4) - k).padStart(4, '0') + v.slice(4) : v;
const deep = (o, k) => Array.isArray(o) ? o.map(x => deep(x, k)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([a, b]) => [a, deep(b, k)])) : shift(o, k);
(async () => {
  const c = new Client({ host: '/tmp', port: 54329, user: 'postgres', password: 'pw', database: 't3' }); await c.connect();
  const uid = (await c.query("select user_id from rental.members where role='admin' limit 1")).rows[0].user_id;
  await c.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: 'authenticated' })]);
  const idm = (id, k) => id ? id + '_k' + k : id, t0 = Date.now(); let total = 0;
  for (let k = 1; k < N; k++) {
    const m = (o, f) => ({ ...o, ...f });
    const out = {
      customers: X.customers.map(o => m(deep(o, k), { id: idm(o.id, k), name: o.name + ' ' + k })),
      contracts: X.contracts.map(o => { const d = deep(o, k); return m(d, { id: idm(o.id, k), no: (o.no || 0) + k * 100000, customerId: idm(o.customerId, k), closed: true, returnAt: d.returnAt || d.end }) }),
      invoices: X.invoices.map(o => { const d = deep(o, k); return m(d, { id: idm(o.id, k), no: (o.no || 0) + k * 100000, customerId: idm(o.customerId, k), lines: (d.lines || []).map(l => ({ ...l, contractId: idm(l.contractId, k) })) }) }),
      payments: X.payments.map(o => m(deep(o, k), { id: idm(o.id, k), no: (o.no || 0) + k * 100000, customerId: idm(o.customerId, k), contractId: idm(o.contractId, k), invoiceId: idm(o.invoiceId, k) })),
      expenses: X.expenses.map(o => m(deep(o, k), { id: idm(o.id, k) })),
      fines: X.fines.map(o => m(deep(o, k), { id: idm(o.id, k), contractId: idm(o.contractId, k) })),
      journal: X.journal.map(o => m(deep(o, k), { id: idm(o.id, k), no: (o.no || 0) + k * 100000, customerId: idm(o.customerId, k), contractId: idm(o.contractId, k) })),
      entries: X.entries.map(o => m(deep(o, k), { id: idm(o.id, k), no: (o.no || 0) + k * 100000 })),
      notes: (X.notes || []).map(o => m(deep(o, k), { id: idm(o.id, k), customerId: idm(o.customerId, k) })),
    };
    for (const [col, arr] of Object.entries(out)) for (let i = 0; i < arr.length; i += 500) { await c.query('select rental.put_docs($1, $2)', [col, JSON.stringify(arr.slice(i, i + 500))]); total += Math.min(500, arr.length - i); }
    process.stdout.write(`copy ${k}/${N - 1}: ${total} rows, ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
  }
  const r = await c.query("select (select count(*) from rental.contracts) k, (select count(*) from rental.invoices) i, (select count(*) from rental.payments) p, (select count(*) from rental.customers) cu, (select pg_size_pretty(pg_database_size('t3'))) size");
  console.log(r.rows[0]); await c.end();
})().catch(e => { console.error('ERR', e.message, e.where || ''); process.exit(1) });
