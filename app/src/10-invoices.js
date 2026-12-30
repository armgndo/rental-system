/* ---- payments linked to a contract or an invoice ---- */
const payWho=p=>{const k=byId('contracts',p.contractId),iv=byId('invoices',p.invoiceId);const cu=byId('customers',k?.customerId||iv?.customerId);return{k,iv,name:cu?.name||iv?.billTo||''}};
R.payments=function(){const m=Q.pm||'';
  const list=D.payments.filter(p=>{const w=payWho(p);return (!m||ym(p.date)===m)&&match(p.no,w.name,w.k?.no,w.iv?.no,p.note,p.method,p.ref)}).sort((a,b)=>String(b.date).localeCompare(a.date)||b.no-a.no);
  const tot=list.reduce((a,p)=>a+num(p.amount),0);
  return top('سندات القبض',`<button class="btn p" data-a="newpayments">+ سند قبض</button>`)+search('بحث باسم العميل أو رقم العقد أو الفاتورة…',`<input type="month" id="pm" value="${esc(m)}" style="min-height:44px;border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--card)"><span class="muted">الإجمالي: <b>${M(tot)}</b></span>`)+
  table(['رقم','التاريخ','العميل','العقد / الفاتورة','الطريقة','المبلغ',''],list.map(p=>{const w=payWho(p);return `<tr><td class="num">${esc(p.no)}</td><td class="num">${fmtD(p.date)}</td><td>${esc(w.name)}</td><td>${w.iv?'فاتورة <span class="num">#'+esc(w.iv.no)+'</span>':w.k?'عقد <span class="num">#'+esc(w.k.no)+'</span>':''}</td><td>${esc(p.method)}</td><td class="r"><b>${M(p.amount)}</b></td><td><div class="acts">${A('printP',p.id,'طباعة')}${A('editpayments',p.id,'تعديل')}${A('delpayments',p.id,'حذف','d')}</div></td></tr>`}),'لا توجد سندات.')};

/* ---- invoices list ---- */
R.invoices=function(){const m=Q.im||'',h=Q.ih||'all';
  const list=D.invoices.filter(i=>(h==='all'||(h==='hist')===!!i.hist)&&(!m||ym(i.date)===m)&&match(i.no,i.billTo,i.cid,i.loc,...(i.lines||[]).map(l=>l.plate))).sort((a,b)=>num(b.no)-num(a.no));
  const mo=ym(today()),monthTot=D.invoices.filter(i=>ym(i.date)===mo).reduce((a,i)=>a+invTot(i),0),open=D.invoices.reduce((a,i)=>{const b=invTot(i)-invPaid(i);return a+(b>0?b:0)},0);
  const leases=D.contracts.filter(k=>k.lease&&!k.closed),inst=leases.filter(k=>k.plan==='شهري').reduce((a,k)=>a+num(k.rate),0);
  const byCu={};leases.forEach(k=>{const o=byCu[k.customerId]||(byCu[k.customerId]={n:0,m:0,billed:0});o.n++;if(k.plan==='شهري')o.m+=num(k.rate);if(D.invoices.some(i=>ym(i.date)===mo&&(i.lines||[]).some(l=>l.contractId===k.id)))o.billed++});
  const cuRows=Object.entries(byCu).map(([id,o])=>({cu:byId('customers',id),...o})).filter(x=>x.cu).sort((a,b)=>b.n-a.n||String(a.cu.name).localeCompare(String(b.cu.name),'ar'));
  const dailyK=leases.filter(k=>k.plan!=='شهري').map(k=>{const from=(lastBilled(k.id)||String(k.start).slice(0,10)),d=ddays(from,today());return{k,from,d,amt:d*num(k.plan==='أسبوعي'?num(k.rate)/7:k.rate)}});
  const row=i=>{const t=invTot(i),p=invPaid(i),b=t-p;return `<tr><td class="num">#${esc(i.no)}</td><td class="num">${fdE(i.date)}</td><td>${esc(i.billTo)}</td><td class="num">${(i.lines||[]).length}</td><td class="r">${M(t)}</td><td class="r">${M(p)}</td><td class="r" style="${b>0.0005?'color:var(--r);font-weight:700':''}">${M(b)}</td><td><div class="acts">${A('openInv',i.id,'فتح','p')}${A('printInv',i.id,'طباعة')}${b>0.0005?A('payInv',i.id,'قبض'):''}${A('allocInv',i.id,'التوزيع')}${A('pdfInv',i.id,'⬇ PDF')}${A('xInv',i.id,'Excel')}${A('delInv',i.id,'حذف','d')}</div></td></tr>`};
  return top('الفواتير الشهرية',`<button class="btn" data-a="xlsxAll">تصدير Excel</button><button class="btn p" data-a="newInv">+ فاتورة جديدة</button>`)+
  `<div class="kpis"><div class="kpi"><span class="muted small">عقود شهرية مفتوحة</span><span class="v num">${leases.length}</span></div><div class="kpi"><span class="muted small">الأقساط الشهرية</span><span class="v">${M(inst)}</span></div><div class="kpi"><span class="muted small">فواتير هذا الشهر</span><span class="v">${M(monthTot)}</span></div><div class="kpi ${open>0.0005?'warn':''}"><span class="muted small">غير محصّل من الفواتير</span><span class="v">${M(open)}</span></div></div>`+
  search('بحث برقم الفاتورة أو العميل أو اللوحة…',`<input type="month" id="im" value="${esc(m)}" style="min-height:44px;border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--card)">`+sel('ih',[['all','كل الفواتير'],['new','الفواتير الجديدة'],['hist','أقساط سابقة (من ملف الأقساط)']],h))+
  table(['رقم','التاريخ','العميل','سيارات','الإجمالي','المدفوع','المتبقي',''],list.map(row),D.invoices.length?'لا توجد نتائج.':'لم تُصدر فواتير بعد — اضغط «فاتورة جديدة» أو اختر عميلاً من الجدول بالأسفل.')+
  `<div class="grid2"><div class="card"><h3>فوترة هذا الشهر حسب العميل</h3><p class="muted small">زر «فاتورة الشهر» يفتح فاتورة فيها كل سيارات العميل بأقساطها لهذا الشهر.</p>${table(['العميل','السيارات','القسط الشهري','فُوترت هذا الشهر',''],cuRows.map(x=>`<tr><td>${esc(x.cu.name)}</td><td class="num">${x.n}</td><td class="r">${M(x.m)}</td><td class="num">${x.billed} / ${x.n}</td><td><div class="acts">${A('invCust',x.cu.id,'فاتورة الشهر',x.billed<x.n?'p':'')}</div></td></tr>`),'لا توجد عقود شهرية مفتوحة.')}</div>
  <div class="card"><h3>سيارات بسعر يومي — المستحق غير المفوتر</h3>${table(['اللوحة','العميل','من','الأيام','المستحق',''],dailyK.map(x=>`<tr><td class="num">${esc(byId('cars',x.k.carId)?.plate)}</td><td>${esc(byId('customers',x.k.customerId)?.name)}</td><td class="num">${fdE(x.from)}</td><td class="num">${x.d}</td><td class="r">${M(x.amt)}</td><td><div class="acts">${A('invK',x.k.id,'فاتورة')}</div></td></tr>`),'لا توجد سيارات بسعر يومي.')}</div></div>`};

