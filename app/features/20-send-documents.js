
/* ===== send by WhatsApp / e-mail from every printed document (requests, contracts, receipts, invoices, statements) ===== */
let SENDK=null;
async function pgPdf(html,name){if(!/class="pg/.test(html))return makePdf(html,false,name);toast('جارٍ تجهيز PDF…');
  try{if(!window.html2canvas)loadLib('lib_h2c');if(!window.jspdf)loadLib('lib_jspdf')}catch(e){}
  if(!window.html2canvas||!window.jspdf)return toast('تعذّر إنشاء PDF — استخدم «طباعة» ثم «حفظ كـ PDF»');
  const box=document.createElement('div');box.style.cssText='position:fixed;left:-10000px;top:0;width:794px;background:#fff';box.innerHTML=html;document.body.appendChild(box);
  try{if(document.fonts?.ready)await document.fonts.ready;const pdf=new jspdf.jsPDF({unit:'pt',format:'a4'}),pw=pdf.internal.pageSize.getWidth(),ph=pdf.internal.pageSize.getHeight();
    const pgs=[...box.querySelectorAll('.pg')];for(let i=0;i<pgs.length;i++){const cv=await html2canvas(pgs[i],{scale:2,backgroundColor:'#fff',width:794,height:1123,windowWidth:794});if(i)pdf.addPage();pdf.addImage(cv.toDataURL('image/jpeg',.9),'JPEG',0,0,pw,ph)}
    await download(name,new Blob([pdf.output('arraybuffer')],{type:'application/pdf'}),'application/pdf')}catch(e){console.warn(e);toast('تعذّر إنشاء PDF')}finally{box.remove()}}
const safeN20=s=>String(s||'document').replace(/[^\p{L}\p{N} ._-]+/gu,'-').replace(/-+/g,'-').trim()+'.pdf';
async function waSend(make,text,phone){const f=await pdfBlob(make);if(!f)return toast('تعذّر إنشاء PDF');const file=new File([f.blob],f.name,{type:'application/pdf'});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:text.split('\n')[0],text});return}}catch(e){if(e&&e.name==='AbortError')return}
  await download(f.name,f.blob,'application/pdf');const n=waNum(phone);waGo(n?waUrl(n,text):'https://wa.me/?text='+encodeURIComponent(text),n)}
const sig20=()=>'\n\n'+(S.company||'يونيفرسال لتأجير السيارات')+(S.phone?'\n'+S.phone:'');
/* remember which contract a printed document belongs to */
const mk20=f=>function(...a){const k=a.find(x=>x&&x.customerId&&x.carId);if(k)SENDK=k;return f.apply(this,a)};
doc18HTML=mk20(doc18HTML);rcv19=mk20(rcv19);so19=mk20(so19);ins19=mk20(ins19);
const _kHTML20=contractHTML;contractHTML=function(k){if(k&&k.customerId)SENDK=k;return _kHTML20(k)};
const _pr20=printReceipt;printReceipt=function(p){const k=byId('contracts',p.contractId)||byId('contracts',(p.alloc||[])[0]?.contractId)||(byId('invoices',p.invoiceId)?{customerId:byId('invoices',p.invoiceId).customerId}:null);SENDK=k?{...k,_rc:p}:null;return _pr20(p)};
const _sp20=showPrint;showPrint=function(html,name){const k=SENDK;SENDK=null;_sp20(html,name);dlg._k=k;dlg._name=name;dlg._cur=null;const f=dlg.querySelector('.df');if(!f||f.querySelector('#spWa'))return;
  const cu=k?byId('customers',k.customerId)||{}:{},title=String(name||'').replace(/-/g,' ').trim(),fn=safeN20(name);
  f.insertAdjacentHTML('afterbegin',`<button class="btn" id="spWa">واتساب</button><button class="btn" id="spMail">✉ إيميل</button>${f.querySelector('#kpdf')?'':'<button class="btn" id="spPdf">PDF</button>'}`);
  const make=()=>pgPdf(dlg._cur?dlg._cur():html,fn),txt=()=>(cu.name?'السادة / '+cu.name+'\n\n':'')+'مرفق لكم: '+title+(k?.no&&!/\d/.test(title)?' — عقد #'+k.no:'')+sig20();
  $('#spWa').onclick=()=>waSend(make,txt(),cu.phone);$('#spMail').onclick=()=>sendDoc({cu,subject:title+' — '+(S.company||'Universal Car Rental'),body:txt(),make});if($('#spPdf'))$('#spPdf').onclick=make};
/* invoices: WhatsApp next to e-mail */
const _pi20=printInvObj;printInvObj=function(i){_pi20(i);const m=$('#pvMail');if(!m||$('#pvWa'))return;const cu=byId('customers',i.customerId)||{name:i.billTo};
  m.insertAdjacentHTML('afterend','<button class="btn" id="pvWa">واتساب</button>');$('#pvWa').onclick=()=>waSend(()=>pdfInvObj(i),'السادة / '+(cu.name||i.billTo||'')+'\n\nمرفق لكم الفاتورة رقم '+i.no+' بتاريخ '+fdE(i.date)+' بمبلغ '+k3(invTot(i))+' '+S.cur+'.'+sig20(),cu.phone)};
/* customer statement: WhatsApp next to e-mail */
const _st20=stmtPrint;stmtPrint=function(id){_st20(id);const m=$('#stMail');if(!m||$('#stWa'))return;const cu=byId('customers',id)||{};
  m.insertAdjacentHTML('afterend','<button class="btn" id="stWa">واتساب</button>');$('#stWa').onclick=()=>{const fr=$('#st_from')?.value||'',to=$('#st_to')?.value||'';waSend(()=>makePdf(STCSS+stmtHTML(id,fr,to),false,'Statement-'+(cu.civilId||cu.phone||cu.id)+'.pdf'),'السادة / '+(cu.name||'')+'\n\nمرفق لكم كشف الحساب حتى تاريخ '+fdE(to||today())+'، والرصيد المستحق '+k3(custBal(id))+' '+S.cur+'.'+sig20(),cu.phone)}};
/* invoice list: WhatsApp action beside the mail action */
EXTRA.waInv=id=>{const i=curInv(id);if(!i)return;const cu=byId('customers',i.customerId)||{name:i.billTo};waSend(()=>pdfInvObj(i),'السادة / '+(cu.name||i.billTo||'')+'\n\nمرفق لكم الفاتورة رقم '+i.no+' بتاريخ '+fdE(i.date)+' بمبلغ '+k3(invTot(i))+' '+S.cur+'.'+sig20(),cu.phone)};
const _draw20=draw;draw=function(){_draw20();$('#main').querySelectorAll('[data-a=mailInv]').forEach(b=>{if(b.parentElement.querySelector('[data-a=waInv]'))return;b.insertAdjacentHTML('afterend',`<button class="${b.className}" data-a="waInv" data-id="${esc(b.dataset.id||'')}">واتساب</button>`);b.nextElementSibling.onclick=ev=>{ev.stopPropagation();EXTRA.waInv(b.dataset.id)}})};
Object.assign(EN,{"واتساب":"WhatsApp","✉ إيميل":"✉ Email"});
