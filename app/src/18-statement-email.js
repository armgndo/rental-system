/* ================= customer account statement — print / PDF (Universal brand) ================= */
const STCSS=`<style>
.st{font-family:"IBM Plex Sans Arabic",Tahoma,sans-serif;color:#111;direction:rtl;background:#fff;padding:26px 28px;width:100%;max-width:794px;box-sizing:border-box;margin:0 auto}
.st .hd{display:flex;align-items:center;gap:12px;background:#1f2f57;color:#fff;border-radius:10px;padding:10px 14px}
.st .hd img{width:58px;height:58px;border-radius:50%;background:#fff;padding:2px}
.st .hd .tt{flex:1}.st .hd b{font:800 21px Cairo,"IBM Plex Sans Arabic",sans-serif;display:block}.st .hd span{font:700 12.5px Manrope,sans-serif;letter-spacing:.05em;color:#c9d3ee}
.st .hd .co{font-size:11px;color:#c9d3ee;text-align:left;direction:ltr}
.st .info{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;margin:12px 0;font-size:12.5px;border:1.5px solid #1f2f57;border-radius:8px;padding:8px 12px}
.st .info span{color:#56617d}.st .info b{color:#1f2f57}
.st .sm{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}
.st .sm div{border:1.5px solid #1f2f57;border-radius:8px;padding:6px 10px;text-align:center}.st .sm span{display:block;font-size:11.5px;color:#56617d}.st .sm b{font:800 17px Manrope,sans-serif;color:#1f2f57}
.st .sm .bal{background:#1f2f57}.st .sm .bal span{color:#c9d3ee}.st .sm .bal b{color:#fff}
.st table{width:100%;border-collapse:collapse;font-size:11.5px}
.st th{background:#1f2f57;color:#fff;padding:5px 6px;font-weight:700;text-align:right}
.st td{border-bottom:1px solid #dde2ec;padding:4px 6px;vertical-align:top}
.st tr:nth-child(even) td{background:#f5f7fb}
.st td.n,.st th.n{text-align:left;direction:ltr;white-space:nowrap;font-family:Manrope,sans-serif}
.st tfoot td{background:#e9edf6!important;font-weight:800;color:#1f2f57;border-top:2px solid #1f2f57}
.st .ft{display:flex;justify-content:space-between;margin-top:26px;font-size:12px;color:#1f2f57;font-weight:700}
.st .ft small{display:block;color:#56617d;font-weight:400;font-size:10.5px;margin-top:2px}
.st .num{direction:ltr;unicode-bidi:isolate}.repbox .st{padding:0}
@media print{.st{width:auto;padding:10mm 12mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}.st tr{break-inside:avoid}}
</style>`;
function stmtRows(id){const R=[];const ks=D.contracts.filter(k=>k.customerId===id);const kid=new Set(ks.map(k=>k.id));
  ks.forEach(k=>{const c=calc(k),car=byId('cars',k.carId);const amt=k.lease?c.total-(LI().k[k.id]?.inv||0):c.total;if(Math.abs(amt)>0.0005)R.push({d:String(k.start).slice(0,10),doc:'عقد #'+k.no,desc:(k.lease?'رسوم وإضافات على العقد — ':'إيجار — ')+(car?.plate||''),dr:amt>0?amt:0,cr:amt<0?-amt:0})});
  const ivs=D.invoices.filter(i=>i.customerId===id||(i.lines||[]).some(l=>kid.has(l.contractId)));
  ivs.forEach(i=>{const own=i.customerId===id;const L=(i.lines||[]).filter(l=>own?!(l.contractId&&!kid.has(l.contractId)):kid.has(l.contractId));const t=L.reduce((a,l)=>a+lineAmt(l),0);if(t>0.0005)R.push({d:String(i.date).slice(0,10),doc:'فاتورة #'+i.no,desc:(i.comments||'').split('\n')[0]||(L.length+' سيارة'),dr:t,cr:0})});
  const ivIds=new Set(ivs.map(i=>i.id));
  D.payments.filter(p=>kid.has(p.contractId)||ivIds.has(p.invoiceId)).forEach(p=>R.push({d:String(p.date).slice(0,10),doc:'سند قبض #'+p.no,desc:[p.note,p.method,p.ref].filter(Boolean).join(' · '),dr:0,cr:num(p.amount)}));
  (D.journal||[]).filter(j=>jCust(j)===id).forEach(j=>R.push({d:String(j.date).slice(0,10),doc:'قيد #'+j.no,desc:j.note||'',dr:j.side==='cr'?0:num(j.amount),cr:j.side==='cr'?num(j.amount):0}));
  R.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(b.dr-a.dr));let bal=0;R.forEach(r=>{bal+=r.dr-r.cr;r.bal=bal});return R}
