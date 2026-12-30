
/* ---------- ext32: مستندات السيارة ---------- */
const CDK=['عقد شراء / تمويل','دفتر السيارة','تأمين','فاتورة','صور السيارة','عقد تأجير','أخرى'];
const cdList=cid=>D.cardocs.filter(d=>d.carId===cid).sort((a,b)=>CDK.indexOf(a.kind)-CDK.indexOf(b.kind)||String(b.date).localeCompare(a.date));
const cdStore=()=>window.SBST||null;
const cdSoon=d=>{if(!d.exp)return 0;const n=(toDate(d.exp)-toDate(today()))/864e5;return n<0?2:n<=30?1:0};
const cdSize=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const cdRead=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});
async function cdOpen(d){
  const w=window.open('','_blank');
  try{let u=d.data||'';
    if(d.path&&cdStore()){const r=await cdStore().createSignedUrl(d.path,600);if(r.error)throw r.error;u=r.data.signedUrl}
    if(!u)throw new Error('none');
    if(w){if(u.startsWith('data:')){const b=await (await fetch(u)).blob();w.location=URL.createObjectURL(b)}else w.location=u}else location.href=u}
  catch(e){if(w)w.close();toast('تعذّر فتح المستند')}}
async function cdUpload(cid,files,kind,exp,note){
  let n=0;
  for(const f of files){
    const id=uid(),doc={id,carId:cid,kind,exp:exp||'',note:note||'',name:f.name,mime:f.type,size:f.size,date:today(),by:CU?.username||''};
    try{
      if(cdStore()){const safe=f.name.replace(/[^\w.\-]+/g,'_').slice(-60);const path=cid+'/'+id+'-'+safe;
        const r=await cdStore().upload(path,f,{contentType:f.type||'application/octet-stream',upsert:false});if(r.error)throw r.error;doc.path=path}
      else if(/^image\//.test(f.type)){doc.data=await shrinkImg(f,1400);doc.mime='image/jpeg';doc.size=Math.round(doc.data.length*.75)}
      else{if(f.size>600000){toast('«'+f.name+'» أكبر من 600KB — صغّره أو صوّره كصورة');continue}doc.data=await cdRead(f)}
      await put('cardocs',doc);n++}
    catch(e){toast('تعذّر رفع «'+f.name+'»'+(cdStore()?' — اتأكد إن مخزن car-files متعمل في Supabase':''))}}
  if(n)toast('اترفع '+n+' مستند');return n}
async function cdDel(d){
  try{if(d.path&&cdStore())await cdStore().remove([d.path])}catch(e){}
  await del('cardocs',d.id)}
function cdBox(cid){
  const L=cdList(cid),ad=isAdmin();
  const rows=L.map(d=>{const s=cdSoon(d);return `<tr><td>${esc(d.kind)}</td><td>${esc(d.name)}${d.note?`<div class="muted small">${esc(d.note)}</div>`:''}</td><td class="num">${fmtD(d.date)}</td><td class="num">${d.exp?`<span class="pill ${s===2?'r':s===1?'a':''}">${fmtD(d.exp)}</span>`:'—'}</td><td class="num">${d.size?cdSize(d.size):''}</td><td style="white-space:nowrap"><button class="btn s" data-cdo="${esc(d.id)}">عرض</button>${ad&&canWrite?` <button class="btn s" data-cdd="${esc(d.id)}">حذف</button>`:''}</td></tr>`});
  return `<div id="cdBox"><h3 style="margin:16px 0 6px">مستندات السيارة <span class="muted small">(${L.length})</span></h3>
  ${L.length?table(['النوع','الملف','اترفع','ينتهي','الحجم',''],rows):'<p class="muted small">مفيش مستندات لسه.</p>'}
  ${canWrite?`<div class="bar" style="flex-wrap:wrap;gap:6px;margin-top:8px;align-items:end">
    <label class="small" style="display:flex;flex-direction:column;gap:2px">النوع<select id="cd_k">${CDK.map(k=>`<option>${k}</option>`).join('')}</select></label>
    <label class="small" style="display:flex;flex-direction:column;gap:2px">تاريخ الانتهاء (اختياري)<input type="date" id="cd_e"></label>
    <label class="small" style="flex:1;min-width:140px;display:flex;flex-direction:column;gap:2px">ملاحظة<input id="cd_n" placeholder="مثلاً: تأمين شامل — الخليج"></label>
    <input type="file" id="cd_f" multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx" hidden>
    <button class="btn p" id="cd_up">⬆ رفع ملفات</button></div>
    <p class="muted small" style="margin-top:4px">${cdStore()?'الملفات بتتحفظ في مخزن الملفات (Storage) — صور وPDF وWord وExcel.':'الصور بتتصغّر تلقائياً، وملفات PDF لحد 600KB.'}</p>`:''}</div>`}
function cdWire(cid){
  const box=document.getElementById('cdBox');if(!box)return;
  const re=()=>{const go=()=>{const b=document.getElementById('cdBox');if(b&&b.isConnected){b.outerHTML=cdBox(cid);cdWire(cid)}};go();setTimeout(go,600);setTimeout(go,1800)};
  box.querySelectorAll('[data-cdo]').forEach(b=>b.onclick=()=>{const d=byId('cardocs',b.dataset.cdo);if(d)cdOpen(d)});
  box.querySelectorAll('[data-cdd]').forEach(b=>b.onclick=async()=>{if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='تأكيد الحذف؟';return}const d=byId('cardocs',b.dataset.cdd);if(!d)return;try{await cdDel(d);toast('اتحذف');re()}catch(e){}});
  const up=box.querySelector('#cd_up'),fi=box.querySelector('#cd_f');
  if(up&&fi){up.onclick=()=>fi.click();fi.onchange=async()=>{const fs=[...fi.files];if(!fs.length)return;up.disabled=true;up.textContent='جارٍ الرفع…';
    await cdUpload(cid,fs,box.querySelector('#cd_k').value,box.querySelector('#cd_e').value,box.querySelector('#cd_n').value.trim());re()}}}
const _cf32=carFile;carFile=function(id){_cf32(id);try{const db=dlg.querySelector('.db'),er=db&&db.querySelector('#err');if(!db)return;const w=document.createElement('div');w.innerHTML=cdBox(id);er?db.insertBefore(w.firstElementChild,er):db.appendChild(w.firstElementChild);cdWire(id)}catch(e){}};
const _al32=alerts;alerts=function(){const o=_al32();try{const L=D.cardocs.filter(d=>cdSoon(d)&&byId('cars',d.carId)&&!/مباعة|سكراب/.test(byId('cars',d.carId).status||''));if(L.length)o.push(['a',L.length+' مستند سيارة انتهى أو هينتهي خلال 30 يوم ('+[...new Set(L.map(d=>d.kind))].join('، ')+')','cars'])}catch(e){}return o};
Object.assign(EN,{"مستندات السيارة":"Car documents","⬆ رفع ملفات":"⬆ Upload files","عرض":"View"});
