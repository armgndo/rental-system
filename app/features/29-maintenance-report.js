
/* ===== car maintenance report: maintenance entries (expenses of type صيانة / قطع غيار), per-car summary, service due, print & excel ===== */
OPT.mtype=['تغيير زيت وفلاتر','فحص دوري','فرامل','إطارات','بطارية','كهرباء','ميكانيك','ناقل حركة (جير)','تكييف','سمكرة وصبغ','زجاج','غسيل وتلميع','أخرى'];
const MCAT=['صيانة','قطع غيار'];
(()=>{const f=SCHEMA.expenses.f,ix=k=>f.findIndex(x=>x[0]===k);
  if(ix('mtype')<0)f.splice(ix('category')+1,0,['mtype','نوع الصيانة',{o:OPT.mtype}]);
  if(ix('nextKm')<0)f.splice(ix('km')+1,0,['nextKm','الصيانة الجاية عند عداد',{t:'number'}]);
  if(ix('invNo')<0)f.splice(ix('vendor')+1,0,['invNo','رقم فاتورة الكراج']);})();
const _put29=put;put=async function(col,obj){const r=await _put29(col,obj);
  if(col==='expenses'&&obj&&obj.carId&&num(obj.nextKm)>0){const c=byId('cars',obj.carId);if(c&&num(c.nextServiceKm)!==num(obj.nextKm))await _put29('cars',{...c,nextServiceKm:num(obj.nextKm),...(num(obj.km)>num(c.km)?{km:num(obj.km)}:{})})}return r};