function stmtHTML(id,from,to){const cu=byId('customers',id)||{};let R=stmtRows(id);let open=0;
  if(from){R.filter(r=>r.d<from).forEach(r=>open+=r.dr-r.cr);R=R.filter(r=>r.d>=from)}if(to)R=R.filter(r=>r.d<=to);
  const dr=R.reduce((a,r)=>a+r.dr,0),cr=R.reduce((a,r)=>a+r.cr,0),bal=open+dr-cr;let run=open;
  const f=v=>v?k3(v):'';
  return `<div class="st"><div class="hd"><img src="${LOGO}" alt=""><div class="tt"><b>كشف حساب عميل</b><span>CUSTOMER ACCOUNT STATEMENT</span></div><div class="co">${esc(S.company||'')}<br>${esc(S.phone||'')}</div></div>
  <div class="info"><div><span>العميل: </span><b>${esc(cu.name)}</b></div><div><span>تاريخ الكشف: </span><b class="num">${fdE(today())}</b></div>
  <div><span>الهاتف: </span><b class="num">${esc(cu.phone||'')}</b></div><div><span>الفترة: </span><b class="num">${from?fdE(from):'من البداية'} ← ${to?fdE(to):fdE(today())}</b></div>
  ${cu.civilId?`<div><span>الرقم المدني: </span><b class="num">${esc(cu.civilId)}</b></div>`:''}${cu.company?`<div><span>الشركة: </span><b>${esc(cu.company)}</b></div>`:''}</div>
  <div class="sm"><div><span>إجمالي المستحق (مدين)</span><b>${k3(dr+(open>0?open:0))}</b></div><div><span>إجمالي المدفوع (دائن)</span><b>${k3(cr+(open<0?-open:0))}</b></div><div class="bal"><span>الرصيد المستحق</span><b>${k3(bal)} ${esc(S.cur)}</b></div></div>
  <table><thead><tr><th>التاريخ</th><th>المستند</th><th>البيان</th><th class="n">مدين</th><th class="n">دائن</th><th class="n">الرصيد</th></tr></thead><tbody>
  ${from&&open?`<tr><td class="num">${fdE(from)}</td><td>رصيد افتتاحي</td><td></td><td class="n">${open>0?k3(open):''}</td><td class="n">${open<0?k3(-open):''}</td><td class="n">${k3(open)}</td></tr>`:''}
  ${R.map(r=>{run+=r.dr-r.cr;return `<tr><td class="num">${fdE(r.d)}</td><td>${esc(r.doc)}</td><td>${esc(r.desc)}</td><td class="n">${f(r.dr)}</td><td class="n">${f(r.cr)}</td><td class="n">${k3(run)}</td></tr>`}).join('')||'<tr><td colspan="6" style="text-align:center;color:#888">لا توجد حركات</td></tr>'}
  </tbody><tfoot><tr><td colspan="3">الإجمالي</td><td class="n">${k3(dr)}</td><td class="n">${k3(cr)}</td><td class="n">${k3(bal)}</td></tr></tfoot></table>
  <div class="ft"><div>المحاسب<small>..............................</small></div><div>اعتماد العميل<small>..............................</small></div></div></div>`}
function stmtPrint(id){const cu=byId('customers',id);if(!cu)return;
  const body=()=>STCSS+stmtHTML(id,$('#st_from')?.value||'',$('#st_to')?.value||'');
  openDlg('كشف حساب: '+cu.name,`<div class="form" style="margin-bottom:10px"><label>من تاريخ (اختياري)<input type="date" id="st_from"></label><label>إلى تاريخ (اختياري)<input type="date" id="st_to"></label></div><div class="pagewrap" style="position:static;max-height:58vh;overflow:auto"><div id="stPv"></div></div>`,
    `<button class="btn p" id="stPdf">⬇ تنزيل PDF</button><button class="btn" id="stMail">✉ إرسال بالإيميل</button><button class="btn" id="stPr">🖨 طباعة</button><button class="btn" data-c>إغلاق</button>`);
  const draw=()=>{const v=$('#stPv');v.innerHTML=body();const w=dlg.querySelector('.pagewrap'),s=v.querySelector('.st');if(w&&s)s.style.zoom=Math.min(1,(w.clientWidth-32)/794)};
  requestAnimationFrame(draw);$('#st_from').onchange=draw;$('#st_to').onchange=draw;dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  const nm='Statement-'+(cu.civilId||cu.phone||cu.id);
  $('#stPdf').onclick=()=>makePdf(body(),false,nm+'.pdf');$('#stMail').onclick=()=>sendStmt(id,$('#st_from')?.value||'',$('#st_to')?.value||'');
  $('#stPr').onclick=()=>{$('#printArea').innerHTML=body();dlg.close();try{window.print()}catch(e){}if(window.claude)setTimeout(()=>toast('إن لم تظهر نافذة الطباعة، استخدم «تنزيل PDF»'),800)}}
const _custFile1=custFile;custFile=function(id){_custFile1(id);const f=dlg.querySelector('.df');if(f){f.insertAdjacentHTML('afterbegin',`<button class="btn" id="stBtn">🖨 طباعة كشف الحساب</button>`);$('#stBtn').onclick=()=>stmtPrint(id)}};

