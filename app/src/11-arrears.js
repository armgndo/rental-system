/* ================= arrears per car ================= */
function arrearsData(){const td=today(),rows=new Map();
  D.invoices.forEach(i=>{if(String(i.date||'')>td)return;const pd=linePaid(i);
    (i.lines||[]).forEach((l,j)=>{const a=lineAmt(l),r=a-pd[j];const key=l.carId||('u|'+(i.customerId||'')+'|'+l.plate);
      const o=rows.get(key)||{key,carId:l.carId,plate:l.plate,desc:l.desc,customerId:i.customerId,inv:0,paid:0,bal:0,months:[],items:[]};rows.set(key,o);
      if(i.customerId)o.customerId=i.customerId;o.inv+=a;o.paid+=pd[j];o.bal+=r;o.items.push({i,j,l,a,p:pd[j],r});
      if(r>0.0005)o.months.push(String(l.start||i.date).slice(0,7))})});
  D.payments.forEach(p=>{if(!p.invoiceId)return;const iv=byId('invoices',p.invoiceId);if(!iv)return;payShares(iv,p).forEach((v,j)=>{if(v<=0.0005)return;const l=iv.lines[j];const key=l.carId||('u|'+(iv.customerId||'')+'|'+l.plate);const o=rows.get(key);if(o&&(!o.lastPay||p.date>o.lastPay))o.lastPay=p.date})});
  return [...rows.values()]}
R.arrears=function(){const f=Q.af||'late',cf=Q.acu||'';const all=arrearsData();
  const list=all.filter(o=>(f==='all'||o.bal>0.0005)&&(!cf||o.customerId===cf)&&match(o.plate,o.desc,byId('customers',o.customerId)?.name)).sort((a,b)=>b.bal-a.bal);
  const tot=all.reduce((a,o)=>a+(o.bal>0?o.bal:0),0),cars=all.filter(o=>o.bal>0.0005).length,cus=new Set(all.filter(o=>o.bal>0.0005).map(o=>o.customerId)).size;
  const cuOpts=[['','كل العملاء'],...[...new Set(all.map(o=>o.customerId))].map(id=>[id,byId('customers',id)?.name||'—']).sort((a,b)=>String(a[1]).localeCompare(String(b[1]),'ar'))];
  return top('المتأخرات على السيارات',`${allow('upXlsx')?'<button class="btn" data-a="upXlsx">⬆ رفع شيت Excel</button>':''}<button class="btn" data-a="xArrears">تصدير Excel</button>`)+
  `<div class="kpis"><div class="kpi warn"><span class="muted small">إجمالي المتأخرات</span><span class="v">${M(tot)}</span></div><div class="kpi"><span class="muted small">سيارات عليها متأخرات</span><span class="v num">${cars}</span></div><div class="kpi"><span class="muted small">عملاء عليهم متأخرات</span><span class="v num">${cus}</span></div></div>`+
  search('بحث باللوحة أو العميل…',sel('af',[['late','المتأخرة فقط'],['all','كل السيارات المفوترة']],f)+sel('acu',cuOpts,cf))+
  `<p class="muted small" style="margin-top:-6px">تُحسب من الفواتير حتى اليوم ومن توزيع سندات القبض على كل سيارة. الأسطر المكتوب بجانبها «إجمالي» مسجلة على العميل بدون تقسيم على السيارات.</p>`+
  table(['اللوحة','العميل','المفوتر','المدفوع','المتأخر','أشهر غير مسددة','آخر دفعة',''],list.map(o=>{const cu=byId('customers',o.customerId);return `<tr><td class="num"><b>${esc(o.plate)}</b><br><span class="muted small">${esc(o.desc)}</span></td><td>${esc(cu?.name)}</td><td class="r">${M(o.inv)}</td><td class="r">${M(o.paid)}</td><td class="r" style="${o.bal>0.0005?'color:var(--r);font-weight:700':''}">${M(o.bal)}</td><td><span class="num">${o.months.length}</span>${o.months.length?'<br><span class="muted small num">'+(o.months.length>4?'… ':'')+o.months.slice(-4).map(m=>mName(m)).join('، ')+'</span>':''}</td><td class="num">${o.lastPay?fmtD(o.lastPay):'—'}</td><td><div class="acts">${A('arrCar',o.key,'التفاصيل','p')}</div></td></tr>`}),'لا توجد متأخرات.')};
