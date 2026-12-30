/* ---------- printing ---------- */
const head=()=>`<div class="hd"><div><b style="font-size:18px">${esc(S.company)}</b><br>${esc(S.address)}</div><div style="text-align:left">${esc(S.phone)}</div></div>`;
function showPrint(html,name){
  $('#printArea').innerHTML=html;
  openDlg('معاينة الطباعة',`<div style="border:1px solid var(--line);border-radius:10px;overflow:auto;max-height:60vh">${html}</div>`,`<button class="btn p" id="pr">طباعة</button><button class="btn" id="dl">تنزيل للطباعة</button><button class="btn" data-c>إغلاق</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  $('#pr').onclick=()=>{try{dlg.close();window.print()}catch(e){}setTimeout(()=>{if(window.claude)toast('إن لم تظهر نافذة الطباعة، استخدم «تنزيل للطباعة»')},800)};
  $('#dl').onclick=()=>{const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n');const doc=`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(name)}</title><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;700&display=swap" rel="stylesheet"><style>body{font-family:"IBM Plex Sans Arabic",Tahoma,sans-serif;margin:20px}${css.match(/\.doc[^}]*}/g).join('')} table{width:100%;border-collapse:collapse}.num{direction:ltr;unicode-bidi:isolate}</style></head><body onload="print()">${html}</body></html>`;download(name+'.html',doc,'text/html')}}
function printContract(k){
  const cu=byId('customers',k.customerId)||{},c=byId('cars',k.carId)||{},x=calc(k);
  const row=(a,b,cc,d)=>`<tr><th>${a}</th><td>${b}</td><th>${cc}</th><td>${d}</td></tr>`;
  showPrint(`<div class="doc">${head()}<h2>عقد تأجير سيارة رقم ${esc(k.no)}</h2>
<table>${row('المستأجر',esc(cu.name),'الرقم المدني',esc(cu.civilId))}${row('الهاتف',esc(cu.phone),'الجنسية',esc(cu.nationality))}${row('رقم الرخصة',esc(cu.licenseNo),'انتهاء الرخصة',fmtD(cu.licenseExp))}${row('السيارة',esc(carName(c)),'رقم اللوحة',esc(c.plate))}${row('اللون',esc(c.color),'سائق إضافي',esc(k.driver2))}${row('الخروج',fmtDT(k.start),'الإرجاع المتوقع',fmtDT(k.end))}${row('عداد الخروج',esc(k.kmOut),'الوقود',esc(k.fuelOut))}${k.closed?row('الإرجاع الفعلي',fmtDT(k.returnAt),'عداد الإرجاع',esc(k.kmIn)):''}${row('نوع التأجير',esc(k.plan),'السعر',money(k.rate))}${row('كم مسموح يومياً',num(k.kmLimit)?esc(k.kmLimit):'مفتوح','الكيلو الزائد',money(k.extraKmPrice))}</table>
<table>${row('المدة',x.days+' يوم','الإيجار',money(x.rent))}${row('إضافات',money(k.extras),'خصم',money(k.discount))}${k.closed?row('كيلو زائد',money(x.extraKmCost),'أضرار ووقود',money(num(k.damages)+num(k.fuelCharge))):''}${x.fines?row('مخالفات',money(x.fines),'',''):''}${row('الإجمالي',`<b>${money(x.total)} ${esc(S.cur)}</b>`,'المدفوع',money(x.paid))}${row('المتبقي',`<b>${money(x.bal)} ${esc(S.cur)}</b>`,'','')}</table>
${k.notes?`<p><b>ملاحظات:</b> ${esc(k.notes)}</p>`:''}<div class="terms">${esc(S.terms)}</div><div class="sig"><span>توقيع المستأجر: ..................</span><span>توقيع الموظف: ..................</span></div></div>`,'عقد-'+k.no)}
function printReceipt(p){
  const k=byId('contracts',p.contractId)||{},iv=byId('invoices',p.invoiceId),cu=byId('customers',k.customerId||iv?.customerId)||{name:iv?.billTo};
  showPrint(`<div class="doc">${head()}<h2>سند قبض رقم ${esc(p.no)}</h2><table><tr><th>التاريخ</th><td>${fmtD(p.date)}</td><th>المبلغ</th><td><b>${money(p.amount)} ${esc(S.cur)}</b></td></tr><tr><th>استلمنا من</th><td colspan="3">${esc(cu.name)}</td></tr><tr><th>مبلغ وقدره</th><td colspan="3">${esc(tafqit(p.amount))}</td></tr><tr><th>وذلك عن</th><td colspan="3">${esc(p.note||(iv?'دفعة لحساب الفاتورة #'+iv.no:'دفعة لحساب عقد التأجير #'+k.no))}</td></tr><tr><th>طريقة الدفع</th><td>${esc(p.method)}</td><th>المرجع</th><td>${esc(p.ref)}</td></tr></table>${allocTable(p)}<div class="sig"><span>المستلم: ..................</span><span>المحاسب: ..................</span></div></div>`,'سند-'+p.no)}
async function download(name,text,type){
  let dl=null;try{dl=window.claude&&await window.claude.use('downloads')}catch(e){}
  if(dl){try{await dl.save({filename:name,data:text})}catch(e){toast('لم يتم التنزيل')}return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()}catch(e){toast('التنزيل غير متاح هنا')}}

