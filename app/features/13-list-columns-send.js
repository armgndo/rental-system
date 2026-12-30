
/* ===== every list: choose columns before print/PDF/Excel, send by email or WhatsApp, import into this list ===== */
NOREP.add('import');NOREP.add('look');NOREP.delete('bill');
const IMV13={customers:'customers',cars:'cars',contracts:'contracts',invoices:'invoices',payments:'payments',expenses:'expenses',fines:'fines',journal:'journal',moves:'moves',cases:'cases',notes:'notes'};
Q.hc=Q.hc||{};
const hcOf=()=>Q.hc[curView()]||[];
const _repClone13=repClone;repClone=function(){const m=_repClone13(),h=hcOf();if(!h.length)return m;
  m.querySelectorAll('table').forEach(t=>{const hs=[...(t.querySelector('thead tr')?.children||[])];const idx=[];let c=0;hs.forEach(th=>{const sp=+th.colSpan||1;if(h.includes(th.textContent.trim()))for(let j=0;j<sp;j++)idx.push(c+j);c+=sp});if(!idx.length)return;
    t.querySelectorAll('tr').forEach(tr=>{let c=0;[...tr.children].forEach(td=>{const sp=+td.colSpan||1,hit=idx.includes(c);c+=sp;if(hit&&sp===1)td.remove()})})});return m};
EXTRA.repCols=()=>{const hs=[...new Set([...$('#main').querySelectorAll('thead th')].map(t=>t.textContent.trim()).filter(Boolean))],h=hcOf();
  if(!hs.length)return toast('لا يوجد جدول في هذه الصفحة');
  openDlg('البيانات الظاهرة في الطباعة وExcel',`<p class="muted small">شيل العلامة من أي عمود عشان ما يظهرش في الطباعة وPDF وExcel والإرسال. الشاشة نفسها ما بتتغيرش.</p><div class="form">${hs.map((x,i)=>`<label class="ck"><input type="checkbox" data-hc="${i}"${h.includes(x)?'':' checked'}> ${esc(x)}</label>`).join('')}</div>`,`<button class="btn p" id="hcOk">حفظ</button><button class="btn" id="hcAll">إظهار الكل</button><button class="btn" data-c>إلغاء</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  $('#hcAll').onclick=()=>{Q.hc[curView()]=[];dlg.close();render()};
  $('#hcOk').onclick=()=>{Q.hc[curView()]=[...dlg.querySelectorAll('[data-hc]')].filter(e=>!e.checked).map(e=>hs[+e.dataset.hc]);try{localStorage.setItem('dp.hc',JSON.stringify(Q.hc))}catch(e){}dlg.close();render()}};
try{Q.hc=JSON.parse(localStorage.getItem('dp.hc')||'{}')||{}}catch(e){}
const repTitle=()=>($('#main .top h1')?.textContent||'تقرير').trim()+' — '+fmtD(today());
EXTRA.repMail=()=>sendDoc({cu:{},subject:repTitle(),body:'مرفق: '+repTitle()+'\n\n'+(S.company||''),make:repPdf});
EXTRA.repWa=async()=>{const t=repTitle(),f=await pdfBlob(repPdf);if(!f)return toast('تعذّر إنشاء PDF');const file=new File([f.blob],f.name,{type:'application/pdf'});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:t,text:t});return}}catch(e){if(e&&e.name==='AbortError')return}
  await download(f.name,f.blob,'application/pdf');waGo('https://wa.me/?text='+encodeURIComponent(t))};
EXTRA.repImp=()=>{const v=IMV13[curView()];if(!v)return;Q.iml=v;location.hash='import'};
const _allow13=allow;allow=function(a){if(a==='repCols'||a==='repMail'||a==='repWa')return true;if(a==='repImp')return canWrite&&uCan('edit');return _allow13(a)};
/* pages built without the common header still get the bar */
const _draw13=draw;draw=function(){_draw13();const t=$('#main .top');if(!t||(users().length&&!CU))return;
  if(!t.querySelector('.repbar')&&!NOREP.has(curView())){const h=t.querySelector('h1');if(h){h.insertAdjacentHTML('afterend',repBar());t.querySelectorAll('.repbar [data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a,b.dataset.id))}}
  const rb=t.querySelector('.repbar');if(rb&&[...$('#main').querySelectorAll('button,label.btn,a.btn')].some(x=>!rb.contains(x)&&/استيراد|رفع شيت/.test(x.textContent)))rb.querySelector('[data-a=repImp]')?.remove()};