function arrCar(key){const o=arrearsData().find(x=>x.key===key);if(!o)return;const cu=byId('customers',o.customerId);
  openDlg('متأخرات '+o.plate,`<p class="muted">${esc(cu?.name)} · ${esc(o.desc)}</p><div class="sum"><div><span>المفوتر</span><b>${M(o.inv)}</b></div><div><span>المدفوع</span><b>${M(o.paid)}</b></div><div class="t"><span>المتأخر</span><b>${M(o.bal)}</b></div></div>
  <h3 style="margin:16px 0 6px">شهراً بشهر</h3>${table(['الشهر','الفاتورة','المبلغ','المدفوع','المتبقي',''],o.items.slice().sort((a,b)=>String(b.l.start).localeCompare(a.l.start)).map(x=>`<tr><td class="num">${fdE(x.l.start)} ← ${fdE(x.l.end)}</td><td class="num">#${esc(x.i.no)}</td><td class="r">${M(x.a)}</td><td class="r">${M(x.p)}</td><td class="r" style="${x.r>0.0005?'color:var(--r);font-weight:700':''}">${M(x.r)}</td><td><div class="acts">${x.r>0.0005&&canWrite?`<button class="btn s p" data-pay="${esc(x.i.id)}" data-j="${x.j}" data-r="${x.r.toFixed(3)}">قبض</button>`:''}<button class="btn s" data-open="${esc(x.i.id)}">الفاتورة</button></div></td></tr>`),'لا توجد فواتير.')}`,`<button class="btn" data-c>إغلاق</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  dlg.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{dlg.close();EXTRA.openInv(b.dataset.open)});
  dlg.querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>{const i=byId('invoices',b.dataset.pay),j=+b.dataset.j,r=num(b.dataset.r);payInv(i.id);$('#f_amount').value=r.toFixed(3);$('#f_note').value='قسط '+(i.lines[j].plate||'')+' — فاتورة #'+i.no;$('#f_amount').dispatchEvent(new Event('input'));const m=$('#al_mode');if(m){m.value='manual';m.dispatchEvent(new Event('change'));document.querySelectorAll('.al').forEach(x=>{x.value=+x.dataset.j===j?r.toFixed(3):'0';x.dispatchEvent(new Event('input'))})}})}
async function xArrears(){const all=arrearsData().filter(o=>o.bal>0.0005).sort((a,b)=>b.bal-a.bal);
  await saveX('Arrears-'+today()+'.xlsx',[{name:'المتأخرات',opt:{rtl:true},rows:[['اللوحة','الوصف','العميل','المفوتر','المدفوع','المتأخر','عدد الأشهر','الأشهر غير المسددة','آخر دفعة'],...all.map(o=>[o.plate,o.desc,byId('customers',o.customerId)?.name||'',x3(o.inv),x3(o.paid),x3(o.bal),o.months.length,o.months.map(mName).join(' ، '),o.lastPay?fmtD(o.lastPay):''])]},
    {name:'تفاصيل شهرية',opt:{rtl:true},rows:[['اللوحة','العميل','من','إلى','الفاتورة','المبلغ','المدفوع','المتبقي'],...all.flatMap(o=>o.items.filter(x=>x.r>0.0005).map(x=>[o.plate,byId('customers',o.customerId)?.name||'',fdE(x.l.start),fdE(x.l.end),xn(x.i.no),x3(x.a),x3(x.p),x3(x.r)]))]}])}
Object.assign(EXTRA,{arrCar,xArrears,
  editClose:id=>{const k=byId('contracts',id);if(k)closeForm(k)},
  reopenK:id=>{const k=byId('contracts',id);if(!k)return;ask('إعادة فتح العقد #'+k.no+'؟ ستعود السيارة «مؤجرة».',async()=>{const o={...k,closed:false};delete o.returnAt;await put('contracts',o);toast('أُعيد فتح العقد')})},
  users:()=>{location.hash='users'}});

