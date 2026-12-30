/* ---------- forms ---------- */
const OPT={
  category:['اقتصادية','متوسطة','عائلية','فاخرة','دفع رباعي','بيك أب','باص'],
  status:['متاحة','صيانة','موقوفة','معرض','مباعة','سكراب'],
  method:['نقدي','كي نت','لينك','استقطاع','تحويل بنكي','شيك','بطاقة ائتمان'],
  expcat:['وقود','صيانة','قطع غيار','تأمين','ترخيص','غسيل','رواتب','إيجار','أخرى'],
  fuel:['ممتلئ','3/4','1/2','1/4','فارغ'],plan:['يومي','أسبوعي','شهري'],
  nat:['كويتي','سعودي','مصري','هندي','باكستاني','فلبيني','سوري','أردني','لبناني','بنغلاديشي','أخرى']};
const carOpts=(cur,onlyFree)=>D.cars.filter(c=>!onlyFree||c.id===cur||(!activeK(c.id)&&(c.status||'متاحة')==='متاحة')).map(c=>[c.id,c.plate+' — '+carName(c)]);
const SCHEMA={
 cars:{one:'سيارة',f:[['plate','رقم اللوحة',{req:1}],['make','الماركة'],['model','الطراز'],['year','سنة الصنع',{t:'number'}],['color','اللون'],['category','الفئة',{o:OPT.category}],['daily','سعر اليوم',{t:'money'}],['weekly','سعر الأسبوع',{t:'money'}],['monthly','سعر الشهر',{t:'money'}],['km','قراءة العداد (كم)',{t:'number'}],['nextServiceKm','موعد الصيانة القادمة (كم)',{t:'number'}],['insExp','انتهاء التأمين',{t:'date'}],['insurer','شركة التأمين'],['insStart','بداية التأمين',{t:'date'}],['insCost','قيمة التأمين',{t:'money'}],['tplExp','انتهاء التأمين ضد الغير',{t:'date'}],['regExp','انتهاء الدفتر',{t:'date'}],['driver','المستخدم (السائق)'],['driverCivil','الرقم المدني للمستخدم'],['driverSince','تاريخ استلام المستخدم',{t:'date'}],['chassis','رقم الشاصي (VIN)'],['owner','المالك'],['status','الحالة',{o:OPT.status}],['notes','ملاحظات',{t:'area'}]]},
 customers:{one:'عميل',f:[['name','الاسم الكامل',{req:1}],['civilId','الرقم المدني'],['phone','الهاتف',{req:1}],['phone2','هاتف آخر'],['email','البريد الإلكتروني',{t:'email'}],['nationality','الجنسية',{o:OPT.nat}],['licenseNo','رقم رخصة القيادة'],['licenseExp','انتهاء الرخصة',{t:'date'}],['civilExp','انتهاء البطاقة المدنية',{t:'date'}],['company','جهة العمل'],['address','عنوان السكن',{w:1}],['workAddress','عنوان العمل',{w:1}],['blacklist','قائمة سوداء (منع التأجير)',{t:'check'}],['notes','ملاحظات',{t:'area'}]]},
 payments:{one:'سند قبض',f:[['date','التاريخ',{t:'date',req:1,def:today}],['contractId','العقد',{o:()=>D.contracts.slice().sort((a,b)=>b.no-a.no).map(k=>[k.id,kLabel(k)])}],['invoiceId','أو الفاتورة',{o:()=>D.invoices.slice().sort((a,b)=>num(b.no)-num(a.no)).map(i=>[i.id,'فاتورة #'+i.no+' — '+(i.billTo||'')+' — '+money(invTot(i))])}],['amount','المبلغ',{t:'money',req:1}],['method','طريقة الدفع',{o:OPT.method}],['ref','رقم المرجع / الشيك'],['note','البيان',{w:1}]]},
 expenses:{one:'مصروف',f:[['date','التاريخ',{t:'date',req:1,def:today}],['category','البند',{o:OPT.expcat,req:1}],['carId','السيارة (اختياري)',{o:()=>carOpts()}],['amount','المبلغ',{t:'money',req:1}],['km','قراءة العداد',{t:'number'}],['vendor','الجهة / الكراج'],['note','البيان',{w:1}]]},
 fines:{one:'مخالفة',f:[['date','تاريخ المخالفة',{t:'date',req:1,def:today}],['carId','السيارة',{o:()=>carOpts(),req:1}],['violation','نوع المخالفة',{req:1}],['location','المكان'],['amount','المبلغ',{t:'money',req:1}],['contractId','العقد وقت المخالفة',{o:()=>D.contracts.map(k=>[k.id,kLabel(k)])}],['charge','تحميلها على العميل في العقد',{t:'check'}],['paid','مسددة للإدارة',{t:'check'}]]}};
