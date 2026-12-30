
/* ===== depreciation: straight line (default 5 years), month-end basis; lease-to-own (finance lease) and sold cars stop ===== */
ICON.dep='M4 20h16M5 16l5-6 4 3 5-8M15 5h4v4';
VIEWS.splice(Math.max(0,VIEWS.findIndex(v=>v[0]==='reports')+1)||VIEWS.length,0,['dep','مجمع الإهلاك']);NOREP.add('dep');
const DEPL=()=>num(S.depLife)||5,r3d=v=>Math.round(v*1000)/1000;
const eomD=d=>{const x=new Date(+d.slice(0,4),+d.slice(5,7),0);return d.slice(0,8)+String(x.getDate()).padStart(2,'0')};
const mIx=d=>+d.slice(0,4)*12+ +d.slice(5,7)-1,ixM=i=>Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0');
const ownKof=c=>D.contracts.filter(k=>k.carId===c.id&&own2(k)&&k.start).sort((a,b)=>String(a.start).localeCompare(String(b.start)))[0];
function depOf(c,asOf){asOf=d10(asOf||today());const cost=num(c.buyPrice),bd=d10(c.buyDate||''),life=num(c.life)||DEPL(),sal=num(c.salvage);
  const r={c,cost,bd,life,sal,mon:0,n:0,acc:0,book:cost,stop:'',why:'',flag:''};
  if(!(cost>0)||!bd){r.flag='ناقص سعر أو تاريخ الشراء';return r}
  r.mon=(cost-sal)/(life*12);let end=asOf;const k=ownKof(c);
  if(c.soldDate&&d10(c.soldDate)<=end){end=d10(c.soldDate);r.stop=end;r.why='مباعة'}
  if(k&&d10(k.start)<=end){end=d10(k.start);r.stop=end;r.why='إيجار تملك — عقد #'+k.no}
  if(c.status==='مباعة'&&!c.soldDate&&!r.why)r.flag='مباعة بدون تاريخ بيع';
  r.n=Math.max(0,Math.min(life*12,mIx(end)-mIx(bd)+(end===eomD(end)?1:0)));r.acc=r3d(r.mon*r.n);r.book=r3d(cost-r.acc);return r}
/* ---- ledger: one entry per month (sum of all cars), at month end; each car's months use cumulative rounding so the ledger equals the report ---- */
const _gl25=autoGL;autoGL=function(){const out=_gl25(),by={},t=today();
  D.cars.forEach(c=>{const r=depOf(c,t);if(!r.n)return;const b=mIx(r.bd);for(let i=1;i<=r.n;i++){const m=ixM(b+i-1);by[m]=(by[m]||0)+r3d(r.mon*i)-r3d(r.mon*(i-1))}});
  const ex=amap('depExp')||'a5107',ac=amap('depAcc')||'a1202';
  Object.keys(by).sort().forEach(m=>{const a=r3d(by[m]);if(a>0.0005)out.push({d:eomD(m+'-01'),src:'إهلاك','ref':m.slice(5)+'/'+m.slice(0,4),desc:'إهلاك السيارات شهر '+m.slice(5)+'/'+m.slice(0,4)+' (قسط ثابت)',l:[[ex,a,0],[ac,0,a]],auto:1})});return out};
