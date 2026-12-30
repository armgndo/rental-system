/* RentalCore — the rules and calculations of the rental system, with no screens and no globals.
   Every function takes the data it needs as arguments, so the same code can run in the browser
   today and on a server (Supabase / Node) later. */
(function (root) {
  'use strict';
  /* ---------- numbers & dates ---------- */
  const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
  const r3 = v => Math.round(v * 1000) / 1000;
  const d10 = v => String(v || '').slice(0, 10);
  const dnum = s => { if (!s) return null; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  const ddays = (a, b) => { const x = dnum(a), y = dnum(b); return x == null || y == null ? 0 : Math.max(0, y - x); };
  const mIx = d => +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1;
  const ixM = i => Math.floor(i / 12) + '-' + String(i % 12 + 1).padStart(2, '0');
  const eomD = d => { const x = new Date(+d.slice(0, 4), +d.slice(5, 7), 0); return d.slice(0, 8) + String(x.getDate()).padStart(2, '0'); };
  const daysBetween = (from, to) => { const a = dnum(from), b = dnum(to); return a == null || b == null ? null : Math.round(b - a); };

  const pad = n => String(n).padStart(2, '0');
  const addMonths = (ds, n) => { const [y, m, d] = ds.split('-').map(Number); const t = new Date(y, m - 1 + n, d); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); };
  /* a rental month is always 30 days: a whole calendar month counts 30 whatever its length */
  const mdays = (a, b) => { a = d10(a); b = d10(b); if (!a || !b || b <= a) return 0; let n = 0; for (let i = 0; a < b && i < 600; i++) { const ms = a.slice(0, 7) + '-01', nx = addMonths(ms, 1), e = b < nx ? b : nx; const D = +a.slice(8); n += e === nx ? Math.max(0, 31 - D) : Math.min(30, +e.slice(8) - D); a = e; } return n; };

  /* ---------- invoices ---------- */
  const lineDays = l => l.m30 ? mdays(l.start, l.end) : ddays(l.start, l.end);
  const lineAmt = l => l.mode === 'm' ? num(l.qty) * num(l.rate) : lineDays(l) * num(l.rate);
  const invTot = i => (i.lines || []).reduce((a, l) => a + lineAmt(l), 0);
  const invPaid = (i, payments) => payments.filter(p => p.invoiceId && p.invoiceId === i.id).reduce((a, p) => a + num(p.amount), 0);
  /* open balances bucketed by age: ≤30, 31–60, 61–90, >90 days */
  function arrearsAging(invoices, payments, today) {
    const age = [0, 0, 0, 0]; let total = 0;
    for (const i of invoices) { const b = invTot(i) - invPaid(i, payments); if (b <= 0.005) continue; total += b; const d = daysBetween(d10(i.date), today); age[d <= 30 ? 0 : d <= 60 ? 1 : d <= 90 ? 2 : 3] += b; }
    return { total, age };
  }

  /* ---------- general ledger over a list of entries {d, l:[[account, debit, credit]]} sorted by date ---------- */
  const isPL = t => t === 'rev' || t === 'exp';
  const debitNature = t => t === 'asset' || t === 'exp';
  function ledger(entries, accounts, retainedEarningsId) {
    const byId = new Map(accounts.map(a => [a.id, a])), kids = new Map();
    for (const a of accounts) { const p = a.parent || ''; if (!kids.has(p)) kids.set(p, []); kids.get(p).push(a); }
    for (const v of kids.values()) v.sort((a, b) => String(a.code).localeCompare(String(b.code)));
    const kidsOf = id => kids.get(id) || [];
    const moves = (from, to) => { const m = {}; for (const e of entries) { if (e.d < from) continue; if (e.d > to) break; for (const [a, d, c] of e.l) { const x = m[a] || (m[a] = [0, 0]); x[0] += d; x[1] += c; } } return m; };
    /* balances up to `to`; profit and loss before the start of `to`'s year is carried to retained earnings */
    const netAt = (to, ys) => { const m = {}; ys = ys || to.slice(0, 4) + '-01-01'; for (const e of entries) { if (e.d > to) break; for (const [a, d, c] of e.l) { const t = byId.get(a)?.type, k = isPL(t) && e.d < ys ? retainedEarningsId : a; m[k] = (m[k] || 0) + d - c; } } return m; };
    const net = m => accounts.filter(a => isPL(a.type)).reduce((s, a) => s - (m[a.id] || 0), 0);
    const roll = (id, m) => (m[id] || 0) + kidsOf(id).reduce((s, k) => s + roll(k.id, m), 0);
    const nat = (t, v) => debitNature(t) ? v : -v;
    const balanceSheet = to => { const c = netAt(to), n = net(c), sum = ty => kidsOf('').filter(a => a.type === ty).reduce((s, a) => s + nat(ty, roll(a.id, c)), 0);
      const asset = sum('asset'), liab = sum('liab'), equity = sum('equity'); return { asset, liab, equity, net: n, diff: asset - liab - equity - n }; };
    const trial = (from, to) => { const m = moves(from, to); let dr = 0, cr = 0; for (const [d, c] of Object.values(m)) { dr += d; cr += c; } return { m, dr, cr, balanced: Math.abs(dr - cr) < 0.01 }; };
    return { moves, netAt, net, roll, nat, kidsOf, balanceSheet, trial };
  }
  /* an entry must balance and use posting (leaf) accounts that exist */
  function checkEntry(lines, accounts) {
    const ids = new Set(accounts.map(a => a.id)), parents = new Set(accounts.map(a => a.parent).filter(Boolean));
    let dr = 0, cr = 0; const errors = [];
    for (const [a, d, c] of lines) { if (!ids.has(a)) errors.push('unknown account ' + a); else if (parents.has(a)) errors.push('group account ' + a); dr += num(d); cr += num(c); }
    if (Math.abs(dr - cr) > 0.0005) errors.push('not balanced'); if (!(dr > 0)) errors.push('empty');
    return { ok: !errors.length, errors, dr, cr };
  }

  /* ---------- depreciation (straight line, month-end basis) ----------
     car: {buyPrice, buyDate, life?, salvage?, soldDate?, status}; ownStart: start of a lease-to-own contract, if any */
  function depOf(car, asOf, { lifeYears = 5, ownStart = null, ownNo = '' } = {}) {
    asOf = d10(asOf); const cost = num(car.buyPrice), bd = d10(car.buyDate || ''), life = num(car.life) || lifeYears, sal = num(car.salvage);
    const r = { cost, bd, life, sal, mon: 0, n: 0, acc: 0, book: cost, stop: '', why: '', flag: '' };
    if (!(cost > 0) || !bd) { r.flag = 'ناقص سعر أو تاريخ الشراء'; return r; }
    r.mon = (cost - sal) / (life * 12); let end = asOf;
    if (car.soldDate && d10(car.soldDate) <= end) { end = d10(car.soldDate); r.stop = end; r.why = 'مباعة'; }
    if (ownStart && d10(ownStart) <= end) { end = d10(ownStart); r.stop = end; r.why = 'إيجار تملك — عقد #' + ownNo; }
    if (car.status === 'مباعة' && !car.soldDate && !r.why) r.flag = 'مباعة بدون تاريخ بيع';
    r.n = Math.max(0, Math.min(life * 12, mIx(end) - mIx(bd) + (end === eomD(end) ? 1 : 0))); r.acc = r3(r.mon * r.n); r.book = r3(cost - r.acc); return r;
  }
  /* month → amount to book, using cumulative rounding so the ledger equals the per-car report */
  function depSchedule(results, from = '') {
    const by = {};
    for (const r of results) { if (!r.n) continue; const b = mIx(r.bd); for (let i = 1; i <= r.n; i++) { const m = ixM(b + i - 1); by[m] = (by[m] || 0) + r3(r.mon * i) - r3(r.mon * (i - 1)); } }
    return Object.keys(by).sort().map(m => ({ month: m, date: eomD(m + '-01'), amount: r3(by[m]) })).filter(x => x.amount > 0.0005 && x.date >= from);
  }

  /* ---------- insurance ---------- */
  const insDays = (exp, today) => exp ? daysBetween(today, d10(exp)) : null;
  const insStatus = (exp, today) => { const n = insDays(exp, today); return n == null ? 'none' : n < 0 ? 'expired' : n <= 30 ? 'soon' : n <= 60 ? 'within60' : 'valid'; };

  /* ---------- break-even ---------- */
  function breakEven({ fixedMonthly, variableMonthly, revenueMonthly, rented }) {
    const n = Math.max(1, rented), rentPerCar = revenueMonthly / n, varPerCar = variableMonthly / n, contrib = rentPerCar - varPerCar;
    return { rentPerCar, varPerCar, contrib, cars: contrib > 0 ? fixedMonthly / contrib : Infinity,
      revenue: revenueMonthly > 0 && variableMonthly < revenueMonthly ? fixedMonthly / (1 - variableMonthly / revenueMonthly) : Infinity };
  }


  /* ---------- contracts ----------
     ctx: {now: Date, grace: hours, extraKmDefault, fines, payments, lease: {inv, share} for long-term contracts} */
  const toDate = s => { if (!s) return null; const [a, b] = String(s).split('T'); const [y, m, d] = a.split('-').map(Number); const [h, mi] = (b || '00:00').split(':').map(Number); return new Date(y, m - 1, d, h || 0, mi || 0); };
  const UNIT = { 'يومي': 1, 'أسبوعي': 7, 'شهري': 30 };
  /* days of a rental measured in 30-day months from its start, then the days left over */
  const mspan = (st, d) => { const s = d10(st); let n = 0; while (n < 600 && ddays(s, addMonths(s, n + 1)) <= d) n++; return n * 30 + Math.min(30, d - ddays(s, addMonths(s, n))); };
  function contractCalc(k, ctx) {
    const now = ctx.now || new Date(), fines = (ctx.fines || []).filter(f => f.contractId === k.id && f.charge).reduce((a, f) => a + num(f.amount), 0),
      paidDirect = (ctx.payments || []).filter(p => p.contractId === k.id).reduce((a, p) => a + num(p.amount), 0);
    if (k.lease) { const st = toDate(k.start), en = k.closed ? (toDate(k.returnAt) || now) : now, o = ctx.lease || { inv: 0, share: 0 };
      const days = Math.max(0, Math.ceil((en - st) / 864e5)), total = o.inv + num(k.extras) + num(k.damages) + num(k.fuelCharge) + fines - num(k.discount), paid = paidDirect + o.share;
      return { days, rent: o.inv, kmUsed: k.closed ? Math.max(0, num(k.kmIn) - num(k.kmOut)) : 0, extraKm: 0, extraKmCost: 0, fines, total, paid, bal: total - paid, late: !k.closed && toDate(k.end) < now, lease: 1 }; }
    const st = toDate(k.start), en = toDate(k.closed ? k.returnAt : k.end) || st, hrs = Math.max(0, (en - st) / 36e5 - num(ctx.grace)), days = Math.max(1, Math.ceil(hrs / 24 - 1e-9));
    const rent = k.plan === 'شهري' ? num(k.rate) * mspan(k.start, days) / 30 : num(k.rate) * days / (UNIT[k.plan] || 1);
    const kmUsed = k.closed ? Math.max(0, num(k.kmIn) - num(k.kmOut)) : 0, limit = num(k.kmLimit), extraKm = k.closed && limit > 0 ? Math.max(0, kmUsed - limit * days) : 0;
    const extraKmCost = extraKm * num(k.extraKmPrice ?? ctx.extraKmDefault), total = rent + num(k.extras) + extraKmCost + num(k.damages) + num(k.fuelCharge) + fines - num(k.discount);
    return { days, rent, kmUsed, extraKm, extraKmCost, fines, total, paid: paidDirect, bal: total - paidDirect, late: !k.closed && toDate(k.end) < now };
  }

  /* ---------- automatic journal entries from operations ----------
     db: {invoices, contracts, payments, expenses, fines, journal}; h: {map(key)→account, calc(k), custName(id), payName(p), plate(carId), jCust(j)} */
  function autoEntries(db, h) {
    const out = [], push = (d, src, ref, desc, L) => { const l = L.filter(x => Math.abs(x[1] - x[2]) > .0005); if (l.length && d) out.push({ d: d10(d), src, ref, desc, l, auto: 1 }); }, AR = h.map('ar');
    const ks = new Map(db.contracts.map(k => [k.id, k])), mt = m => h.map('m:' + (m || '')) || h.map('m:');
    db.invoices.forEach(i => { const by = {}; (i.lines || []).forEach(l => { const k = ks.get(l.contractId), a = h.map(/own/.test(k?.leaseType || '') ? 'own' : l.mode === 'm' || !k ? 'long' : k.lease && k.plan === 'شهري' ? 'long' : 'short'); by[a] = (by[a] || 0) + lineAmt(l); });
      push(i.date, 'فاتورة', '#' + i.no, i.billTo || h.custName(i.customerId), [[AR, invTot(i), 0], ...Object.entries(by).map(([a, v]) => [a, 0, v])]); });
    db.contracts.forEach(k => { const n = h.custName(k.customerId);
      if (k.lease) { push(k.start, 'عقد', '#' + k.no, 'إضافات وخصم، ' + n, [[AR, num(k.extras) - num(k.discount), 0], [h.map('disc'), num(k.discount), 0], [h.map('other'), 0, num(k.extras)]]); const x = num(k.damages) + num(k.fuelCharge); push(k.returnAt || k.start, 'عقد', '#' + k.no, 'تلفيات ووقود، ' + n, [[AR, x, 0], [h.map('other'), 0, x]]); }
      else if (k.closed) { const c = h.calc(k), o = c.extraKmCost + num(k.damages) + num(k.fuelCharge); push(k.returnAt || k.end, 'عقد', '#' + k.no, 'إقفال إيجار، ' + n, [[AR, c.total - c.fines, 0], [h.map('disc'), num(k.discount), 0], [h.map('short'), 0, c.rent + num(k.extras)], [h.map('other'), 0, o]]); } });
    db.payments.forEach(p => push(p.date, 'سند قبض', '#' + p.no, h.payName(p) + (p.note ? '، ' + p.note : ''), [[mt(p.method), num(p.amount), 0], [AR, 0, num(p.amount)]]));
    db.expenses.forEach(e => push(e.date, 'مصروف', '', [e.category, e.vendor, h.plate(e.carId), e.note].filter(Boolean).join('، '), [[h.map('e:' + e.category) || h.map('e:أخرى'), num(e.amount), 0], [mt(e.pay || 'نقدي'), 0, num(e.amount)]]));
    db.fines.forEach(f => { const a = num(f.amount), c = f.charge && ks.has(f.contractId); push(f.date, 'مخالفة', h.plate(f.carId) || '', f.violation || '', [[c ? AR : h.map('fineExp'), a, 0], [h.map('finePay'), 0, a]]); if (f.paid) push(f.date, 'مخالفة', h.plate(f.carId) || '', 'سداد للمرور', [[h.map('finePay'), a, 0], [mt('نقدي'), 0, a]]); });
    db.journal.forEach(j => { const a = num(j.amount); push(j.date, 'تسوية عميل', '#' + j.no, h.custName(h.jCust(j)) + (j.note ? '، ' + j.note : ''), j.side === 'cr' ? [[h.map('disc'), a, 0], [AR, 0, a]] : [[AR, a, 0], [h.map('other'), 0, a]]); });
    return out;
  }

  /* ---------- rules the server will enforce too ---------- */
  const normPlate = p => String(p || '').replace(/[\s\u00a0]/g, '').replace(/-/g, '/');
  const plateTaken = (cars, plate, exceptId) => { const n = normPlate(plate); return !!n && cars.some(c => c.id !== exceptId && normPlate(c.plate) === n); };
  /* a document dated on or before the locked date can't be added, changed or deleted */
  const LOCKDATE = { invoices: o => o.date, payments: o => o.date, expenses: o => o.date, fines: o => o.date, entries: o => o.date, journal: o => o.date, contracts: o => o.closed ? (o.returnAt || o.end) : '' };
  const isLocked = (col, doc, lockTo) => { if (!lockTo || !doc) return false; const f = LOCKDATE[col]; const d = f && d10(f(doc) || ''); return !!d && d <= lockTo; };

  const API = { num, r3, d10, dnum, ddays, addMonths, mdays, lineDays, mIx, ixM, eomD, daysBetween, lineAmt, invTot, invPaid, arrearsAging, isPL, debitNature, ledger, checkEntry, depOf, depSchedule, insDays, insStatus, breakEven, toDate, mspan, contractCalc, autoEntries, normPlate, plateTaken, isLocked, version: '1.1.0' };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.RentalCore = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