function field([k,l,o={}],v){
  const id='f_'+k,req=o.req?' required':'';
  if(o.t==='check')return `<label class="ck"><input type="checkbox" id="${id}"${v?' checked':''}> ${esc(l)}</label>`;
  let inp;
  if(o.o){const list=typeof o.o==='function'?o.o():o.o.map(x=>[x,x]);inp=`<select id="${id}"${req}><option value="">—</option>${list.map(([a,b])=>`<option value="${esc(a)}"${String(v??'')===String(a)?' selected':''}>${esc(b)}</option>`).join('')}</select>`}
  else if(o.t==='area')inp=`<textarea id="${id}">${esc(v)}</textarea>`;
  else{const t=o.t==='money'||o.t==='number'?'number':o.t||'text';inp=`<input id="${id}" type="${t}"${o.t==='money'?' step="0.001" min="0" inputmode="decimal"':o.t==='number'?' step="1" min="0" inputmode="numeric"':''} value="${esc(v)}"${req}>`}
  return `<label class="${o.w||o.t==='area'?'w':''}">${esc(l)}${o.req?' *':''}${inp}</label>`}
const readF=fs=>{const o={};fs.forEach(([k,,x={}])=>{const e=document.getElementById('f_'+k);if(!e)return;o[k]=x.t==='check'?e.checked:(x.t==='money'||x.t==='number')?(e.value===''?'':num(e.value)):e.value.trim()});return o};
const missing=fs=>fs.filter(([k,,x={}])=>x.req&&(document.getElementById('f_'+k)?.value??'')==='').map(f=>f[1]);
const dlg=$('#dlg');
function openDlg(title,body,foot){dlg.innerHTML=`<div class="dh"><h2>${esc(title)}</h2><button class="btn s" data-x>إغلاق</button></div><div class="db">${body}<div class="err" id="err"></div></div><div class="df">${foot}</div>`;dlg.querySelector('[data-x]').onclick=()=>dlg.close();if(!dlg.open)dlg.showModal()}
function ask(text,yes){openDlg('تأكيد',`<p>${esc(text)}</p>`,`<button class="btn d" id="yes">نعم، احذف</button><button class="btn" id="no">إلغاء</button>`);$('#yes').onclick=async()=>{try{await yes();dlg.close()}catch(e){}};$('#no').onclick=()=>dlg.close()}
function edit(col,obj){
  const sc=SCHEMA[col],isNew=!obj;obj=obj||{};
  const fs=sc.f.map(f=>{const o=f[2]||{};return [f,obj[f[0]]??(o.def?o.def():o.t==='check'?false:'')]});
  openDlg((isNew?'إضافة ':'تعديل ')+sc.one,`<div class="form">${fs.map(([f,v])=>field(f,v)).join('')}</div>`,`<button class="btn p" id="save">حفظ</button><button class="btn" data-c>إلغاء</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  if(col==='payments'){allocUI.read=()=>({alloc:null});allocUI(obj)}
  if(col==='fines'){const sync=()=>{const k=contractForDate($('#f_carId').value,$('#f_date').value);if(k&&!$('#f_contractId').value){$('#f_contractId').value=k.id;$('#f_charge').checked=true}};$('#f_carId').onchange=sync;$('#f_date').onchange=sync}
  $('#save').onclick=async()=>{const m=missing(sc.f);if(m.length){$('#err').textContent='أكمل الحقول المطلوبة: '+m.join('، ');return}
    const o={...obj,...readF(sc.f)};if(col==='payments'&&!o.contractId&&!o.invoiceId){$('#err').textContent='اختر العقد أو الفاتورة';return}if(col==='payments'){const r=o.invoiceId?allocUI.read():{alloc:null};if(r.err){$('#err').textContent=r.err;return}o.alloc=r.alloc||null}
    if(col==='cars'&&D.cars.some(c=>c.plate===o.plate&&c.id!==o.id)){$('#err').textContent='رقم اللوحة مسجل لسيارة أخرى';return}
    if(col==='payments'&&!o.no)o.no=nextNo('payments');if(col==='journal'&&!o.no)o.no=nextNo('journal');
    if(col==='expenses'&&o.category==='صيانة'&&o.carId&&num(o.km)>0){const c=byId('cars',o.carId);if(c&&num(c.km)<num(o.km))await put('cars',{...c,km:num(o.km)})}
    try{const saved=await put(col,o);dlg.close();toast('تم الحفظ');if(col==='payments'&&isNew)printReceipt(saved)}catch(e){}}}

/* contract open / close */
function contractForm(k){
  const isNew=!k;k=k||{start:nowLocal(),plan:'يومي',kmLimit:S.kmLimit,extraKmPrice:S.extraKm,fuelOut:'ممتلئ'};
  if(isNew){const e=toDate(k.start);e.setDate(e.getDate()+1);k.end=e.getFullYear()+'-'+pad(e.getMonth()+1)+'-'+pad(e.getDate())+'T'+pad(e.getHours())+':'+pad(e.getMinutes())}
  const F=[['customerId','العميل',{o:()=>D.customers.filter(c=>!c.blacklist||c.id===k.customerId).map(c=>[c.id,c.name+' — '+(c.phone||'')]),req:1}],['carId','السيارة',{o:()=>carOpts(k.carId,true),req:1}],['start','تاريخ ووقت الخروج',{t:'datetime-local',req:1}],['end','موعد الإرجاع المتوقع',{t:'datetime-local',req:1}],['plan','نوع التأجير',{o:OPT.plan}],['rate','السعر لكل وحدة',{t:'money',req:1}],['kmOut','عداد الخروج',{t:'number'}],['fuelOut','الوقود عند الخروج',{o:OPT.fuel}],['kmLimit','الكيلومترات المسموحة يومياً (0 = مفتوح)',{t:'number'}],['extraKmPrice','سعر الكيلو الزائد',{t:'money'}],['extras','إضافات (سائق، توصيل، تأمين شامل)',{t:'money'}],['discount','خصم',{t:'money'}],['driver2','اسم السائق الثاني'],['driver2License','رخصة السائق الثاني'],['sponsorName','اسم الكفيل'],['sponsorCivil','الرقم المدني للكفيل'],['sponsorPhone','هاتف الكفيل'],['notes','ملاحظات وحالة السيارة',{t:'area'}]];
  F.push(['lease','عقد طويل الأجل (يُحاسَب بالفواتير الشهرية)',{t:'check'}],['months','مدة العقد (شهور)',{t:'number'}],['leaseType','نوع العقد',{o:['lease','lease to own']}],['payType','طريقة الدفع',{o:['شيك','لينك','استقطاع','نقدي','تحويل بنكي']}]);
  if(isNew)F.splice(12,0,['advance','دفعة مقدمة الآن',{t:'money'}]);
  openDlg(isNew?'عقد تأجير جديد':'تعديل العقد #'+k.no,`<div class="form">${F.map(f=>field(f,k[f[0]]??'')).join('')}</div><div class="sum" id="ksum"></div>`,`<button class="btn p" id="save">${isNew?'فتح العقد':'حفظ'}</button><button class="btn" data-c>إلغاء</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  const fill=()=>{const c=byId('cars',$('#f_carId').value);if(!c)return;const r=c[RATEKEY[$('#f_plan').value]];if(r!==undefined&&r!=='')$('#f_rate').value=r;if(isNew)$('#f_kmOut').value=c.km??''};
  $('#f_carId').onchange=fill;$('#f_plan').onchange=fill;
  const sm=()=>{const m=num($('#f_months').value),s=$('#f_start').value;if($('#f_lease').checked&&m>0&&s){const e=addMonths(s.slice(0,10),m);$('#f_end').value=e+'T'+(s.split('T')[1]||'09:00')}};$('#f_months').addEventListener('input',sm);$('#f_lease').addEventListener('change',()=>{if($('#f_lease').checked&&$('#f_plan').value==='يومي'){$('#f_plan').value='شهري';fill()}sm()});
  const upd=()=>{const o={...k,...readF(F),closed:false};if(o.lease){$('#ksum').innerHTML=`<div><span>القسط</span><b>${M(o.rate)}</b></div><div><span>المدة</span><b>${num(o.months)||'—'} شهر</b></div><div class="t"><span>إجمالي العقد</span><b>${M(num(o.rate)*num(o.months))}</b></div>`;$('#err').textContent='';return}const c=calc({...o,id:k.id||'_'});$('#ksum').innerHTML=`<div><span>المدة</span><b>${c.days} يوم</b></div><div><span>الإيجار</span><b>${M(c.rent)}</b></div><div><span>الإضافات − الخصم</span><b>${M(num(o.extras)-num(o.discount))}</b></div><div class="t"><span>الإجمالي المتوقع</span><b>${M(c.total)}</b></div>`;
    const cu=byId('customers',$('#f_customerId').value);const d=cu&&daysTo(cu.licenseExp);$('#err').textContent=cu&&d!==null&&d<0?'تنبيه: رخصة قيادة هذا العميل منتهية':''};
  dlg.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',upd));upd();
  $('#save').onclick=async()=>{const m=missing(F);if(m.length){$('#err').textContent='أكمل الحقول المطلوبة: '+m.join('، ');return}
    const o={...k,...readF(F)};if(toDate(o.end)<=toDate(o.start)){$('#err').textContent='موعد الإرجاع يجب أن يكون بعد الخروج';return}
    const adv=num(o.advance);delete o.advance;if(isNew){o.no=nextNo('contracts');o.closed=false;o.created=nowLocal()}
    try{const s=await put('contracts',o);if(isNew&&adv>0)await put('payments',{no:nextNo('payments'),date:today(),contractId:s.id,amount:adv,method:'نقدي',note:'دفعة مقدمة لعقد #'+s.no});dlg.close();toast(isNew?'تم فتح العقد #'+s.no:'تم الحفظ');if(isNew)printContract(s)}catch(e){}}}
function closeForm(k){
  const F=[['returnAt','تاريخ ووقت الإرجاع',{t:'datetime-local',req:1}],['kmIn','عداد الإرجاع',{t:'number',req:k.lease?0:1}],['fuelIn','الوقود عند الإرجاع',{o:OPT.fuel}],['fuelCharge','رسوم نقص الوقود',{t:'money'}],['damages','أضرار / تلفيات',{t:'money'}],['closeNotes','ملاحظات الاستلام',{t:'area'}]];
  const v={returnAt:nowLocal(),kmIn:k.kmOut,fuelIn:k.fuelOut,...k};
  openDlg('إغلاق العقد #'+k.no+' واستلام السيارة',`<div class="form">${F.map(f=>field(f,v[f[0]]??'')).join('')}</div><div class="sum" id="ksum"></div>`,`<button class="btn p" id="save">إغلاق العقد</button><button class="btn" data-c>إلغاء</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  const upd=()=>{const o={...k,...readF(F),closed:true};const c=calc(o);$('#ksum').innerHTML=`<div><span>المدة الفعلية</span><b>${c.days} يوم</b></div><div><span>المسافة</span><b class="num">${c.kmUsed.toLocaleString('en')} كم</b></div><div><span>كيلو زائد</span><b>${M(c.extraKmCost)}</b></div><div><span>الإيجار</span><b>${M(c.rent)}</b></div><div><span>المدفوع</span><b>${M(c.paid)}</b></div><div class="t"><span>المتبقي</span><b>${M(c.bal)}</b></div>`};
  dlg.querySelectorAll('input,select,textarea').forEach(e=>e.addEventListener('input',upd));upd();
  $('#save').onclick=async()=>{const m=missing(F);if(m.length){$('#err').textContent='أكمل الحقول المطلوبة: '+m.join('، ');return}
    const o={...k,...readF(F),closed:true};if(num(o.kmIn)<num(o.kmOut)){$('#err').textContent='عداد الإرجاع أقل من عداد الخروج';return}
    try{await put('contracts',o);const c=byId('cars',o.carId);if(c&&num(o.kmIn)>num(c.km))await put('cars',{...c,km:num(o.kmIn)});dlg.close();const b=calc(o).bal;toast(b>0.0005?'أُغلق العقد — متبقٍّ على العميل '+money(b):'أُغلق العقد')}catch(e){}}}
function payFor(k){edit('payments',null);$('#f_contractId').value=k.id;const b=calc(k).bal;if(b>0)$('#f_amount').value=b.toFixed(3);$('#f_note').value='دفعة لحساب عقد التأجير #'+k.no}