/* ---- car form fields ---- */
/* ---- excel: formulas so the sheet shows how each number is made ---- */
const xD=d=>{d=d10(d||'');if(!d)return '';return (Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10))-Date.UTC(1899,11,30))/864e5};
sheetXml=function(rows,{bold=[0],rtl=false,freeze=1,widths=null}={}){const w=[];
  for(const r of rows)r.forEach((v,i)=>{const l=v&&typeof v==='object'?(v.w||12):String(v??'').length;w[i]=Math.min(60,Math.max(w[i]||8,l+2))});if(widths)widths.forEach((x,i)=>{if(x)w[i]=x});
  const body=rows.map((r,ri)=>'<row r="'+(ri+1)+'">'+r.map((v,ci)=>{if(v===''||v==null)return'';const ref=colL(ci)+(ri+1);
    if(typeof v==='object'){const st=' s="'+(v.s??(bold.includes(ri)?1:2))+'"';return v.f!==undefined?'<c r="'+ref+'"'+st+'><f>'+xe(v.f)+'</f></c>':v.v===''||v.v==null?'':'<c r="'+ref+'"'+st+'><v>'+v.v+'</v></c>'}
    const st=bold.includes(ri)?' s="1"':(typeof v==='number'&&!Number.isInteger(v)?' s="2"':'');
    return typeof v==='number'&&isFinite(v)?'<c r="'+ref+'"'+st+'><v>'+v+'</v></c>':'<c r="'+ref+'" t="inlineStr"'+st+'><is><t xml:space="preserve">'+xe(v)+'</t></is></c>'}).join('')+'</row>').join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"'+(rtl?' rightToLeft="1"':'')+'>'+(freeze?'<pane ySplit="'+freeze+'" topLeftCell="A'+(freeze+1)+'" activePane="bottomLeft" state="frozen"/>':'')+'</sheetView></sheetViews><cols>'+w.map((x,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+x+'" customWidth="1"/>').join('')+'</cols><sheetData>'+body+'</sheetData></worksheet>'};
const tbl25=(h,R)=>table(h,R.map(r=>'<tr>'+r.map((v,i)=>`<td data-l="${esc(h[i])}">${v??''}</td>`).join('')+'</tr>'),'لا توجد سيارات');
const depList=()=>D.cars.slice().sort((a,b)=>String(a.plate).localeCompare(String(b.plate),'en',{numeric:true}));
async function depXls(asOf){asOf=d10(asOf||today());const L=depList(),H=5,n=L.length,last=H+n;
  const rows=[['مجمع إهلاك السيارات — طريقة القسط الثابت'],['حتى تاريخ',{v:xD(asOf),s:3,w:12},'','غيّر التاريخ ده والأرقام كلها هتتحسب من جديد'],['العمر الافتراضي (سنين)',DEPL(),'','اللون الأزرق = بيانات بتتكتب، الباقي معادلات'],[],
    ['اللوحة','السيارة','الحالة','سعر الشراء','تاريخ الشراء','العمر (سنين)','القيمة المتبقية','تاريخ التوقف','سبب التوقف','الإهلاك الشهري','نحسب لحد','عدد الشهور','مجمع الإهلاك','القيمة الدفترية','ملاحظة']];
  L.forEach((c,i)=>{const r=depOf(c,asOf),x=H+1+i;rows.push([c.plate,[c.make,c.model,c.year].filter(Boolean).join(' '),c.status||'',r.cost?{v:r.cost,s:5}:'',r.bd?{v:xD(r.bd),s:6}:'',{v:num(c.life)||'',s:7,f:num(c.life)?undefined:'$B$3'},{v:r.sal,s:5},r.stop?{v:xD(r.stop),s:3}:'',r.why,
    {f:`IF(OR(D${x}="",E${x}=""),0,(D${x}-G${x})/(F${x}*12))`},{f:`IF(H${x}="",$B$2,MIN(H${x},$B$2))`,s:3},{f:`IF(E${x}="",0,MAX(0,MIN(F${x}*12,(YEAR(K${x})-YEAR(E${x}))*12+MONTH(K${x})-MONTH(E${x})+IF(K${x}=EOMONTH(K${x},0),1,0))))`,s:0},
    {f:`ROUND(J${x}*L${x},3)`},{f:`IF(D${x}="",0,D${x}-M${x})`},r.flag])});
  rows.push(['الإجمالي','','',{f:`SUM(D${H+1}:D${last})`,s:4},'','','','','',{f:`SUM(J${H+1}:J${last})`,s:4},'','',{f:`SUM(M${H+1}:M${last})`,s:4},{f:`SUM(N${H+1}:N${last})`,s:4}]);
  const how=[['طريقة الحساب'],['1','الإهلاك الشهري = (سعر الشراء − القيمة المتبقية) ÷ (العمر بالسنين × 12)'],['2','الإهلاك بيتسجل آخر كل شهر. شهر الشراء بيتحسب شهر كامل، والشهر الحالي بيدخل لما يخلص.'],
    ['3','عدد الشهور = الشهور اللي آخرها عدّى من شهر الشراء لحد «نحسب لحد»، وبحد أقصى العمر × 12.'],['4','مجمع الإهلاك = الإهلاك الشهري × عدد الشهور. القيمة الدفترية = سعر الشراء − مجمع الإهلاك.'],
    ['5','«نحسب لحد» = تاريخ التقرير، أو تاريخ التوقف لو أقدم.'],['6','السيارة المباعة: الإهلاك بيقف من تاريخ البيع.'],
    ['7','سيارة عليها عقد إيجار منتهي بالتملك: ده إيجار تمويلي، فالإهلاك بيقف من بداية العقد. السيارة بتطلع من أصول الشركة ويقابلها مديونية العميل بقيمة العقد.'],
    ['8','القيد الشهري في البرنامج: من حـ/ مصروف إهلاك السيارات (5107) — إلى حـ/ مجمع إهلاك السيارات (1202).'],['9','الأرقام دي محسوبة لأغراض الإدارة. راجعها مع المحاسب أو المراجع قبل القوائم الرسمية.']];
  const by={};L.forEach(c=>{const r=depOf(c,asOf);if(!r.n)return;const b=mIx(r.bd);for(let i=1;i<=r.n;i++){const m=ixM(b+i-1);by[m]=(by[m]||0)+r3d(r.mon*i)-r3d(r.mon*(i-1))}});
  const ms=Object.keys(by).sort(),jr=[['الشهر','تاريخ القيد','من حـ/ مصروف الإهلاك (مدين)','إلى حـ/ مجمع الإهلاك (دائن)','المجمع التراكمي'],...ms.map((m,i)=>[m.slice(5)+'/'+m.slice(0,4),{v:xD(eomD(m+'-01')),s:3},{v:r3d(by[m]),s:5},{f:`C${i+2}`},{f:i?`E${i+1}+C${i+2}`:'C2'}])];
  jr.push(['الإجمالي','',{f:`SUM(C2:C${ms.length+1})`,s:4},{f:`SUM(D2:D${ms.length+1})`,s:4}]);
  const blob=workbook([{name:'مجمع الإهلاك',rows,opt:{rtl:true,bold:[0,H-1],freeze:H,widths:[11,26,12,13,12,10,13,12,24,13,12,10,14,14,24]}},{name:'القيود الشهرية',rows:jr,opt:{rtl:true,widths:[10,12,24,24,18]}},{name:'طريقة الحساب',rows:how,opt:{rtl:true,freeze:0,widths:[5,110]}}]);
  await download('مجمع-الإهلاك-'+asOf+'.xlsx',blob,blob.type)}
/* ---- price sheet: download with every car, fill, upload ---- */
async function depTplXls(){const rows=[['رقم داخلي (لا تغيره)','اللوحة','السيارة','الحالة','سعر الشراء','تاريخ الشراء','العمر (سنين)','القيمة المتبقية','تاريخ البيع'],
  ...depList().map(c=>[c.id,c.plate,[c.make,c.model,c.year].filter(Boolean).join(' '),c.status||'',c.buyPrice?{v:num(c.buyPrice),s:5}:'',c.buyDate?{v:xD(c.buyDate),s:6}:'',c.life?{v:num(c.life),s:7}:'',c.salvage?{v:num(c.salvage),s:5}:'',c.soldDate?{v:xD(c.soldDate),s:6}:''])];
  const how=[['ازاي تملا الشيت'],['اكتب سعر الشراء وتاريخ الشراء لكل سيارة (التاريخ بأي صيغة تاريخ في إكسيل).'],['العمر: سيبه فاضي = '+DEPL()+' سنين. القيمة المتبقية: سيبها فاضية = صفر.'],['تاريخ البيع للسيارات المباعة بس.'],['متغيرش العمود الأول. احفظ الملف وارفعه من شاشة «مجمع الإهلاك» ← «رفع شيت الأسعار».']];
  const blob=workbook([{name:'أسعار السيارات',rows,opt:{rtl:true,widths:[16,11,26,12,13,13,11,14,13]}},{name:'تعليمات',rows:how,opt:{rtl:true,freeze:0,widths:[90]}}]);await download('شيت-أسعار-السيارات.xlsx',blob,blob.type)}
const xToD=v=>{if(v==null||v==='')return '';if(v instanceof Date&&!isNaN(v))return v.getFullYear()+'-'+String(v.getMonth()+1).padStart(2,'0')+'-'+String(v.getDate()).padStart(2,'0');
  if(typeof v==='number'){const d=new Date(Date.UTC(1899,11,30)+v*864e5);return d.toISOString().slice(0,10)}const s=String(v).trim().replace(/\//g,'-');let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
  m=s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):''};
EXTRA.depUp=()=>{const i=document.createElement('input');i.type='file';i.accept='.xlsx,.xls';i.onchange=async()=>{const f=i.files[0];if(!f)return;try{await loadXls();
  const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true}),ws=wb.Sheets[wb.SheetNames[0]],R=XLSX.utils.sheet_to_json(ws,{header:1,raw:true});
  const ch=[],bad=[];R.slice(1).forEach(r=>{if(!r||!r.length)return;const c=byId('cars',String(r[0]||''))||D.cars.find(x=>normP(x.plate)===normP(String(r[1]||'')));if(!c){if(r[1])bad.push(r[1]);return}
    const o={buyPrice:r[4]===''||r[4]==null?'':num(r[4]),buyDate:xToD(r[5]),life:r[6]===''||r[6]==null?'':num(r[6]),salvage:r[7]===''||r[7]==null?'':num(r[7]),soldDate:xToD(r[8])};
    const d=Object.keys(o).filter(k=>String(c[k]??'')!==String(o[k]??''));if(d.length)ch.push([c,o])});
  if(!ch.length)return toast('مفيش تغييرات في الشيت'+(bad.length?' — لوحات مش موجودة: '+bad.slice(0,5).join('، '):''));
  openDlg('رفع أسعار السيارات',`<p>هيتحدث <b>${cn(ch.length)}</b> بسعر الشراء وتاريخه والعمر.${bad.length?`<br><span class="err">لوحات مش موجودة في البرنامج: ${esc(bad.slice(0,10).join('، '))}</span>`:''}</p><div style="max-height:300px;overflow:auto">${tbl25(['اللوحة','سعر الشراء','تاريخ الشراء','العمر','تاريخ البيع'],ch.map(([c,o])=>[esc(c.plate),o.buyPrice===''?'—':M(o.buyPrice),o.buyDate?fmtD(o.buyDate):'—',o.life||DEPL(),o.soldDate?fmtD(o.soldDate):'']))}</div>`,'<button class="btn p" id="dpOk">حفظ</button><button class="btn" data-c>إلغاء</button>');
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();$('#dpOk').onclick=async()=>{$('#dpOk').disabled=true;let n=0;for(const[c,o]of ch){try{await put('cars',{...byId('cars',c.id),...o});n++}catch(e){}}dlg.close();toast('اتحدثت '+cn(n));GLX=null;render()}}catch(e){toast('تعذّر قراءة الشيت: '+e.message)}};i.click()};
EXTRA.depXls=()=>depXls(Q.depAt);EXTRA.depTpl=()=>depTplXls();
EXTRA.depLife=async()=>{const v=num($('#depLife').value);if(!(v>0))return;await putSettings({depLife:v});GLX=null;toast('العمر الافتراضي بقى '+v+' سنين');render()};
/* ---- screen ---- */
R.dep=function(){if(mode==='cloud'&&!LOADED)return '<p class="muted" style="padding:40px 0">جارٍ تحميل البيانات…</p>';
  const at=d10(Q.depAt||today()),A=depList().map(c=>depOf(c,at)),V=A.filter(r=>match(r.c.plate,r.c.make,r.c.model,r.c.status)),ok=A.filter(r=>r.cost>0&&r.bd),miss=A.filter(r=>!(r.cost>0&&r.bd)&&r.c.status!=='مباعة'),sum=k=>r3d(ok.reduce((a,r)=>a+r[k],0));
  const runMon=r3d(ok.filter(r=>!r.stop&&r.n<r.life*12).reduce((a,r)=>a+r.mon,0)),own=ok.filter(r=>/تملك/.test(r.why));
  return `<section class="card"><div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between"><div><h2 style="margin:0">مجمع إهلاك السيارات</h2><p class="muted small" style="margin:4px 0 0">قسط ثابت، العمر الافتراضي ${DEPL()} سنين، والإهلاك بيتسجل آخر كل شهر.</p></div>
   <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end"><label class="small">حتى تاريخ<br><input type="date" id="depAt" value="${at}"></label><button class="btn p" data-a="depXls">⬇ تنزيل إكسيل (بالمعادلات)</button><button class="btn" data-a="depTpl">⬇ شيت أسعار السيارات</button>${canWrite?'<button class="btn" data-a="depUp">⬆ رفع شيت الأسعار</button>':''}</div></div>
   <div class="kpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:14px">${[['تكلفة السيارات',sum('cost')],['مجمع الإهلاك',sum('acc')],['القيمة الدفترية',sum('book')],['الإهلاك الشهري الحالي',runMon]].map(([a,b])=>`<div class="kpi"><span class="muted small">${a}</span><span class="v">${M(b)}</span></div>`).join('')}</div>
   ${miss.length?`<p class="bw" style="margin-top:12px">⚠ <b>${cn(miss.length)}</b> من غير سعر أو تاريخ شراء، فمش داخلة في الحساب. نزّل «شيت أسعار السيارات»، املاه، وارفعه.</p>`:''}
   ${own.length?`<p class="muted small">🔁 ${cn(own.length)} عليها إيجار منتهي بالتملك: الإهلاك واقف من بداية العقد (إيجار تمويلي).</p>`:''}
   ${isAdmin()?`<p class="small" style="margin-top:10px">العمر الافتراضي <input type="number" id="depLife" value="${DEPL()}" min="1" step="1" style="width:70px"> سنين <button class="btn s" data-a="depLife">حفظ</button> <span class="muted">— أي سيارة ليها عمر مختلف تكتبه في بياناتها.</span></p>`:''}</section>
   <section class="card" style="margin-top:12px">${tbl25(['اللوحة','السيارة','سعر الشراء','تاريخ الشراء','العمر','الإهلاك الشهري','الشهور','مجمع الإهلاك','القيمة الدفترية','ملاحظة'],V.map(r=>[`<b class="num">${esc(r.c.plate)}</b>`,esc([r.c.make,r.c.model,r.c.year].filter(Boolean).join(' ')),r.cost?M(r.cost):'—',r.bd?fmtD(r.bd):'—',r.cost?r.life:'',r.cost?M(r3d(r.mon)):'',r.cost?r.n:'',r.cost?M(r.acc):'',r.cost?M(r.book):'',`<span class="small ${r.flag?'err':'muted'}">${esc([r.why&&(r.why+' من '+fmtD(r.stop)),r.flag].filter(Boolean).join(' · '))}</span>`]))}</section>`};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='depAt'){Q.depAt=e.target.value;render()}});
Object.assign(EN,{"مجمع الإهلاك":"Accumulated depreciation","مجمع إهلاك السيارات":"Accumulated depreciation of cars","سعر الشراء":"Purchase price","تاريخ الشراء":"Purchase date","القيمة الدفترية":"Book value","الإهلاك الشهري":"Monthly depreciation","تاريخ البيع":"Sale date","العمر الإنتاجي (سنين)":"Useful life (years)","القيمة المتبقية":"Salvage value"});