/* ---- invoice editor ---- */
function newED(){const[a,b]=monthOf(today());return{id:null,no:nextNo('invoices'),date:b,autoDate:1,customerId:'',cid:'',billTo:'',loc:'',phone:'',comments:'',notes:S.invNotes,lines:[],pFrom:a,pTo:b}}
function goEd(){FORCE=true;if(location.hash==='#invoice')render();else location.hash='invoice'}
function setCust(cu){if(!cu)return;if(!ED.customerId)ED.customerId=cu.id;if(!ED.billTo)ED.billTo=cu.name;if(!ED.phone)ED.phone=cu.phone||''}
function addCarLine(carId){const c=byId('cars',carId);if(!c||ED.lines.some(l=>l.carId===carId))return false;const k=activeK(carId);setCust(k&&byId('customers',k.customerId));
  const cu=k&&byId('customers',k.customerId);const monthly=cu?.billMode?cu.billMode==='m':k?k.plan==='شهري':!num(c.daily)&&num(c.monthly)>0;
  const l={carId,contractId:k?.id||'',plate:c.plate,vin:c.chassis||'',desc:[c.make,c.model,c.color].filter(Boolean).join(' '),mode:monthly?'m':'d',qty:1,start:'',end:'',rate:0};
  if(!(monthly?monthlyLine(l):dailyLine(l)))return false;ED.lines.push(l);return true}
function addCustCars(cuId){const cu=byId('customers',cuId);setCust(cu);const ks=D.contracts.filter(k=>!k.closed&&k.customerId===cuId&&!ED.lines.some(l=>l.carId===k.carId)).sort((a,b)=>a.no-b.no);
  let n=0;ks.forEach(k=>{if(addCarLine(k.carId))n++});if(ks.length>n)setTimeout(()=>toast((ks.length-n)+' سيارة لم تُضف لأنها خارج فترة الفاتورة أو مفوترة من قبل'),900);setTimeout(showBM);return n}