ICON.maint='M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z';
VIEWS.splice(Math.max(0,VIEWS.findIndex(v=>v[0]==='expenses')+1)||VIEWS.length,0,['maint','تقرير الصيانة']);NOREP.add('maint');
const mFrom=()=>Q.mFrom||(today().slice(0,4)+'-01-01'),mTo=()=>Q.mTo||today();
function mData(){const f=mFrom(),t=mTo(),car=Q.mCar||'',ty=Q.mType||'',all=!!Q.mAll;
  const rows=D.expenses.filter(e=>e.carId&&(all||MCAT.includes(e.category))&&d10(e.date)>=f&&d10(e.date)<=t&&(!car||e.carId===car)&&(!ty||e.mtype===ty)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const by={};rows.forEach(e=>{(by[e.carId]=by[e.carId]||[]).push(e)});
  const cars=D.cars.filter(c=>!car||c.id===car).filter(c=>by[c.id]||(!ty&&num(c.nextServiceKm)>0&&!['مباعة','سكراب'].includes(c.status)));
  const sum=cars.map(c=>{const L=by[c.id]||[],last=L[0],allL=D.expenses.filter(e=>e.carId===c.id&&MCAT.includes(e.category)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    const nx=num(c.nextServiceKm),left=nx>0?nx-num(c.km):null;return {c,n:L.length,cost:L.reduce((a,e)=>a+num(e.amount),0),last:allL[0],nx,left}}).sort((a,b)=>(a.left??1e9)-(b.left??1e9)||b.cost-a.cost);
  return {rows,sum,f,t}}
const leftTxt=s=>s.left==null?'—':s.left<=0?`<b style="color:var(--r)">متأخرة ${Math.abs(s.left).toLocaleString('en')} كم</b>`:s.left<=500?`<b style="color:#b45309">باقي ${s.left.toLocaleString('en')} كم</b>`:`باقي ${s.left.toLocaleString('en')} كم`;
const t29=(h,R,e)=>table(h,R.map(r=>'<tr>'+r.map((v,i)=>`<td data-l="${esc(h[i])}">${v??''}</td>`).join('')+'</tr>'),e||'مفيش بيانات.');
R.maint=function(){if(mode==='cloud'&&!LOADED)return '<p class="muted" style="padding:40px 0">جارٍ تحميل البيانات…</p>';
  const {rows,sum,f,t}=mData(),tot=rows.reduce((a,e)=>a+num(e.amount),0),due=sum.filter(s=>s.left!=null&&s.left<=500).length;
  const carSel=`<select id="mCar"><option value="">كل السيارات</option>${D.cars.slice().sort((a,b)=>String(a.plate).localeCompare(String(b.plate),'en',{numeric:true})).map(c=>`<option value="${esc(c.id)}"${Q.mCar===c.id?' selected':''}>${esc(c.plate)} · ${esc(carName(c))}</option>`).join('')}</select>`;
  return `<section class="card"><div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between"><div><h2 style="margin:0">تقرير صيانة السيارات</h2><p class="muted small" style="margin:4px 0 0">من سجلات المصروفات اللي بندها «صيانة» أو «قطع غيار» ومربوطة بسيارة.</p></div>
   <div style="display:flex;flex-wrap:wrap;gap:8px">${canWrite?'<button class="btn p" data-a="mNew">+ تسجيل صيانة</button>':''}<button class="btn" data-a="mPrint">🖨 طباعة / PDF</button><button class="btn" data-a="mXls">⬇ Excel</button></div></div>
   <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-top:12px"><label class="small">من<br><input type="date" id="mFrom" value="${f}"></label><label class="small">إلى<br><input type="date" id="mTo" value="${t}"></label><label class="small">السيارة<br>${carSel}</label>
   <label class="small">نوع الصيانة<br><select id="mType"><option value="">الكل</option>${OPT.mtype.map(x=>`<option${Q.mType===x?' selected':''}>${x}</option>`).join('')}</select></label><label class="ck small"><input type="checkbox" id="mAll"${Q.mAll?' checked':''}> كل مصروفات السيارة (وقود، غسيل…)</label></div>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:14px">${[['تكلفة الصيانة',M(tot)],['عدد عمليات الصيانة',rows.length],['سيارات اتعملها صيانة',new Set(rows.map(e=>e.carId)).size],['محتاجة صيانة قريب',due]].map(([a,b])=>`<div class="kpi"><span class="muted small">${a}</span><span class="v">${b}</span></div>`).join('')}</div></section>
   <section class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">ملخص كل سيارة</h3>${t29(['اللوحة','السيارة','العمليات','التكلفة','آخر صيانة','العداد الحالي','الصيانة الجاية','الحالة',''],sum.map(s=>[`<b class="num">${esc(s.c.plate)}</b>`,esc(carName(s.c)),s.n,M(s.cost),s.last?fmtD(s.last.date)+(s.last.mtype?'<br><span class="muted small">'+esc(s.last.mtype)+'</span>':''):'—',num(s.c.km).toLocaleString('en'),s.nx?s.nx.toLocaleString('en'):'—',leftTxt(s),`<button class="btn s" data-a="mCarRep" data-id="${esc(s.c.id)}">تقرير السيارة</button>`]),'مفيش صيانة متسجلة في الفترة دي.')}</section>
   <section class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">تفاصيل الصيانة</h3>${t29(['التاريخ','اللوحة','نوع الصيانة','البند','الكراج / الجهة','رقم الفاتورة','العداد','البيان','المبلغ',''],rows.map(e=>{const c=byId('cars',e.carId)||{};return [fmtD(e.date),`<span class="num">${esc(c.plate||'')}</span>`,esc(e.mtype||''),esc(e.category),esc(e.vendor||''),`<span class="num">${esc(e.invNo||'')}</span>`,e.km?num(e.km).toLocaleString('en'):'',esc(e.note||''),M(e.amount),canWrite?`<button class="btn s" data-a="editexpenses" data-id="${esc(e.id)}">تعديل</button>`:'']}),'مفيش سجلات صيانة.')}</section>`};
['mFrom','mTo','mCar','mType','mAll'].forEach(id=>document.addEventListener('change',e=>{if(e.target&&e.target.id===id){Q[id]=e.target.type==='checkbox'?e.target.checked:e.target.value;render()}}));
EXTRA.mNew=()=>{edit('expenses',{date:today(),category:'صيانة',carId:Q.mCar||''});const h=dlg.querySelector('.dh h2');if(h)h.textContent='تسجيل صيانة سيارة'};
EXTRA.mCarRep=id=>{Q.mCar=id;render();scrollTo(0,0)};
/* print: letterhead pages */
function mPrintHTML(){const {rows,sum,f,t}=mData(),tot=rows.reduce((a,e)=>a+num(e.amount),0),car=Q.mCar&&byId('cars',Q.mCar);
  const B=[{h:`<div class="ti" style="text-align:center;font-weight:800;font-size:18px;margin:4px 0 2px">تقرير صيانة ${car?'السيارة '+esc(car.plate)+' — '+esc(carName(car)):'السيارات'}</div><p style="text-align:center;margin:0 0 8px;font-size:12px">الفترة من ${fmtD(f)} إلى ${fmtD(t)}${Q.mType?' · '+esc(Q.mType):''} · الإجمالي <b>${M(tot)}</b> د.ك · ${rows.length} عملية</p>`,keep:1}];
  const th='style="background:#eef1f6;color:#000;border:1px solid #000;padding:3px 5px;font-size:11px;text-align:right"',td='style="color:#000;border:1px solid #000;padding:2px 5px;font-size:11px"';
  const tb=(h,R)=>`<table style="width:100%;border-collapse:collapse;margin:0 0 8px"><tr>${h.map(x=>`<th ${th}>${x}</th>`).join('')}</tr>${R.map(r=>`<tr>${r.map(v=>`<td ${td}>${v}</td>`).join('')}</tr>`).join('')}</table>`;
  if(sum.length){B.push({h:'<b style="font-size:13px">ملخص كل سيارة</b>',keep:1});for(let i=0;i<sum.length;i+=22)B.push({h:tb(['اللوحة','السيارة','العمليات','التكلفة','آخر صيانة','العداد','الصيانة الجاية','الحالة'],sum.slice(i,i+22).map(s=>[esc(s.c.plate),esc(carName(s.c)),s.n,M(s.cost),s.last?fmtD(s.last.date):'—',num(s.c.km).toLocaleString('en'),s.nx?s.nx.toLocaleString('en'):'—',leftTxt(s).replace(/<[^>]+>/g,'')]))})}
  if(rows.length){B.push({h:'<b style="font-size:13px">تفاصيل الصيانة</b>',keep:1});for(let i=0;i<rows.length;i+=24)B.push({h:tb(['التاريخ','اللوحة','نوع الصيانة','الكراج','فاتورة','العداد','البيان','المبلغ'],rows.slice(i,i+24).map(e=>{const c=byId('cars',e.carId)||{};return [fmtD(e.date),esc(c.plate||''),esc(e.mtype||e.category),esc(e.vendor||''),esc(e.invNo||''),e.km?num(e.km).toLocaleString('en'):'',esc(e.note||''),M(e.amount)]}))})}
  if(!sum.length&&!rows.length)B.push({h:'<p>مفيش سجلات صيانة في الفترة دي.</p>'});
  return `${LHCSS}<div class="kc">${lhPaginate(B,'تقرير صيانة')}</div>`}
EXTRA.mPrint=()=>{SENDK=null;showPrint(mPrintHTML(),'تقرير-صيانة-'+mTo())};
EXTRA.mXls=async()=>{const {rows,sum,f,t}=mData();
  const s1=[['اللوحة','السيارة','عدد العمليات','التكلفة','آخر صيانة','العداد الحالي','الصيانة الجاية عند','الكيلومترات الباقية'],...sum.map(s=>[s.c.plate,carName(s.c),s.n,num(s.cost),s.last?d10(s.last.date):'',num(s.c.km),s.nx||'',s.left??''])];
  const s2=[['التاريخ','اللوحة','السيارة','نوع الصيانة','البند','الكراج / الجهة','رقم الفاتورة','العداد','الصيانة الجاية','البيان','المبلغ'],...rows.map(e=>{const c=byId('cars',e.carId)||{};return [d10(e.date),c.plate||'',carName(c),e.mtype||'',e.category,e.vendor||'',e.invNo||'',num(e.km)||'',num(e.nextKm)||'',e.note||'',num(e.amount)]})];
  const blob=workbook([{name:'ملخص السيارات',rows:s1,opt:{rtl:true}},{name:'تفاصيل الصيانة',rows:s2,opt:{rtl:true}}]);await download('تقرير-الصيانة-'+f+'-'+t+'.xlsx',blob,blob.type)};
const _allow29=allow;allow=function(a){if(a==='mNew')return !!canWrite;if(['mPrint','mXls','mCarRep'].includes(a))return true;return _allow29(a)};
Object.assign(EN,{"تقرير الصيانة":"Maintenance report","تقرير صيانة السيارات":"Car maintenance report","+ تسجيل صيانة":"+ Log maintenance","نوع الصيانة":"Service type","الصيانة الجاية عند عداد":"Next service at km","رقم فاتورة الكراج":"Garage invoice no.","ملخص كل سيارة":"Per-car summary","تفاصيل الصيانة":"Maintenance details","تقرير السيارة":"Car report","تكلفة الصيانة":"Maintenance cost","عدد عمليات الصيانة":"Jobs","سيارات اتعملها صيانة":"Cars serviced","محتاجة صيانة قريب":"Service due soon"});