/* ================= send statement / invoice by e-mail (share sheet with PDF, or mail app + PDF download) ================= */
async function pdfBlob(fn){const orig=download;let got=null;download=async(n,b)=>{got={name:n,blob:b instanceof Blob?b:new Blob([b],{type:'application/pdf'})}};try{await fn()}finally{download=orig}return got}
function sendDoc(o){const cu=o.cu||{};const sub=o.subject,body=o.body;
  openDlg('إرسال بالإيميل',`<div class="form"><label class="w">إلى (بريد العميل)<input id="ml_to" type="email" value="${esc(cu.email||'')}" placeholder="name@example.com"></label><label class="w">الموضوع<input id="ml_sub" value="${esc(sub)}"></label><label class="w">نص الرسالة<textarea id="ml_body" rows="6">${esc(body)}</textarea></label></div>
  <p class="muted small" style="margin:8px 0 0">«إرسال مع المرفق» يفتح قائمة المشاركة في الهاتف (Gmail أو Outlook…) والملف PDF مرفق تلقائياً. «فتح البريد» يفتح برنامج البريد بالعنوان والنص جاهزين، وينزّل ملف PDF لترفقه بنفسك.</p>`,
  `<button class="btn p" id="ml_share">✉ إرسال مع المرفق</button><button class="btn" id="ml_mail">فتح البريد + تنزيل PDF</button><button class="btn" data-c>إلغاء</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  const keep=async()=>{const to=$('#ml_to').value.trim();if(to&&cu.id&&to!==cu.email&&canWrite){try{await put('customers',{...cu,email:to})}catch(e){}}return to};
  const mailto=(to,s,b)=>'mailto:'+encodeURIComponent(to)+'?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(b);
  $('#ml_share').onclick=async()=>{const to=await keep(),s=$('#ml_sub').value,b=$('#ml_body').value;const f=await pdfBlob(o.make);if(!f)return toast('تعذّر إنشاء PDF');
    const file=new File([f.blob],f.name,{type:'application/pdf'});
    try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:s,text:(to?'إلى: '+to+'\n':'')+b});dlg.close();return}}catch(e){if(e&&e.name==='AbortError')return}
    toast('المشاركة مع مرفق غير متاحة في هذا المتصفح — سيُفتح البريد ويُنزّل الملف');await download(f.name,f.blob,'application/pdf');openMail(mailto(to,s,b))};
  $('#ml_mail').onclick=async()=>{const to=await keep(),s=$('#ml_sub').value,b=$('#ml_body').value;const f=await pdfBlob(o.make);if(f)await download(f.name,f.blob,'application/pdf');openMail(mailto(to,s,b))}}
function openMail(href){try{const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}catch(e){}
  setTimeout(()=>toast('إن لم يفتح برنامج البريد: انسخ العنوان من الخانة وأرسل الملف المنزّل يدوياً'),1200)}
const mailSig=()=>'\n\nمع التحية،\n'+(S.company||'يونيفرسال لتأجير السيارات')+(S.phone?'\n'+S.phone:'');
function sendInv(i){const cu=byId('customers',i.customerId)||{name:i.billTo};
  sendDoc({cu,subject:'فاتورة رقم '+i.no+' — '+(S.company||'Universal Car Rental'),body:'السادة / '+(cu.name||i.billTo||'')+'\n\nمرفق لكم الفاتورة رقم '+i.no+' بتاريخ '+fdE(i.date)+' بمبلغ '+k3(invTot(i))+' '+S.cur+'.'+mailSig(),make:()=>pdfInvObj(i)})}
function sendStmt(id,from,to){const cu=byId('customers',id)||{};
  sendDoc({cu,subject:'كشف حساب — '+(cu.name||'')+' — '+(S.company||'Universal Car Rental'),body:'السادة / '+(cu.name||'')+'\n\nمرفق لكم كشف الحساب حتى تاريخ '+fdE(to||today())+'، والرصيد المستحق '+k3(custBal(id))+' '+S.cur+'.'+mailSig(),make:()=>makePdf(STCSS+stmtHTML(id,from,to),false,'Statement-'+(cu.civilId||cu.phone||cu.id)+'.pdf')})}
/* one-time: "dar alsour بدل سكراب(90/12260 )" is the customer DAR ALSOUR — merge that file into dar alsour (user's comment, 13/12/2026) */
let FDS=false;
async function fixDarScrap(){if(FDS||S.fixDarScrap===1||!canWrite||!isAdmin()||!(mode==='local'||SLOADED))return;
  const keep=D.customers.find(c=>normN(c.name)===normN('dar alsour')),drop=D.customers.find(c=>/^dar alsour\s*بدل سكراب/i.test(String(c.name).trim()));
  if(!keep||!drop){if(keep&&D.cars.some(c=>c.fleet))await putSettings({fixDarScrap:1});return}FDS=true;
  try{const ks=D.contracts.filter(k=>k.customerId===drop.id).map(k=>({...k,notes:[k.notes,'بدل سكراب 90/12260'].filter(Boolean).join(' — ')}));if(ks.length)await bulk({contracts:ks});
    await mergeCustomers(keep.id,drop.id,false,true);await putSettings({fixDarScrap:1});toast('دُمج ملف «'+drop.name+'» في DAR ALSOUR')}catch(e){FDS=false}}