R.invoice=function(){const e=ED;const cus=D.customers.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar'));
  const inp=(id,l,v,t='text',x='')=>`<label${x}>${l}<input id="${id}" type="${t}" value="${esc(v)}"></label>`;
  return top(e.id?'فاتورة <span class="num">#'+esc(e.no)+'</span>':'فاتورة جديدة',`<button class="btn p" data-a="saveInv">حفظ الفاتورة</button>`)+
  `<div id="invEd"><div class="bar"><a class="btn" href="#invoices" style="display:inline-flex;align-items:center;text-decoration:none;color:inherit">رجوع للفواتير</a><button class="btn" data-a="printInv">🖨 طباعة / معاينة</button><button class="btn p" data-a="pdfInv">⬇ تنزيل PDF</button><button class="btn" data-a="mailInv">✉ إرسال بالإيميل</button><button class="btn" data-a="htmlInv">تنزيل للطباعة</button><button class="btn" data-a="xInv">Excel</button>${e.id&&canWrite?`<button class="btn" data-a="payInv" data-id="${esc(e.id)}">تسجيل دفعة</button>`:''}${e.id?`<button class="btn" data-a="allocInv" data-id="${esc(e.id)}">توزيع المحصّل</button>`:''}</div>
  <div class="ed"><div class="card"><div class="form">${inp('ie_no','رقم الفاتورة',e.no,'number')}${inp('ie_date','التاريخ',e.date,'date')}
   <label class="w">العميل<select id="ie_cust"><option value="">—</option>${cus.map(c=>`<option value="${esc(c.id)}"${c.id===e.customerId?' selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
   ${inp('ie_billTo','Bill to',e.billTo)}${inp('ie_loc','Location',e.loc)}${inp('ie_cid','Customer ID',e.cid)}${inp('ie_phone','هاتف العميل',e.phone)}</div>
   <h3 style="margin:18px 0 10px">السيارات في الفاتورة</h3>
   <div class="form"><label class="w">إضافة كل سيارات عميل<select id="ie_addCust"></select></label><label class="w">أو إضافة سيارة واحدة<select id="ie_addCar"></select></label><div class="w"><button class="btn s" data-e="free">+ سطر حر (بدون سيارة)</button></div><div class="w" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:14px">احتساب كل سيارات العميل:</b><button class="btn s" data-e="allm">شهري</button><button class="btn s" data-e="alld">يومي</button><span class="muted small" id="ie_bm"></span></div>
   ${inp('ie_pFrom','فترة الفاتورة من',e.pFrom,'date')}${inp('ie_pTo','إلى',e.pTo,'date')}<div class="w"><button class="btn s" data-e="applyp">تطبيق الفترة على كل السيارات</button><p class="muted small" style="margin:6px 0 0">السيارات المؤجرة باليوم تُحسب من تاريخ التسليم (أو من نهاية آخر فاتورة لها) حتى تاريخ «إلى».</p></div></div>
   <div id="ie_lines" class="lines"></div>
   <div class="form" style="margin-top:14px"><label class="w">Other comments<textarea id="ie_comments">${esc(e.comments)}</textarea></label><label class="w">Notes<textarea id="ie_notes">${esc(e.notes)}</textarea></label></div></div>
  <div class="pagewrap"><div id="ie_sheet"></div></div></div></div>`};
function fillEdSelects(){const used=new Set(ED.lines.map(l=>l.carId));const n={};D.contracts.forEach(k=>{if(!k.closed&&!used.has(k.carId))n[k.customerId]=(n[k.customerId]||0)+1});
  $('#ie_addCust').innerHTML='<option value="">— اختر العميل —</option>'+Object.keys(n).map(id=>[id,byId('customers',id)]).filter(x=>x[1]).sort((a,b)=>String(a[1].name).localeCompare(String(b[1].name),'ar')).map(([id,c])=>`<option value="${esc(id)}">${esc(c.name)} (${n[id]} سيارة)</option>`).join('');
  $('#ie_addCar').innerHTML='<option value="">— اختر سيارة —</option>'+D.cars.filter(c=>!used.has(c.id)).sort((a,b)=>String(a.plate).localeCompare(String(b.plate))).map(c=>{const k=activeK(c.id),cu=k&&byId('customers',k.customerId);return `<option value="${esc(c.id)}">${esc(c.plate)} · ${esc(carName(c))}${cu?' · '+esc(cu.name):''}</option>`}).join('')}
function drawLines(){$('#ie_lines').innerHTML=ED.lines.length?ED.lines.map((l,i)=>`<div class="line" data-i="${i}"><header><b class="num">${esc(l.plate)}</b><span class="amt num">${k3(lineAmt(l))} ${esc(S.cur)}</span><button class="btn s d" data-e="rm" data-i="${i}">إزالة</button></header><div class="form"><label>اللوحة<input data-k="plate" value="${esc(l.plate)}"></label><label>الشاصي VIN<input data-k="vin" value="${esc(l.vin)}"></label><label>الوصف<input data-k="desc" value="${esc(l.desc)}"></label><label>من<input type="date" data-k="start" value="${esc(l.start)}"></label><label>إلى<input type="date" data-k="end" value="${esc(l.end)}"></label><label>الحساب<select data-k="mode"><option value="m"${l.mode==='m'?' selected':''}>شهري</option><option value="d"${l.mode!=='m'?' selected':''}>يومي</option></select></label>${l.mode==='m'?`<label>عدد الشهور<input type="number" step="0.5" min="0" data-k="qty" value="${esc(l.qty)}"></label><label>القسط الشهري<input type="number" step="0.001" min="0" data-k="rate" value="${esc(l.rate)}"></label>`:`<label>الأيام<input disabled class="dd" value="${ddays(l.start,l.end)}"></label><label>السعر اليومي<input type="number" step="0.001" min="0" data-k="rate" value="${esc(l.rate)}"></label>`}</div></div>`).join(''):'<p class="muted">اختر عميلاً أو سيارة من القوائم لإضافتها.</p>'}
const drawSheet=()=>{const s=$('#ie_sheet');if(s)s.innerHTML=sheetHTML(ED)};
/* monthly → daily: bill only the days the car was actually used inside the period */
const dayAfter=ds=>{const[y,m,d]=String(ds).slice(0,10).split('-').map(Number);const t=new Date(y,m-1,d+1);return t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate())};
const isoD=x=>String(x||'').slice(0,10);
/* ranges already billed for a contract in OTHER invoices: [from, to) */
function billedRanges(kid){const r=[];D.invoices.forEach(i=>{if(ED&&i.id&&i.id===ED.id)return;(i.lines||[]).forEach(x=>{if(x.contractId!==kid||!x.start||!x.end)return;const a=isoD(x.start),b=x.mode==='m'?dayAfter(x.end):isoD(x.end);if(b>a)r.push([a,b])})});return r}
/* the days a contract can be billed inside [from, toEx): after delivery, before return, not billed before */
function useWindow(kk,from,toEx){let s=isoD(from),e=isoD(toEx);if(kk){const del=isoD(kk.start);if(del&&del>s)s=del;const ret=kk.closed&&kk.returnAt?isoD(kk.returnAt):'';if(ret&&ret<e)e=ret;
  const R=billedRanges(kk.id);let mv=true;while(mv){mv=false;for(const[a,b]of R)if(a<=s&&b>s){s=b;mv=true}}}return e>s?[s,e]:null}
const dRate=(kk,c,mr)=>num(kk&&kk.plan==='يومي'?kk.rate:0)||num(c?.daily)||(mr||num(kk&&kk.plan==='شهري'?kk.rate:c?.monthly))/30;
const mRate=(kk,c)=>num(kk&&kk.plan==='شهري'?kk.rate:0)||num(c?.monthly)||num(kk&&kk.plan==='يومي'?kk.rate:c?.daily)*30;
const pToEx=()=>ED.pTo?dayAfter(ED.pTo):dayAfter(today());
function dailyLine(l){const kk=byId('contracts',l.contractId),c=byId('cars',l.carId);const mr=l.mode==='m'?num(l.rate):0;
  const w=kk?useWindow(kk,ED.pFrom||'0000-01-01',pToEx()):[isoD(ED.pFrom||l.start||today()),pToEx()];if(!w||w[1]<=w[0])return false;
  l.mode='d';l.qty=1;l.start=w[0];l.end=w[1];l.rate=dRate(kk,c,mr);return true}
function monthlyLine(l){const kk=byId('contracts',l.contractId),c=byId('cars',l.carId);const f=ED.pFrom||monthOf(isoD(l.start||ED.date||today()))[0],t=ED.pTo||monthOf(f)[1];
  const w=kk?useWindow(kk,f,dayAfter(t)):[f,dayAfter(t)];if(!w)return false;const mr=mRate(kk,c);
  if(w[0]===f&&w[1]===dayAfter(t)){l.mode='m';l.start=f;l.end=t;l.qty=wholeMonths(f,t)||monthsBetween(f,t);l.rate=mr;return true}
  l.mode='d';l.qty=1;l.start=w[0];l.end=w[1];l.rate=dRate(kk,c,mr);return true}
/* switching one line from monthly to daily by hand: days of use inside that line's own period */
function useDays(l,kk){if(!l.start||!l.end)return;const w=kk?useWindow(kk,l.start,dayAfter(l.end)):[isoD(l.start),dayAfter(l.end)];
  if(!w){l.end=l.start;toast('لا توجد أيام قابلة للفوترة في هذه الفترة (قبل التسليم أو مفوترة من قبل)');return}
  l.start=w[0];l.end=w[1];if(!useDays.quiet)toast('يومي: '+ddays(w[0],w[1])+' يوم استخدام فقط ('+fdE(w[0])+' ← '+fdE(dayBefore(w[1]))+')')}
const dayBefore=ds=>{const[y,m,d]=String(ds).slice(0,10).split('-').map(Number);const t=new Date(y,m-1,d-1);return t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate())};
function wholeMonths(s,e){s=isoD(s);e=isoD(e);for(let n=1;n<=120;n++){const x=dayBefore(addMonths(s,n));if(x===e)return n;if(x>e)return 0}return 0}
/* a monthly line that does not cover whole months of use is billed by days of use */
function partialToDays(l){if(l.mode!=='m'||!l.start||!l.end)return false;const kk=byId('contracts',l.contractId),c=byId('cars',l.carId);
  const f=isoD(l.start),t=isoD(l.end),w=kk?useWindow(kk,f,dayAfter(t)):[f,dayAfter(t)];if(!w)return false;
  const n=wholeMonths(f,t);if(n&&w[0]===f&&w[1]===dayAfter(t)){if(num(l.qty)!==n)l.qty=n;return false}
  const mr=num(l.rate);l.mode='d';l.qty=1;l.start=w[0];l.end=w[1];l.rate=dRate(kk,c,mr);return true}
const lastDay=l=>l.mode!=='m'&&l.end&&ddays(l.start,l.end)>0?dayBefore(l.end):l.end;
function applyMode(m){let out=0;ED.lines=ED.lines.filter(l=>{if(!l.carId)return true;const ok=m==='m'?monthlyLine(l):dailyLine(l);if(!ok)out++;return ok});return out}
async function setBillMode(m){if(!ED.lines.some(l=>l.carId))return toast('أضف سيارات العميل أولاً');const out=applyMode(m);
  const cu=byId('customers',ED.customerId);if(cu&&canWrite&&cu.billMode!==m){try{await put('customers',{...cu,billMode:m})}catch(e){}}
  const part=m==='m'?ED.lines.filter(l=>l.carId&&l.mode==='d').length:0;
  drawLines();drawSheet();showBM();toast((m==='m'?'شهري':'يومي')+' لكل السيارات'+(part?' — '+part+' بفترة جزئية حُسبت بالأيام':'')+(out?' — حُذفت '+out+' خارج الفترة':''))}
function showBM(){const e=$('#ie_bm');if(!e)return;const cu=byId('customers',ED.customerId);e.textContent=cu?.billMode?'الافتراضي لهذا العميل: '+(cu.billMode==='m'?'شهري':'يومي'):''}
function normLines(){const n=ED.lines.filter(partialToDays).length;if(n)toast(n+' سيارة بفترة جزئية حُسبت بأيام الاستخدام فقط');return n}
function bindEd(){const root=$('#invEd');if(!root)return;normLines();setTimeout(showBM);fillEdSelects();drawLines();drawSheet();
  const map={ie_no:'no',ie_date:'date',ie_billTo:'billTo',ie_loc:'loc',ie_cid:'cid',ie_phone:'phone',ie_comments:'comments',ie_notes:'notes',ie_pFrom:'pFrom',ie_pTo:'pTo'};
  root.addEventListener('input',ev=>{const t=ev.target;if(map[t.id]){ED[map[t.id]]=t.id==='ie_no'?num(t.value):t.value;if(t.id==='ie_date')ED.autoDate=0;if(t.id==='ie_pTo'&&ED.autoDate&&t.value){ED.date=t.value;const d=$('#ie_date');if(d)d.value=t.value}drawSheet();return}
    const ln=t.closest('.line');if(!ln||!t.dataset.k)return;const l=ED.lines[+ln.dataset.i],k=t.dataset.k;
    if(k==='mode'){const was=l.mode,mr=was==='m'?num(l.rate):0;l.mode=t.value;const kk=byId('contracts',l.contractId),c=byId('cars',l.carId);l.rate=t.value==='m'?num(kk&&kk.plan==='شهري'?kk.rate:c?.monthly):num(kk&&kk.plan==='يومي'?kk.rate:c?.daily);if(t.value==='d'&&!l.rate){const m=mr||num(kk&&kk.plan==='شهري'?kk.rate:c?.monthly);l.rate=+(m/30).toFixed(3)}if(t.value==='m'&&!num(l.qty))l.qty=1;if(t.value==='d')useDays(l,kk);else if(partialToDays(l))toast('الفترة ليست شهراً كاملاً — حُسبت بأيام الاستخدام فقط');drawLines();drawSheet();return}
    l[k]=(k==='rate'||k==='qty')?num(t.value):t.value;ln.querySelector('.amt').textContent=k3(lineAmt(l))+' '+S.cur;const dd=ln.querySelector('.dd');if(dd)dd.value=ddays(l.start,l.end);drawSheet()});
  root.addEventListener('change',ev=>{const t=ev.target;if((t.dataset.k==='start'||t.dataset.k==='end')&&t.closest('.line')){const l=ED.lines[+t.closest('.line').dataset.i];if(l&&partialToDays(l)){toast('الفترة ليست شهراً كاملاً — حُسبت بأيام الاستخدام فقط');drawLines();drawSheet()}return}
    if(t.id==='ie_cust'){const cu=byId('customers',t.value);ED.customerId=t.value;if(cu){ED.billTo=cu.name;ED.phone=cu.phone||'';$('#ie_billTo').value=ED.billTo;$('#ie_phone').value=ED.phone}drawSheet()}
    else if(t.id==='ie_addCust'&&t.value){const n=addCustCars(t.value);toast('أُضيفت '+n+' سيارة');syncHead();fillEdSelects();drawLines();drawSheet()}
    else if(t.id==='ie_addCar'&&t.value){addCarLine(t.value);syncHead();fillEdSelects();drawLines();drawSheet()}});
  root.addEventListener('click',ev=>{const b=ev.target.closest('[data-e]');if(!b)return;ev.preventDefault();
    if(b.dataset.e==='rm'){ED.lines.splice(+b.dataset.i,1);fillEdSelects();drawLines();drawSheet()}
    else if(b.dataset.e==='free'){ED.lines.push({carId:'',contractId:'',plate:'',vin:'',desc:'',mode:'m',qty:1,start:ED.pFrom,end:ED.pTo,rate:0});drawLines();drawSheet()}
    else if(b.dataset.e==='allm'||b.dataset.e==='alld'){setBillMode(b.dataset.e==='allm'?'m':'d')}
    else if(b.dataset.e==='applyp'){const f=ED.pFrom,t=ED.pTo;if(!f||!t)return toast('اختر تاريخ البداية والنهاية');let out=0;ED.lines=ED.lines.filter(l=>{if(!l.contractId){l.start=f;l.end=l.mode==='m'?t:dayAfter(t);if(l.mode==='m')l.qty=monthsBetween(f,t);return true}const k=byId('contracts',l.contractId),cu=k&&byId('customers',k.customerId);const m=cu?.billMode||(l.mode==='m'?'m':'d');const ok=m==='m'?monthlyLine(l):dailyLine(l);if(!ok)out++;return ok});fillEdSelects();drawLines();drawSheet();toast('طُبّقت الفترة على '+ED.lines.length+' سيارة'+(out?' — حُذفت '+out+' خارج الفترة أو مفوترة من قبل':''))}});
  const pw=root.querySelector('.pagewrap');const fit=()=>{const s=$('#ie_sheet');if(s&&pw.clientWidth)s.style.zoom=Math.min(1,(pw.clientWidth-32)/794)};new ResizeObserver(fit).observe(pw);fit()}
function syncHead(){$('#ie_cust').value=ED.customerId||'';$('#ie_billTo').value=ED.billTo||'';$('#ie_phone').value=ED.phone||''}
async function saveInv(){normLines();if(!ED.lines.length)return toast('أضف سيارة واحدة على الأقل');ED.no=num(ED.no)||nextNo('invoices');
  if(D.invoices.some(i=>num(i.no)===num(ED.no)&&i.id!==ED.id))return toast('رقم الفاتورة مستخدم من قبل');
  const o={...ED,total:+invTot(ED).toFixed(3),saved:Date.now()};delete o.autoDate;if(!o.id)delete o.id;
  try{const s=await put('invoices',o);ED.id=s.id;FORCE=true;render();toast('تم حفظ الفاتورة #'+s.no)}catch(e){}}
function payInv(id){const i=byId('invoices',id);if(!i)return;const b=invTot(i)-invPaid(i);edit('payments',null);$('#f_invoiceId').value=id;if(b>0)$('#f_amount').value=b.toFixed(3);$('#f_note').value='دفعة لحساب الفاتورة #'+i.no;$('#f_invoiceId').dispatchEvent(new Event('change'))}
/* ---- spread an invoice payment over the customer's cars ---- */
const r3=v=>Math.round(v*1000)/1000;
function autoAlloc(i,amount,mode,skip){const L=i.lines||[],amts=L.map(lineAmt),prev=linePaid(i,skip),rem=amts.map((a,j)=>Math.max(0,a-prev[j]));const remT=rem.reduce((a,b)=>a+b,0),T=amts.reduce((a,b)=>a+b,0);
  let v=L.map(()=>0),left=amount;
  if(mode==='seq'){rem.forEach((r,j)=>{const x=Math.min(r,left);v[j]=x;left-=x})}
  else if(remT>0){const use=Math.min(amount,remT);v=rem.map(r=>use*r/remT);left=amount-use}
  if(left>0.0005&&T>0)amts.forEach((a,j)=>v[j]+=left*a/T);
  v=v.map(r3);const diff=r3(amount-v.reduce((a,b)=>a+b,0));if(Math.abs(diff)>0&&v.length){let k=v.indexOf(Math.max(...v));v[k]=r3(v[k]+diff)}
  return{v,rem,amts,prev}}
function allocUI(obj){const box=document.createElement('div');box.id='alloc';$('#err').before(box);
  let mode=obj&&Array.isArray(obj.alloc)&&obj.alloc.length?'manual':'prop',manual=null,inv=null;
  const draw=()=>{const i=byId('invoices',$('#f_invoiceId').value);inv=i;if(!i||!(i.lines||[]).length){box.innerHTML='';return}
    const a=num($('#f_amount').value),au=autoAlloc(i,a,mode==='seq'?'seq':'prop',obj?.id);
    if(mode==='manual'&&!manual){manual=(i.lines||[]).map(()=>0);if(obj&&obj.alloc&&obj.invoiceId===i.id)obj.alloc.forEach(e=>{let j=e.li;if(!(i.lines[j]&&i.lines[j].carId===e.carId))j=i.lines.findIndex(l=>l.carId===e.carId);if(j>=0)manual[j]+=num(e.amount)});else manual=au.v.slice()}
    const v=mode==='manual'?manual:au.v;
    box.innerHTML=`<div class="alloc"><div class="bar" style="margin:14px 0 8px"><h3 style="margin-inline-end:auto">توزيع الدفعة على سيارات الفاتورة</h3><select id="al_mode"><option value="prop"${mode==='prop'?' selected':''}>حسب المتبقي على كل سيارة (نسبي)</option><option value="seq"${mode==='seq'?' selected':''}>بالترتيب: سداد كامل لسيارة ثم التالية</option><option value="manual"${mode==='manual'?' selected':''}>توزيع يدوي</option></select></div>
    <div class="tbl scroll" style="max-height:300px;overflow:auto"><table><thead><tr><th>اللوحة</th><th>مبلغ السيارة</th><th>مدفوع سابقاً</th><th>المتبقي</th><th>من هذه الدفعة</th></tr></thead><tbody>${(i.lines||[]).map((l,j)=>`<tr><td class="num">${esc(l.plate)}</td><td class="r">${M(au.amts[j])}</td><td class="r">${M(au.prev[j])}</td><td class="r">${M(au.rem[j])}</td><td><input class="al" data-j="${j}" type="number" step="0.001" min="0" inputmode="decimal" value="${v[j]}" style="width:120px;min-height:38px;border:1px solid var(--line);border-radius:8px;padding:4px 8px;background:var(--bg)"></td></tr>`).join('')}</tbody></table></div>
    <p class="small" id="al_sum"></p></div>`;
    $('#al_mode').onchange=e=>{mode=e.target.value;if(mode==='manual')manual=v.slice();draw()};
    box.querySelectorAll('.al').forEach(e=>e.oninput=()=>{if(mode!=='manual'){mode='manual';manual=v.slice();$('#al_mode').value='manual'}manual[+e.dataset.j]=num(e.value);sum()});sum()};
  const sum=()=>{const e=$('#al_sum');if(!e)return;const s=[...box.querySelectorAll('.al')].reduce((a,x)=>a+num(x.value),0),a=num($('#f_amount').value),d=r3(a-s);e.innerHTML=`الموزّع: <b class="num">${money(s)}</b> من <b class="num">${money(a)}</b>`+(Math.abs(d)>0.0005?` — <span style="color:var(--r)">${d>0?'متبقٍ بدون توزيع':'زيادة'} ${money(Math.abs(d))}</span>`:' ✓')};
  $('#f_invoiceId').addEventListener('change',()=>{manual=null;if(mode==='manual'&&!(obj&&obj.invoiceId===$('#f_invoiceId').value))mode='prop';draw()});
  $('#f_amount').addEventListener('input',()=>{if(mode==='manual')sum();else draw()});
  allocUI.read=()=>{if(!inv||!box.querySelector('.al'))return{alloc:null};const L=inv.lines;const out=[...box.querySelectorAll('.al')].map(x=>{const j=+x.dataset.j;return{li:j,carId:L[j].carId||'',contractId:L[j].contractId||'',plate:L[j].plate,amount:r3(num(x.value))}});
    const s=out.reduce((a,e)=>a+e.amount,0),a=num($('#f_amount').value);if(Math.abs(s-a)>0.0005)return{err:'مجموع التوزيع على السيارات ('+money(s)+') لا يساوي مبلغ السند ('+money(a)+')'};return{alloc:out.filter(e=>e.amount)}};
  draw()}
allocUI.read=()=>({alloc:null});
const allocTable=p=>{const iv=byId('invoices',p.invoiceId);if(!iv)return '';const sh=payShares(iv,p);const rows=(iv.lines||[]).map((l,j)=>[l.plate,sh[j]]).filter(r=>Math.abs(r[1])>0.0005);if(!rows.length)return '';
  return `<table><tr><th>اللوحة</th><th>المبلغ المخصص من هذه الدفعة</th></tr>${rows.map(r=>`<tr><td class="num">${esc(r[0])}</td><td>${money(r[1])}</td></tr>`).join('')}</table>`};
function allocInv(id){const i=byId('invoices',id);if(!i)return;const pd=linePaid(i),ps=D.payments.filter(p=>p.invoiceId===id).sort((a,b)=>String(a.date).localeCompare(b.date));
  openDlg('توزيع المحصّل — فاتورة #'+i.no,`<p class="muted">${esc(i.billTo)}</p><div class="sum"><div><span>الإجمالي</span><b>${M(invTot(i))}</b></div><div><span>المحصّل</span><b>${M(invPaid(i))}</b></div><div class="t"><span>المتبقي</span><b>${M(invTot(i)-invPaid(i))}</b></div></div>
  <h3 style="margin:16px 0 6px">لكل سيارة</h3>${table(['اللوحة','الوصف','المبلغ','المدفوع','المتبقي'],(i.lines||[]).map((l,j)=>{const a=lineAmt(l),r=a-pd[j];return `<tr><td class="num">${esc(l.plate)}</td><td>${esc(l.desc)}</td><td class="r">${M(a)}</td><td class="r">${M(pd[j])}</td><td class="r" style="${r>0.0005?'color:var(--r);font-weight:700':''}">${M(r)}</td></tr>`}),'لا توجد سيارات.')}
  <h3 style="margin:16px 0 6px">سندات القبض</h3>${table(['رقم','التاريخ','المبلغ','التوزيع'],ps.map(p=>`<tr><td class="num">${esc(p.no)}</td><td class="num">${fmtD(p.date)}</td><td class="r">${M(p.amount)}</td><td>${Array.isArray(p.alloc)&&p.alloc.length?'محدد':'تلقائي (نسبي)'}</td></tr>`),'لا توجد سندات.')}`,
  `${canWrite&&invTot(i)-invPaid(i)>0.0005?'<button class="btn p" id="alPay">تسجيل دفعة</button>':''}<button class="btn" data-c>إغلاق</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();const b=$('#alPay');if(b)b.onclick=()=>payInv(id)}
const curInv=id=>id?byId('invoices',id):ED;
const EXTRA={
  fleetSeed:async()=>{try{toast('جارِ الاستيراد… لا تغلق الصفحة');const n=await importFleet(fleetSeed());toast('تم استيراد '+n+' سجل من برنامج الأسطول');for(let t=0;t<60&&!D.cars.some(c=>c.fleet);t++)await new Promise(r=>setTimeout(r,500));if(S.paidImported!==2&&D.cars.some(c=>c.fleet)){const r=await importPaid(paidSeed());toast('أُضيفت الأقساط المسددة: '+r.pay+' سند قبض')}}catch(e){toast('تعذّر الاستيراد')}},
  newInv:()=>{ED=newED();goEd()},
  invCar:id=>{ED=newED();addCarLine(id);goEd()},
  invK:id=>{const k=byId('contracts',id);if(!k)return;ED=newED();addCarLine(k.carId);goEd()},
  invCust:id=>{ED=newED();addCustCars(id);goEd()},
  openInv:id=>{const i=byId('invoices',id);if(!i)return;ED=JSON.parse(JSON.stringify(i));const[a,b]=monthOf(ED.date||today());ED.pFrom=ED.pFrom||a;ED.pTo=ED.pTo||b;goEd()},
  printInv:id=>{const i=curInv(id);if(i)printInvObj(i)},mailInv:id=>{const i=curInv(id);if(i)sendInv(i)},
  htmlInv:id=>{const i=curInv(id);if(i){if(!(i.lines||[]).length)return toast('أضف سيارة واحدة على الأقل');htmlInvObj(i)}},
  xInv:id=>{const i=curInv(id);if(i)xlsxInvObj(i)},
  payInv,allocInv,saveInv,xlsxAll,xlsxCars,
  delInv:id=>{const i=byId('invoices',id);if(!i)return;const ps=D.payments.filter(p=>p.invoiceId===id);ask('حذف الفاتورة #'+i.no+(ps.length?' و'+ps.length+' سند قبض مرتبط بها':'')+'؟',async()=>{for(const p of ps)await del('payments',p.id);await del('invoices',id)})}};
const _act=act;act=async(a,id)=>EXTRA[a]?EXTRA[a](id):_act(a,id);
/* ---- paid-installments history (from the user's "الأقساط المسددة" sheet, Oct 2024 – Nov 2026) ---- */
const normP=p=>String(p||'').replace(/[\s ]/g,'').replace(/-/g,'/');
const paidSeed=()=>JSON.parse(document.getElementById('paidSeed').textContent);
const mName=ym=>{const[y,m]=ym.split('-');return m+'/'+y};
/* an aggregate sheet row ("6" = six cars) whose customer has exactly that many contracts in the app is split per car */
function paidExpand(cu,r){const m=/^\s*(\d+)\s*$/.exec(r.plate)||/^\s*(\d+)\s*سيار/.exec(r.plate);if(!m)return null;const ks=D.contracts.filter(k=>k.customerId===cu.id&&k.carId);return ks.length===+m[1]&&ks.length>1?ks:null}
function paidLines(ks,ym,v){const[ms,me]=monthOf(ym+'-01'),ex=dayAfter(me);const mk=(k,s,e,full)=>{const c=byId('cars',k.carId)||{};return{carId:k.carId,contractId:k.id,plate:c.plate||'',vin:c.chassis||'',desc:[c.make,c.model,c.color].filter(Boolean).join(' '),mode:full?'m':'d',qty:1,start:s,end:full?me:e,rate:full?num(k.rate):num(k.rate)/30}};
  const act=ks.filter(k=>{const st=String(k.start).slice(0,10),ret=k.closed&&k.returnAt?String(k.returnAt).slice(0,10):'';return st<ex&&(!ret||ret>ms)});
  const full=act.map(k=>mk(k,ms,me,true)),fs=full.reduce((a,l)=>a+lineAmt(l),0);
  const pro=act.map(k=>{const st=String(k.start).slice(0,10),ret=k.closed&&k.returnAt?String(k.returnAt).slice(0,10):'';const s=st>ms?st:ms,e=ret&&ret<ex?ret:ex;return s===ms&&e===ex?mk(k,ms,me,true):mk(k,s,e,false)}),ps=pro.reduce((a,l)=>a+lineAmt(l),0);
  if(v>0&&Math.abs(v-fs)<0.01)return{lines:full,exact:true};if(v>0&&Math.abs(v-ps)<0.01)return{lines:pro,exact:true};return{lines:v>0?full:pro,exact:false}}
async function importPaid(rows,DRY){
  const byPlate=new Map();D.cars.forEach(c=>{const p=normP(c.plate);byPlate.set(p,c);const s=p.split('/');if(s.length===2)byPlate.set(s[1]+'/'+s[0],c)});
  const cust=new Map(D.customers.map(c=>[normN(c.name),c]));const newCu=[];
  const carK=carId=>activeK(carId)||D.contracts.filter(k=>k.carId===carId).sort((a,b)=>String(b.start).localeCompare(a.start))[0];
  const groups=new Map();
  for(const r of rows){let car=byPlate.get(normP(r.plate));
    let cu=null;
    if(!car){cu=cust.get(normN(r.customer));if(cu&&!/^\d+$/.test(r.plate.trim())&&!/سيار/.test(r.plate)){const ks=D.contracts.filter(k=>k.customerId===cu.id);if(ks.length===1)car=byId('cars',ks[0].carId)}}
    const k=car&&carK(car.id);
    if(k)cu=byId('customers',k.customerId);
    if(!cu)cu=cust.get(normN(r.customer));
    if(!cu){cu={id:'pc_'+hashN(normN(r.customer)),fleet:1,name:r.customer,phone:''};cust.set(normN(r.customer),cu);newCu.push(cu)}
    if(!car&&cu){const ks=paidExpand(cu,r);if(ks){for(const[ym,v]of Object.entries(r.months)){const L=paidLines(ks,ym,v);if(!L.lines.length)continue;const key=cu.id+'|'+ym;const g=groups.get(key)||{cu,ym,lines:[],alloc:[],paid:0,day:r.day,methods:new Set(),notes:new Set()};groups.set(key,g);const b0=g.lines.length;L.lines.forEach(l=>g.lines.push(l));
        if(v>0){if(L.exact)L.lines.forEach((l,j)=>g.alloc.push({li:b0+j,carId:l.carId,contractId:l.contractId,plate:l.plate,amount:lineAmt(l)}));g.paid+=v;g.methods.add(r.method)}
        if(r.comment)g.notes.add(r.comment)}continue}}
    const agg=!car;const n=/^\d+$/.exec(r.plate.trim());
    const label=agg?(r.plate.includes('سيار')?r.plate.trim()+' (إجمالي)':n?(+n[0]>1?n[0]+' سيارات (إجمالي)':'سيارة بدون رقم لوحة'):r.plate.trim()):car.plate;
    for(const[ym,v]of Object.entries(r.months)){const key=cu.id+'|'+ym;const g=groups.get(key)||{cu,ym,lines:[],alloc:[],paid:0,day:r.day,methods:new Set(),notes:new Set()};groups.set(key,g);
      const[ms,me]=monthOf(ym+'-01');const amt=v>0?v:r.monthly;
      g.lines.push({carId:car?.id||'',contractId:k?.id||'',plate:label,vin:car?.chassis||'',desc:car?[car.make,car.model,car.color].filter(Boolean).join(' '):('أقساط '+r.customer),mode:'m',qty:1,start:ms,end:me,rate:amt});
      if(v>0){g.alloc.push({li:g.lines.length-1,carId:car?.id||'',contractId:k?.id||'',plate:label,amount:v});g.paid+=v;g.methods.add(r.method)}
      if(r.comment)g.notes.add((agg?'':label+': ')+r.comment)}}
  const list=[...groups.values()].sort((a,b)=>a.ym.localeCompare(b.ym)||String(a.cu.name).localeCompare(String(b.cu.name),'ar'));
  let ino=nextNo('invoices'),pno=nextNo('payments');const out={customers:newCu,invoices:[],payments:[],delPay:[]};
  const MET={'لينك':'لينك','استقطاع':'استقطاع','شيك':'شيك','كي نت':'كي نت'};
  for(const g of list){const iid='hi_'+g.cu.id+'_'+g.ym,old=byId('invoices',iid);
    out.invoices.push({id:iid,hist:1,no:old?old.no:ino++,date:monthOf(g.ym+'-01')[1],customerId:g.cu.id,cid:'',billTo:g.cu.name,loc:'',phone:g.cu.phone||'',comments:'أقساط شهر '+mName(g.ym)+(g.notes.size?' — '+[...g.notes].join(' / '):''),notes:'',lines:g.lines,total:+g.lines.reduce((a,l)=>a+lineAmt(l),0).toFixed(3),pFrom:g.lines[0].start,pTo:g.lines[0].end});
    const pid='hp_'+g.cu.id+'_'+g.ym,op=byId('payments',pid);
    if(g.paid>0){const last=+monthOf(g.ym+'-01')[1].slice(8),m=[...g.methods][0]||'';
      out.payments.push({id:pid,hist:1,no:op?op.no:pno++,date:g.ym+'-'+pad(Math.min(g.day||1,last)),invoiceId:iid,contractId:'',amount:+g.paid.toFixed(3),method:MET[m]||'',ref:MET[m]?'':m,note:'قسط شهر '+mName(g.ym),alloc:g.alloc})}
    else if(op){if(DRY)out.delPay.push(pid);else await del('payments',pid)}}
  if(DRY)return out;const n=await bulk(out);await putSettings({paidImported:2});return{n,inv:out.invoices.length,pay:out.payments.length}}
/* one-time: re-import the aggregate rows that can now be split per car (e.g. الشركة الاهلية: 6 cars) */
let PSPLIT=false;
async function autoSplitPaid(){if(PSPLIT||S.paidSplit===2||!canWrite||!isAdmin()||!(mode==='local'||SLOADED)||!D.payments.some(p=>p.hist))return;PSPLIT=true;
  try{const cust=new Map(D.customers.map(c=>[normN(c.name),c]));const rows=paidSeed().filter(r=>{const cu=cust.get(normN(r.customer));return cu&&!D.cars.some(c=>normP(c.plate)===normP(r.plate))&&paidExpand(cu,r)});
    if(rows.length){for(const r of rows){const cu=cust.get(normN(r.customer)),ks=paidExpand(cu,r);for(const ym of Object.keys(r.months))if(!paidLines(ks,ym,r.months[ym]).lines.length){const iv=byId('invoices','hi_'+cu.id+'_'+ym);if(iv)await del('invoices',iv.id);const pp=byId('payments','hp_'+cu.id+'_'+ym);if(pp)await del('payments',pp.id)}}
      await importPaid(rows)}
    await putSettings({paidSplit:2});if(rows.length)toast('فُصّلت فواتير الأقساط سيارةً سيارة: '+rows.map(r=>r.customer).join('، '))}catch(e){PSPLIT=false}}
async function autoPaid(){if(S.paidImported===2||!canWrite||!D.cars.some(c=>c.fleet))return;try{const r=await importPaid(paidSeed());toast('أُضيفت الأقساط المسددة: '+r.pay+' سند قبض و'+r.inv+' فاتورة شهرية')}catch(e){toast('تعذّر إضافة الأقساط المسددة')}}
EXTRA.paidSeed=async()=>{try{const r=await importPaid(paidSeed());toast('تم: '+r.pay+' سند قبض و'+r.inv+' فاتورة شهرية')}catch(e){toast('تعذّر الاستيراد')}};

