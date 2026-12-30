/* ================= print / PDF / Excel for every report page ================= */
const NOREP=new Set(['settings','users','invoice']);
function curView(){const h=location.hash.slice(1);if(h==='invoice')return 'invoice';return VIEWS.some(v=>v[0]===h)?h:'dashboard'}
const repBar=()=>NOREP.has(curView())?'':`<span class="repbar"><button class="btn s" data-a="repPrint" title="طباعة">🖨 طباعة</button><button class="btn s" data-a="repPdf">PDF</button><button class="btn s" data-a="repXls">Excel</button></span>`;
function repClone(){const m=$('#main').cloneNode(true);
  m.querySelectorAll('.repbar,.acts,button,a.btn,#wm,input[type=file],label.btn').forEach(e=>e.remove());
  m.querySelectorAll('input[type=search]').forEach(e=>{if(e.value){const s=document.createElement('p');s.className='muted small';s.textContent='بحث: '+e.value;e.replaceWith(s)}else e.remove()});
  m.querySelectorAll('select').forEach(e=>{const s=document.createElement('span');s.className='pill m';s.textContent=e.options[e.selectedIndex]?.text||'';e.replaceWith(s)});
  m.querySelectorAll('input').forEach(e=>{const s=document.createElement('span');s.textContent=e.value;e.replaceWith(s)});
  m.querySelectorAll('table').forEach(t=>{const hs=t.querySelectorAll('thead th');if(hs.length&&!hs[hs.length-1].textContent.trim()){t.querySelectorAll('tr').forEach(r=>{const c=r.lastElementChild;if(c&&r.children.length===hs.length)c.remove()})}});
  m.querySelectorAll('.scroll').forEach(e=>{e.style.overflow='visible';e.style.maxHeight='none'});
  return m}
function repHTML(){const m=repClone();const title=$('#main .top h1')?.textContent||'';
  return `<div class="rep"><div class="rephd"><div><b style="font-size:17px">${esc(S.company)}</b><br><span class="small">${esc(S.address||'')}</span></div><div style="text-align:end"><b>${esc(title)}</b><br><span class="small num">${fmtD(today())} ${pad(new Date().getHours())}:${pad(new Date().getMinutes())}</span>${CU?'<br><span class="small">'+esc(CU.name||CU.username)+'</span>':''}</div></div>${m.innerHTML}</div>`}
function repPrint(){const html=repHTML();
  if(window.claude){const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n');
    const doc=`<!DOCTYPE html><html lang="${LANG}" dir="${document.documentElement.dir}"><head><meta charset="utf-8"><title>${esc($('#main .top h1')?.textContent||'report')}</title><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;700&family=Cairo:wght@700;800&family=Manrope:wght@500;700;800&display=swap" rel="stylesheet"><style>${css}body{background:#fff}#printArea{display:block!important}</style></head><body onload="setTimeout(()=>print(),500)"><div id="printArea" data-wm="${esc(S.watermark||'')}">${html}</div></body></html>`;
    return download('report-'+curView()+'-'+today()+'.html',doc,'text/html')}
  $('#printArea').innerHTML=html;try{window.print()}catch(e){toast('تعذّرت الطباعة')}}
