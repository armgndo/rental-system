/* ================= Universal brand look + admin journal entries (قيود) ================= */
document.head.insertAdjacentHTML('beforeend',`<style id="brandCss">
:root{--nv:#1f2f57;--nv2:#2b3f74;--nvp:light-dark(#1f2f57,#4767b8);--nvs:light-dark(#e9edf6,#18223d)}
aside.rail{background:linear-gradient(180deg,#1f2f57 0%,#172443 100%);color:#eef2fa}
aside.rail .nav a{color:#d3dbee}aside.rail .nav a:hover{background:rgba(255,255,255,.09)}
aside.rail .nav a.on{background:#fff;color:#1f2f57;box-shadow:0 2px 8px rgba(0,0,0,.18)}
body .btn.p{background:var(--nvp);border-color:var(--nvp);color:#fff}
.top h1{color:light-dark(#1f2f57,#e9efec)}
.brand{align-items:center}.brand .ulogo{width:44px;height:44px;border-radius:50%;background:#fff;padding:2px;flex:none;object-fit:contain;box-shadow:0 0 0 2px rgba(255,255,255,.25)}
.brand b{font:800 19px Cairo,sans-serif;letter-spacing:.01em}.brand small{color:#aebbe0}
.kpi{border-top:3px solid var(--nvp);box-shadow:0 1px 2px rgba(31,47,87,.06)}
.kpi.warn{border-top-color:var(--r)}
.hero{display:flex;align-items:center;gap:18px;background:linear-gradient(120deg,#1f2f57 0%,#2b3f74 60%,#3a5294 100%);color:#fff;border-radius:18px;padding:18px 22px;margin-bottom:18px;position:relative;overflow:hidden}
.hero::after{content:"";position:absolute;inset-inline-end:-60px;top:-60px;width:220px;height:220px;border-radius:50%;border:28px solid rgba(255,255,255,.06)}
.hero img{width:78px;height:78px;border-radius:50%;background:#fff;padding:3px;flex:none}
.hero h2{margin:0;font:800 clamp(19px,2.6vw,26px) Cairo,sans-serif}
.hero p{margin:2px 0 0;color:#c9d3ee;font-size:14px}
.hero .hs{margin-inline-start:auto;display:flex;gap:10px;flex-wrap:wrap;z-index:1}
.hero .hs div{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:8px 14px;min-width:92px}
.hero .hs span{display:block;font-size:12px;color:#c9d3ee}.hero .hs b{font:800 20px Cairo,sans-serif}
.board{background:var(--nvs)}
.pill.j-dr{background:var(--rs);color:var(--r)}.pill.j-cr{background:var(--gs);color:var(--g)}
@media(max-width:760px){.hero{flex-wrap:wrap;padding:14px 16px;gap:12px}.hero img{width:58px;height:58px}.hero .hs{margin:0;width:100%}.hero .hs div{flex:1;min-width:0}.brand .ulogo{width:36px;height:36px}}
@media print{.hero{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style>`);
(function(){const b=document.querySelector('.brand');if(b)b.innerHTML=`<img class="ulogo" src="${LOGO}" alt=""><div><b>يونيفرسال</b><small>لتأجير السيارات · درايف برو</small></div>`})();
function hero(){const n=D.cars.length,cu=D.customers.length,k=D.contracts.filter(x=>!x.closed).length;
  const d=new Date().toLocaleDateString(LANG==='en'?'en-GB':'ar-KW',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
  return `<div class="hero"><img src="${LOGO}" alt=""><div style="z-index:1"><h2>${esc(S.company||'يونيفرسال لتأجير السيارات')}</h2><p>Universal Car Rental · ${esc(d)}</p></div><div class="hs"><div><span>السيارات</span><b class="num">${n}</b></div><div><span>العملاء</span><b class="num">${cu}</b></div><div><span>عقود مفتوحة</span><b class="num">${k}</b></div></div></div>`}

/* ---- journal entries: admin-only manual debit / credit on a customer (optionally a contract) ---- */
const JSIDE=[['dr','مدين — يزيد المستحق على العميل'],['cr','دائن — يخفّض المستحق (خصم / تسوية)']];
SCHEMA.journal={one:'قيد',f:[['date','التاريخ',{t:'date',req:1,def:today}],['side','نوع القيد',{o:()=>JSIDE,req:1}],
  ['customerId','العميل',{o:()=>D.customers.slice().sort((a,b)=>String(a.name).localeCompare(b.name,'ar')).map(c=>[c.id,c.name]),req:1}],
  ['contractId','العقد / السيارة (اختياري)',{o:()=>D.contracts.slice().sort((a,b)=>b.no-a.no).map(k=>[k.id,kLabel(k)])}],
  ['amount','المبلغ',{t:'money',req:1}],['note','البيان',{w:1,req:1}]]};
const jAmt=j=>num(j.amount)*(j.side==='cr'?-1:1);
const jCust=j=>j.customerId||byId('contracts',j.contractId)?.customerId||'';
function journalLI(x){const kids=new Map(D.contracts.map(k=>[k.id,k]));
  (D.journal||[]).forEach(j=>{const a=num(j.amount);if(!a)return;const k=kids.get(j.contractId);
    if(k&&k.lease){const o=x.k[k.id]||(x.k[k.id]={inv:0,share:0});if(j.side==='cr')o.share+=a;else o.inv+=a}
    else{const c=jCust(j);x.unl[c]=(x.unl[c]||0)+jAmt(j);if(j.side!=='cr')x.unlT[c]=(x.unlT[c]||0)+a;else x.unlT[c]=(x.unlT[c]||0)}})}
const _LI0=LI;LI=function(){if(LIX)return LIX;const x=_LI0();journalLI(x);return LIX=x};
R.journal=function(){const m=Q.jm||'';
  const list=(D.journal||[]).filter(j=>{const cu=byId('customers',jCust(j)),k=byId('contracts',j.contractId);return (!m||ym(j.date)===m)&&match(j.no,cu?.name,k?.no,j.note,j.by)}).sort((a,b)=>String(b.date).localeCompare(a.date)||num(b.no)-num(a.no));
  const dr=list.filter(j=>j.side!=='cr').reduce((a,j)=>a+num(j.amount),0),cr=list.filter(j=>j.side==='cr').reduce((a,j)=>a+num(j.amount),0);
  return top('القيود والتسويات',isAdmin()?`<button class="btn p" data-a="newjournal">+ قيد</button>`:'')+
  `<p class="muted small" style="margin-top:-8px">القيد المدين يزيد المستحق على العميل (رصيد افتتاحي، رسوم، تعويض)، والقيد الدائن يخفّضه (خصم، إعفاء، تسوية). إذا اخترت عقداً يُحسب على سيارة العقد في المتأخرات، وإلا يُحسب على العميل إجمالاً. إضافة القيود وتعديلها لمدير النظام فقط.</p>`+
  search('بحث باسم العميل أو البيان…',`<input type="month" id="jm" value="${esc(m)}" style="min-height:44px;border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--card)"><span class="muted">مدين: <b>${M(dr)}</b> · دائن: <b>${M(cr)}</b></span>`)+
  table(['رقم','التاريخ','النوع','العميل','العقد / السيارة','البيان','المبلغ','بواسطة',''],list.map(j=>{const cu=byId('customers',jCust(j)),k=byId('contracts',j.contractId),car=k&&byId('cars',k.carId);
    return `<tr><td class="num">${esc(j.no)}</td><td class="num">${fmtD(j.date)}</td><td><span class="pill j-${j.side==='cr'?'cr':'dr'}">${j.side==='cr'?'دائن':'مدين'}</span></td><td>${esc(cu?.name)}</td><td>${k?'عقد <span class="num">#'+esc(k.no)+'</span> <span class="muted small num">'+esc(car?.plate||'')+'</span>':'<span class="muted">على العميل</span>'}</td><td>${esc(j.note)}</td><td class="r"><b>${M(j.amount)}</b></td><td class="muted small">${esc(j.by||'')}</td><td><div class="acts">${A('editjournal',j.id,'تعديل')}${A('deljournal',j.id,'حذف','d')}</div></td></tr>`}),'لا توجد قيود.')};
/* the customer file: add vouchers + journal sections with edit buttons, and admin quick-add */
const _custFile0=custFile;custFile=function(id){_custFile0(id);const db=dlg.querySelector('.db');if(!db)return;
  const ps=D.payments.filter(p=>byId('contracts',p.contractId)?.customerId===id||byId('invoices',p.invoiceId)?.customerId===id).sort((a,b)=>String(b.date).localeCompare(a.date));
  const js=(D.journal||[]).filter(j=>jCust(j)===id).sort((a,b)=>String(b.date).localeCompare(a.date));
  db.querySelector('#err')?.insertAdjacentHTML('beforebegin',`<h3 style="margin:16px 0 6px">سندات القبض</h3>${table(['رقم','التاريخ','البيان','المبلغ',''],ps.map(p=>`<tr><td class="num">${esc(p.no)}</td><td class="num">${fmtD(p.date)}</td><td>${esc(p.note||p.method||'')}</td><td class="r">${M(p.amount)}</td><td><div class="acts">${A('editpayments',p.id,'تعديل')}${A('delpayments',p.id,'حذف','d')}</div></td></tr>`),'لا توجد سندات.')}
  <h3 style="margin:16px 0 6px">القيود والتسويات</h3>${table(['رقم','التاريخ','النوع','البيان','المبلغ',''],js.map(j=>`<tr><td class="num">${esc(j.no)}</td><td class="num">${fmtD(j.date)}</td><td><span class="pill j-${j.side==='cr'?'cr':'dr'}">${j.side==='cr'?'دائن':'مدين'}</span></td><td>${esc(j.note)}</td><td class="r">${M(j.amount)}</td><td><div class="acts">${A('editjournal',j.id,'تعديل')}${A('deljournal',j.id,'حذف','d')}</div></td></tr>`),'لا توجد قيود.')}`);
  const f=dlg.querySelector('.df');if(f&&canWrite&&isAdmin())f.insertAdjacentHTML('afterbegin',`<button class="btn p" data-a="jFor" data-id="${esc(id)}">+ قيد على العميل</button><button class="btn" data-a="pFor" data-id="${esc(id)}">+ سند قبض</button>`);dlg.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a,b.dataset.id))};
