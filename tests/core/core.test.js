/* node core.test.js — checks RentalCore against numbers captured from the running app (golden.json) */
const C = require('../../app/core/core.js'), G = require('./golden.json'), D = require('./data.json');
let pass = 0, fail = 0; const bad = [];
const eq = (name, a, b, tol = 0.0015) => { const ok = (a == null && b == null) || (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= tol : JSON.stringify(a) === JSON.stringify(b)); ok ? pass++ : (fail++, bad.push(name + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b))); };
const T = G.today;
/* invoices */
const inv = new Map(D.invoices.map(i => [i.id, i]));
for (const [id, tot, paid] of G.inv) { const i = inv.get(id); if (!i) continue; eq('invTot ' + id, C.r3(C.invTot(i)), tot); eq('invPaid ' + id, C.r3(C.invPaid(i, D.payments)), paid); }
/* ledger */
const L = C.ledger(G.gl, G.accounts, G.re);
for (const y of [2024, 2025, 2026]) {
  const to = y === 2026 ? T : y + '-12-31', m = L.moves(y + '-01-01', to);
  for (const [k, [d, c]] of Object.entries(G.trial[y])) { eq(`moves ${y} ${k} dr`, C.r3(m[k]?.[0] || 0), d); eq(`moves ${y} ${k} cr`, C.r3(m[k]?.[1] || 0), c); }
  const n = L.netAt(to); for (const [k, v] of Object.entries(G.nets[y])) eq(`netAt ${y} ${k}`, C.r3(n[k] || 0), v);
  const bs = L.balanceSheet(to); for (const k of ['asset', 'liab', 'equity', 'net']) eq(`sheet ${y} ${k}`, C.r3(bs[k]), G.sheets[y][k]);
  eq(`sheet ${y} balanced`, Math.abs(bs.diff) < 0.01, true); eq(`trial ${y} balanced`, L.trial(y + '-01-01', to).balanced, true);
}
/* depreciation */
const own = c => D.contracts.filter(k => k.carId === c.id && /own/.test(k.leaseType || '') && k.start).sort((a, b) => String(a.start).localeCompare(String(b.start)))[0];
const cars = new Map(D.cars.map(c => [c.id, c]));
for (const [asOf, rows] of Object.entries(G.dep)) for (const [id, n, acc, book, mon, why, flag] of rows) {
  const c = cars.get(id); if (!c) continue; const k = own(c); const r = C.depOf(c, asOf, { lifeYears: G.depLife, ownStart: k?.start, ownNo: k?.no });
  eq(`dep ${asOf} ${id} n`, r.n, n); eq(`dep ${asOf} ${id} acc`, r.acc, acc); eq(`dep ${asOf} ${id} book`, r.book, book); eq(`dep ${asOf} ${id} mon`, r.mon, mon, 1e-9); eq(`dep ${asOf} ${id} why`, r.why ? 1 : 0, why); eq(`dep ${asOf} ${id} flag`, r.flag ? 1 : 0, flag);
}
/* the monthly depreciation entries in the ledger equal the schedule */
const sched = C.depSchedule(D.cars.map(c => { const k = own(c); return C.depOf(c, T, { lifeYears: G.depLife, ownStart: k?.start, ownNo: k?.no }); }), G.accStart || '');
const glDep = G.gl.filter(e => e.src === 'إهلاك'); eq('dep entries count', sched.length, glDep.length);
sched.forEach((s, i) => { eq('dep entry date ' + s.month, s.date, glDep[i]?.d); eq('dep entry amount ' + s.month, s.amount, glDep[i]?.l[0][1]); });
/* insurance */
for (const [id, days] of G.ins) { const c = cars.get(id); if (c) eq('insDays ' + id, C.insDays(c.insExp, T), days); }
/* arrears & break-even (vs the performance screen) */
const ag = C.arrearsAging(D.invoices, D.payments, T); eq('arrears total', C.r3(ag.total), G.perf.arr, 0.01); ag.age.forEach((v, i) => eq('aging ' + i, C.r3(v), G.perf.age[i], 0.01));
const fleet = D.cars.filter(c => !['مباعة', 'سكراب'].includes(c.status)), rented = fleet.filter(c => D.contracts.some(k => !k.closed && k.carId === c.id)).length;
const be = C.breakEven({ fixedMonthly: G.perf.fix, variableMonthly: G.perf.varM, revenueMonthly: G.perf.revM, rented });
eq('break-even cars', be.cars === Infinity ? null : +be.cars.toFixed(4), G.perf.beCars, 0.001); eq('break-even revenue', be.revenue === Infinity ? null : C.r3(be.revenue), G.perf.beRev, 0.01);
/* rules */
eq('entry balanced ok', C.checkEntry([['a5203', 40, 0], ['a1101', 0, 40]], G.accounts).ok, true);
eq('entry unbalanced rejected', C.checkEntry([['a5203', 50, 0], ['a1101', 0, 30]], G.accounts).ok, false);
eq('entry on group account rejected', C.checkEntry([['a52', 10, 0], ['a1101', 0, 10]], G.accounts).ok, false);
/* ---- 1.1: contracts (short-term), automatic entries, rules ---- */
{ const now = new Date(+G.today.slice(0, 4), +G.today.slice(5, 7) - 1, +G.today.slice(8, 10), 12); let n = 0;
  for (const [id, total, paid, bal, days, rent] of G.kc) { const k = D.contracts.find(x => x.id === id); if (!k || k.lease) continue; n++;
    const c = C.contractCalc(k, { now, grace: 0, fines: D.fines, payments: D.payments }); eq('calc total ' + id, C.r3(c.total), total); eq('calc paid ' + id, C.r3(c.paid), paid); eq('calc days ' + id, c.days, days); eq('calc rent ' + id, C.r3(c.rent), rent); }
  eq('short contracts tested', n > 0, true); }