function loadJs(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function loadLib(id){if(document.getElementById(id+'_on'))return;const s=document.createElement('script');s.id=id+'_on';s.textContent=document.getElementById(id).textContent;document.head.appendChild(s)}
async function makePdf(html,wide,name,cls){toast('جارٍ تجهيز PDF…');
  try{if(!window.html2canvas)loadLib('lib_h2c');if(!window.jspdf)loadLib('lib_jspdf')}catch(e){}
  if(!window.html2canvas||!window.jspdf)return toast('تعذّر إنشاء PDF — جرّب «طباعة» ثم «حفظ كـ PDF»');
  const W=wide?1123:794,box=document.createElement('div');box.className='repbox '+(cls||'');box.style.width=W+'px';box.innerHTML=html;document.body.appendChild(box);
  try{if(document.fonts?.ready)await document.fonts.ready;
    const pdf=new jspdf.jsPDF({unit:'pt',format:'a4',orientation:wide?'landscape':'portrait'});
    const pw=pdf.internal.pageSize.getWidth(),ph=pdf.internal.pageSize.getHeight(),k=pw/W,margin=cls?0:22,PH=Math.floor(ph/k)-margin*2;
    const top0=box.getBoundingClientRect().top,cuts=[...box.querySelectorAll('tr,.kpis,h3,.rephd,.months,.rw,.tag,.alerts li,.tot,.ft')].map(e=>e.getBoundingClientRect().top-top0);
    const H=box.scrollHeight,pages=[];let y=0;
    while(y<H-2){let end=y+PH;if(end<H){const c=cuts.filter(v=>v>y+100&&v<=end);if(c.length)end=Math.max(...c)}else end=H;pages.push([y,end]);y=end}
    const cv=await html2canvas(box,{scale:2,backgroundColor:'#fff',windowWidth:W});const sc=cv.width/W;
    pages.forEach(([a,b],i)=>{if(i)pdf.addPage();const c=document.createElement('canvas');c.width=cv.width;c.height=Math.max(1,Math.ceil((b-a)*sc));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(cv,0,-a*sc);
      pdf.addImage(c.toDataURL('image/jpeg',.92),'JPEG',0,margin*k,pw,(b-a)*k);if(pages.length>1){pdf.setFontSize(8);pdf.text((i+1)+' / '+pages.length,pw/2,ph-8,{align:'center'})}});
    await download(name,new Blob([pdf.output('arraybuffer')],{type:'application/pdf'}),'application/pdf');toast('تم تصدير PDF')}
  catch(e){console.warn(e);toast('تعذّر إنشاء PDF — جرّب «طباعة» ثم «حفظ كـ PDF»')}finally{box.remove()}}
function repPdf(){const wide=[...$('#main').querySelectorAll('thead tr')].some(r=>r.children.length>7);const wm=S.watermark?`<div class="pdfwm">${esc(S.watermark)}</div>`:'';return makePdf(repHTML()+wm,wide,'report-'+curView()+'-'+today()+'.pdf')}
function pdfInvObj(i){if(!(i.lines||[]).length)return toast('أضف سيارة واحدة على الأقل');return makePdf(sheetHTML(i),false,'Invoice-'+i.no+'.pdf','invbox')}
const cellVal=t=>{t=String(t).replace(/\s+/g,' ').trim();const n=t.replace(/,/g,'');return /^-?\d+(\.\d+)?$/.test(n)&&!/^0\d/.test(n)?+n:t};
function domSheets(){const m=repClone();m.querySelectorAll('br').forEach(b=>b.replaceWith(' · '));const sheets=[],used=new Set();const nm=s=>{s=String(s||'تقرير').replace(/[\\\/?*\[\]:]/g,' ').slice(0,28).trim()||'تقرير';let x=s,i=2;while(used.has(x))x=s.slice(0,25)+' '+i++;used.add(x);return x};
  const k=[...m.querySelectorAll('.kpi')].map(e=>[...e.children].map(c=>cellVal(c.textContent)));if(k.length)sheets.push({name:nm('ملخص'),opt:{rtl:LANG!=='en',freeze:0,bold:[]},rows:k});
  m.querySelectorAll('table').forEach(t=>{let h=t.closest('.card')?.querySelector('h3')?.textContent||$('#main .top h1')?.textContent;
    const rows=[...t.querySelectorAll('tr')].map(r=>[...r.children].map(c=>cellVal(c.innerText||c.textContent)));if(rows.length)sheets.push({name:nm(h),opt:{rtl:LANG!=='en'},rows})});
  return sheets}
function reportSheets(){const y=Number(Q.ry||new Date().getFullYear()),inY=s=>{const d=toDate(s);return d&&d.getFullYear()===y};
  const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const inc=Array(12).fill(0),exp=Array(12).fill(0),bill=Array(12).fill(0);
  D.payments.forEach(p=>{const d=toDate(p.date);if(d&&d.getFullYear()===y)inc[d.getMonth()]+=num(p.amount)});
  D.expenses.forEach(e=>{const d=toDate(e.date);if(d&&d.getFullYear()===y)exp[d.getMonth()]+=num(e.amount)});
  D.invoices.forEach(i=>{const d=toDate(i.date);if(d&&d.getFullYear()===y)bill[d.getMonth()]+=invTot(i)});
  const cars=D.cars.map(c=>{const ks=new Set(D.contracts.filter(k=>k.carId===c.id).map(k=>k.id));const i=D.payments.filter(p=>ks.has(p.contractId)&&inY(p.date)).reduce((a,p)=>a+num(p.amount),0)+((LI().carY[c.id]||{})[y]||0);const e=D.expenses.filter(x=>x.carId===c.id&&inY(x.date)).reduce((a,x)=>a+num(x.amount),0);const k=activeK(c.id),cu=k&&byId('customers',k.customerId);return[c.plate,carName(c),cu?.name||'',x3(i),x3(e),x3(i-e)]}).sort((a,b)=>b[5]-a[5]);
  const byCat={};D.expenses.filter(e=>inY(e.date)).forEach(e=>byCat[e.category]=(byCat[e.category]||0)+num(e.amount));
  const debt=D.customers.map(cu=>[cu.name,cu.phone||'',x3(custBal(cu.id))]).filter(r=>r[2]>0.0005).sort((a,b)=>b[2]-a[2]);
  const ti=inc.reduce((a,b)=>a+b,0),te=exp.reduce((a,b)=>a+b,0);
  return [{name:'ملخص '+y,opt:{rtl:true,freeze:0,bold:[0]},rows:[['البند','القيمة'],['المقبوضات',x3(ti)],['المصروفات',x3(te)],['صافي الربح',x3(ti-te)],['المفوتر (الفواتير)',x3(bill.reduce((a,b)=>a+b,0))],['مستحقات على العملاء',x3(D.customers.reduce((a,c)=>a+Math.max(0,custBal(c.id)),0))],['عدد السيارات',D.cars.length],['عقود مفتوحة',D.contracts.filter(k=>!k.closed).length]]},
    {name:'شهرياً '+y,opt:{rtl:true},rows:[['الشهر','المفوتر','المقبوضات','المصروفات','الصافي'],...MN.map((m,i)=>[m,x3(bill[i]),x3(inc[i]),x3(exp[i]),x3(inc[i]-exp[i])]),['الإجمالي',x3(bill.reduce((a,b)=>a+b,0)),x3(ti),x3(te),x3(ti-te)]]},
    {name:'ربحية السيارات',opt:{rtl:true},rows:[['اللوحة','السيارة','العميل','الإيراد','المصروف','الصافي'],...cars]},
    {name:'المصروفات حسب البند',opt:{rtl:true},rows:[['البند','المبلغ'],...Object.entries(byCat).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[k,x3(v)])]},
    {name:'مستحقات العملاء',opt:{rtl:true},rows:[['العميل','الهاتف','المبلغ'],...debt]}]}
async function repXls(){const v=curView();const sheets=v==='reports'?reportSheets():domSheets();if(!sheets.length)return toast('لا توجد بيانات للتصدير');
  await saveX('report-'+v+'-'+today()+'.xlsx',sheets)}
Object.assign(EXTRA,{repPrint,repPdf,repXls,pdfInv:id=>{const i=curInv(id);if(i)pdfInvObj(i)}});