EXTRA.jFor=id=>{edit('journal',null);const s=$('#f_customerId');if(s)s.value=id;const k=$('#f_contractId');if(k){[...k.options].forEach(o=>{if(o.value){const c=byId('contracts',o.value);if(c&&c.customerId!==id)o.remove()}})}};
EXTRA.pFor=id=>{edit('payments',null);const ks=new Set(D.contracts.filter(k=>k.customerId===id).map(k=>k.id)),is=new Set(D.invoices.filter(i=>i.customerId===id).map(i=>i.id));
  [['#f_contractId',ks],['#f_invoiceId',is]].forEach(([q,set])=>{const e=$(q);if(e)[...e.options].forEach(o=>{if(o.value&&!set.has(o.value))o.remove()})})};

/* ---- cars that are not in the paid-installments sheet = received back (return date left empty for the user) ---- */
let SLOADED=false,RECV_RUN=false;
function sheetCarIds(){const rows=paidSeed();const byPlate=new Map();D.cars.forEach(c=>{const p=normP(c.plate);byPlate.set(p,c);const s=p.split('/');if(s.length===2)byPlate.set(s[1]+'/'+s[0],c)});
  const cust=new Map(D.customers.map(c=>[normN(c.name),c]));const ids=new Set(),aggCu=new Set();
  for(const r of rows){let car=byPlate.get(normP(r.plate));
    if(!car){const cu=cust.get(normN(r.customer));if(cu){const agg=/^\d+$/.test(r.plate.trim())||/سيار/.test(r.plate);const ks=D.contracts.filter(k=>k.customerId===cu.id);if(!agg&&ks.length===1)car=byId('cars',ks[0].carId);else aggCu.add(normN(cu.name))}}
    if(car)ids.add(car.id)}
  const inAgg=id=>{const n=normN(byId('customers',id)?.name);return !!n&&[...aggCu].some(a=>n.startsWith(a))};D.cars.forEach(c=>{const k=activeK(c.id)||D.contracts.filter(x=>x.carId===c.id&&!x.recvSheet).sort((a,b)=>String(b.start).localeCompare(a.start))[0];if(k&&inAgg(k.customerId))ids.add(c.id)});return ids}
const notInSheet=()=>{const s=sheetCarIds();return D.cars.filter(c=>!s.has(c.id))};
async function receiveNotInSheet(){const ks=[];notInSheet().forEach(c=>D.contracts.filter(k=>k.carId===c.id&&!k.closed).forEach(k=>ks.push(k)));
  if(ks.length)await bulk({contracts:ks.map(k=>({...k,closed:true,returnAt:'',recvSheet:1}))});
  await putSettings({recvApplied:1});return ks.length}
async function autoRecv(){if(RECV_RUN||S.recvApplied===1||!canWrite||!isAdmin()||!(mode==='local'||SLOADED)||!D.cars.some(c=>c.fleet)||!D.payments.some(p=>p.hist))return;RECV_RUN=true;
  try{const n=await receiveNotInSheet();if(n)toast('اعتُبرت '+n+' سيارة غير موجودة في شيت الأقساط مستلمة. أدخل تاريخ الاستلام من: العقود ← مستلمة بدون تاريخ')}catch(e){RECV_RUN=false}}
const _draw0=draw;draw=function(){_draw0();setTimeout(autoRecv,1500)};