eq('plate taken', C.plateTaken([{ id: 'a', plate: '80 / 70739' }], '80/70739'), true);
eq('plate free for itself', C.plateTaken([{ id: 'a', plate: '80/70739' }], '80/70739', 'a'), false);
eq('plate dash = slash', C.plateTaken([{ id: 'a', plate: '80-70739' }], '80/70739'), true);
eq('locked invoice', C.isLocked('invoices', { date: '2025-06-01' }, '2025-12-31'), true);
eq('open year invoice', C.isLocked('invoices', { date: '2026-01-01' }, '2025-12-31'), false);
eq('open contract never locked', C.isLocked('contracts', { start: '2024-01-01', closed: false }, '2025-12-31'), false);
eq('closed contract locked by return date', C.isLocked('contracts', { start: '2024-01-01', closed: true, returnAt: '2025-03-01T10:00' }, '2025-12-31'), true);
{ const acc = new Map(G.accounts.map(a => [a.id, a])); const map = k => ({ ar: 'a1105', short: 'a4101', long: 'a4102', own: 'a4103', disc: 'a4901', other: 'a4201', 'm:': 'a1101', 'm:نقدي': 'a1101', fineExp: 'a5108', finePay: 'a2105', 'e:أخرى': 'a5203' })[k] || (k.startsWith('m:') ? 'a1102' : k.startsWith('e:') ? 'a5203' : '');
  const E = C.autoEntries({ invoices: D.invoices, contracts: D.contracts, payments: D.payments, expenses: D.expenses, fines: D.fines, journal: D.journal }, { map, calc: k => C.contractCalc(k, { now: new Date(), fines: D.fines, payments: D.payments, lease: { inv: 0, share: 0 } }), custName: () => '', payName: () => '', plate: () => '', jCust: j => j.customerId });
  eq('auto entries produced', E.length > 2000, true); eq('every auto entry balanced', E.every(e => Math.abs(e.l.reduce((s, x) => s + x[1] - x[2], 0)) < 0.001), true); }
console.log(`RentalCore ${C.version}: ${pass} passed, ${fail} failed`); if (fail) { console.log(bad.slice(0, 25).join('\n')); process.exit(1); }
