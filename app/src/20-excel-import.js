/* ================= upload an Excel sheet (.xlsx): fleet register (cars, users, insurance, contracts) + paid installments ================= */
async function unzipX(buf){const u=new Uint8Array(buf),dv=new DataView(u.buffer,u.byteOffset,u.byteLength),td=new TextDecoder();
  let e=-1;for(let i=u.length-22;i>=Math.max(0,u.length-70000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error('notzip');
  const n=dv.getUint16(e+10,true),files={};let p=dv.getUint32(e+16,true);
  for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;
    const meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
    const name=td.decode(u.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
    const ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);files[name.toLowerCase()]={meth,data:u.subarray(ds,ds+cs)}}
  return{async text(name){const f=files[String(name).toLowerCase()];if(!f)return null;let b=f.data;
    if(f.meth===8){if(typeof DecompressionStream==='undefined')throw new Error('nodecomp');b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
    return td.decode(b)}}}
async function readXlsx(buf){const z=await unzipX(buf),P=s=>new DOMParser().parseFromString(s,'application/xml');
  const ss=[],sx=await z.text('xl/sharedStrings.xml');
  if(sx)[...P(sx).getElementsByTagName('si')].forEach(si=>{let t='';[...si.childNodes].forEach(c=>{if(c.nodeName==='t')t+=c.textContent;else if(c.nodeName==='r'){const x=c.getElementsByTagName('t')[0];if(x)t+=x.textContent}});ss.push(t)});
  const wbx=await z.text('xl/workbook.xml');if(!wbx)throw new Error('notxlsx');
  const wb=P(wbx),rels=P(await z.text('xl/_rels/workbook.xml.rels')||'<x/>'),rm={};
  [...rels.getElementsByTagName('Relationship')].forEach(r=>rm[r.getAttribute('Id')]=r.getAttribute('Target'));
  const out=[];
  for(const s of [...wb.getElementsByTagName('sheet')]){
    const rid=s.getAttribute('r:id')||s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');let t=rm[rid]||'';
    t=t.startsWith('/')?t.slice(1):'xl/'+t.replace(/^\.\//,'');const x=await z.text(t);if(!x)continue;
    const rows=[];
    [...P(x).getElementsByTagName('row')].forEach(r=>{const ri=+r.getAttribute('r')-1;if(!(ri>=0))return;const row=rows[ri]=[];let ci=0;
      [...r.getElementsByTagName('c')].forEach(c=>{const ref=c.getAttribute('r');if(ref){ci=0;for(const ch of ref.replace(/\d+/g,''))ci=ci*26+ch.charCodeAt(0)-64;ci--}
        const ty=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];let val=null;
        if(ty==='s')val=v?(ss[+v.textContent]??''):null;
        else if(ty==='inlineStr')val=[...c.getElementsByTagName('t')].map(q=>q.textContent).join('');
        else if(ty==='str'||ty==='e')val=v?v.textContent:null;
        else if(ty==='b')val=v?v.textContent==='1':null;
        else if(v){const nn=parseFloat(v.textContent);val=isFinite(nn)?nn:v.textContent}
        row[ci]=val;ci++})});
    for(let i=0;i<rows.length;i++)rows[i]=Array.from(rows[i]||[],v=>v??null);
    out.push({name:s.getAttribute('name')||'',rows})}
  return out}

const arN=s=>String(s??'').replace(/[​-‏ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/^اا/,'ا').replace(/\s+/g,' ').trim().toLowerCase();
const cnum=v=>{if(typeof v==='number')return v;if(v==null)return null;const s=String(v).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/,/g,'').replace(/\.{2,}/g,'.').trim();return /^-?\d+(\.\d+)?$/.test(s)?parseFloat(s):null};
const xlD=n=>{const d=new Date(Math.round((n-25569)*864e5));return{y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()}};
const valD=(y,m,d)=>y>1990&&y<2100&&m>=1&&m<=12&&d>=1&&d<=31?y+'-'+pad(m)+'-'+pad(d):'';
function cellDate(v,swap){if(v==null||v==='')return '';
  if(typeof v==='number'){if(v<20000||v>80000)return '';let{y,m,d}=xlD(v);if(swap&&d<=12)[m,d]=[d,m];return valD(y,m,d)}
  const s=String(v).trim();let m=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);if(m)return valD(+m[1],+m[2],+m[3]);
  m=/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.]?(\d{4})/.exec(s);return m?valD(+m[3],+m[2],+m[1]):''}
const AMON={'يناير':1,'فبراير':2,'مارس':3,'ابريل':4,'مايو':5,'يونيو':6,'يوليو':7,'اغسطس':8,'سبتمبر':9,'اكتوبر':10,'نوفمبر':11,'ديسمبر':12,jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function monHdr(h){if(typeof h==='number'){if(h>20000&&h<80000){const d=xlD(h);return d.y*12+d.m-1}return null}
  const m=/^([a-z؀-ۿ]+)[\s\-\/.]*(\d{2,4})$/.exec(arN(h));if(!m)return null;const k=Object.keys(AMON).find(k=>m[1].startsWith(k));if(!k)return null;let y=+m[2];if(y<100)y+=2000;return y*12+AMON[k]-1}
const PMSET=new Set(['شيك','لينك','استقطاع','كي نت','نقدي','تحويل بنكي','بطاقه ائتمان','link','cheque','cash','knet'].map(arN));
const statusOf=e=>{const s=arN(e);return /^sold$|مباع/.test(s)?'مباعة':/سكراب|scrap/.test(s)?'سكراب':/^معرض|showroom/.test(s)?'معرض':''};
/* the customer named in a sheet is the same person as the car's user when the first name matches and another part of the name too */
const sameP=(a,b)=>{const x=arN(a).split(' ').filter(w=>w.length>1),y=arN(b).split(' ');return x.length>0&&x[0]===y[0]&&(x.length===1||x.slice(1).some(w=>y.includes(w)))};

function classify(sh){const rows=sh.rows;const hi=rows.findIndex((r,i)=>i<8&&r.filter(v=>v!=null&&String(v).trim()!=='').length>=3);if(hi<0)return{type:'empty'};
  const H=rows[hi],hn=H.map(arN),mons=H.map(monHdr),plate=hn.findIndex(h=>/لوحه|plate/.test(h));
  if(plate>=0&&mons.filter(x=>x!=null).length>=4)return{type:'paid',hi,H,hn,mons};
  if(plate>=0&&hn.some(h=>/جهه|شاسي|شاصي|vin|chassis|عميل|customer/.test(h)))return{type:'fleet',hi,H,hn};
  return{type:'unknown',hi}}

/* ---- paid-installments sheet: one row per car (or per customer group), one column per month ---- */
function parsePaid(sh,c){const{hi,hn,mons}=c,rows=sh.rows.slice(hi+1);
  const col=re=>hn.findIndex((h,i)=>mons[i]==null&&re.test(h));
  const cP=col(/لوحه|plate/),cC=col(/customer|عميل|جهه|الاسم/),cM=col(/طريقه|method|سداد|الدفع/),cQ=col(/^month|قسط|monthly|الشهري/),cD=col(/st date|^day|يوم|استقطاع|موعد/),cN=col(/تعليق|comment|ملاحظ/);
  const idx=mons.map((m,i)=>m!=null?i:-1).filter(i=>i>=0),cnt={};idx.forEach(i=>{const k=mons[i]-i;cnt[k]=(cnt[k]||0)+1});
  const off=+Object.entries(cnt).sort((x,y)=>y[1]-x[1])[0][0],ymOf=i=>{const t=off+i;return Math.floor(t/12)+'-'+pad(t%12+1)};
  const MC=[];for(let i=idx[0];i<=idx[idx.length-1];i++)if(![cP,cC,cM,cQ,cD,cN].includes(i))MC.push(i);
  const out=[];
  rows.forEach((r,ri)=>{const pl=r[cP],cu=r[cC];if((pl==null||String(pl).trim()==='')&&(cu==null||String(cu).trim()===''))return;
    const plate=typeof pl==='number'?String(Math.round(pl)):String(pl??'').trim(),customer=String(cu??'').replace(/\s+/g,' ').trim(),dd=cnum(r[cD]);
    const cells=MC.map(i=>{const v=r[i];if(v==null||String(v).trim()==='')return{e:1};if(String(v).trim()==='*')return{x:1};const n=cnum(v);return n==null?{t:String(v).trim()}:{n}});
    const has=x=>x.n!=null||x.t;const f=cells.findIndex(has);let l=-1;cells.forEach((x,j)=>{if(has(x))l=j});
    const months={},notes=[];
    if(f>=0)for(let j=f;j<=l;j++){const x=cells[j],ym=ymOf(MC[j]);if(x.x)continue;if(x.t){notes.push({ym,t:x.t});months[ym]=0;continue}months[ym]=x.e?0:x.n}
    out.push({plate,customer,method:String(r[cM]??'').trim(),monthly:cnum(r[cQ])||0,day:dd&&dd>=1&&dd<=31?Math.round(dd):1,months,notes,comment:String(r[cN]??'').trim(),row:hi+2+ri})});
  return{rows:out,from:ymOf(MC[0]),to:ymOf(MC[MC.length-1])}}
/* drop months before the car's contract start and amounts that cannot be one month's installment */
function planPaid(rows){const byPlate=new Map();D.cars.forEach(c=>{const p=normP(c.plate);byPlate.set(p,c);const s=p.split('/');if(s.length===2)byPlate.set(s[1]+'/'+s[0],c)});
  const skipped=[];
  const rs=rows.map(r=>{const car=byPlate.get(normP(r.plate)),k=car&&(activeK(car.id)||D.contracts.filter(x=>x.carId===car.id).sort((a,b)=>String(b.start).localeCompare(a.start))[0]);
    const st=k?String(k.start).slice(0,7):'',months={};
    for(const[ym,v]of Object.entries(r.months)){if(st&&ym<st){if(v)skipped.push(r.plate+' — '+mName(ym)+': '+k3(v)+' (قبل بداية العقد '+fdE(String(k.start).slice(0,10))+')');continue}
      if(r.monthly>0&&v>r.monthly*3+1){skipped.push(r.plate+' — '+mName(ym)+': '+k3(v)+' (أكبر من 3 أقساط)');continue}months[ym]=v}
    const notes=r.notes.filter(n=>!st||n.ym>=st).map(n=>mName(n.ym)+': '+n.t);
    return{plate:r.plate,customer:r.customer,method:r.method,monthly:r.monthly,day:r.day,months,comment:[r.comment,...notes].filter(Boolean).join(' / ')}}).filter(r=>Object.keys(r.months).length);
  return{rs,skipped}}
async function diffPaid(rows){const{rs,skipped}=planPaid(rows),out=await importPaid(rs,true);
  const sigI=i=>JSON.stringify((i.lines||[]).map(l=>[l.carId||'',l.carId?'':String(l.plate||''),l.mode,String(l.start).slice(0,10),String(l.end).slice(0,10),num(l.rate).toFixed(3)]));
  const sigP=p=>p?num(p.amount).toFixed(3)+'|'+JSON.stringify((p.alloc||[]).map(a=>[a.carId||a.plate||'',num(a.amount).toFixed(3)])):'';
  const inv=out.invoices.filter(i=>{const o=byId('invoices',i.id);return !o||sigI(o)!==sigI(i)});
  const pay=out.payments.filter(p=>sigP(byId('payments',p.id))!==sigP(p));
  const del=out.delPay.filter(id=>byId('payments',id));
  const keys=new Set([...inv.map(i=>i.id.slice(3)),...pay.map(p=>p.id.slice(3)),...del.map(id=>id.slice(3))]);
  const items=[...keys].map(k=>{const iv=out.invoices.find(i=>i.id==='hi_'+k),oi=byId('invoices','hi_'+k),np=out.payments.find(p=>p.id==='hp_'+k),op=byId('payments','hp_'+k);
    return{cu:iv?.billTo||oi?.billTo||'',ym:k.slice(-7),old:op?num(op.amount):0,nw:np?num(np.amount):0,isNew:!oi,due:iv?num(iv.total):0}})
    .sort((a,b)=>a.ym.localeCompare(b.ym)||String(a.cu).localeCompare(String(b.cu),'ar'));
  return{inv,pay,del,cust:out.customers,items,skipped,rows:rs.length}}
async function applyPaid(d){await bulk({customers:d.cust,invoices:d.inv,payments:d.pay});for(const id of d.del)if(byId('payments',id))await del('payments',id)}

/* ---- fleet register: one row per car with its customer, user (driver), contract and insurance ---- */
const FCOL=[['tpl',/ضد الغير/],['insStart',/بدايه التامين/],['insExp',/نهايه التامين|انتهاء التامين/],['insurer',/شركه التامين|insurer/],['insCost',/المجموع|اجمالي|total/],
  ['handover',/بدايه العقد|تاريخ الاستلام|handover/],['start',/تسليم|delivery/],['plate',/لوحه|plate/],['vin',/شاسي|شاصي|vin|chassis/],['make',/ماركه|make|brand/],['cls',/فئه|class|category/],
  ['modelOrYear',/موديل|model/],['year',/سنه الصنع|^year|^السنه/],['color',/لون|colou?r/],['civil',/مدني|civil/],['entity',/جهه|customer|العميل/],['owner',/مالك|owner/],['months',/مده|duration/],
  ['type',/نوع العقد|contract type/],['monthly',/قسط|monthly|ايجار/],['phone',/هاتف|phone|تلفون|موبايل|جوال/],['userish',/مستخدم|user|driver|سائق/]];
function fleetKeys(sh,c){const rows=sh.rows.slice(c.hi+1),K={};const vals=i=>rows.map(r=>r[i]).filter(v=>v!=null&&String(v).trim()!=='');
  c.hn.forEach((h,i)=>{if(!h)return;for(const[k,re]of FCOL){if(!re.test(h))continue;
    if(k==='userish'){const vs=vals(i),pm=vs.filter(v=>PMSET.has(arN(v))).length;if(vs.length&&pm/vs.length>=.5){if(K.pay==null)K.pay=i}else if(K.user==null)K.user=i}
    else if(k==='modelOrYear'){const vs=vals(i),yr=vs.filter(v=>{const n=cnum(v);return n!=null&&n>=1990&&n<=2035&&Math.round(n)===n}).length;if(vs.length&&yr/vs.length>=.6){if(K.year==null)K.year=i}else if(K.cls==null)K.cls=i}
    else if(K[k]==null)K[k]=i;break}});return K}
/* Excel read dd/mm dates typed as text as mm/dd: the ones it turned into dates have day and month swapped */
function detectSwap(sh,c,K){let txt=0,bad=0,nd=0;sh.rows.slice(c.hi+1).forEach(r=>['handover','start','insStart','insExp','tpl'].forEach(k=>{const v=K[k]==null?null:r[K[k]];
  if(typeof v==='number'&&v>20000&&v<80000){nd++;if(xlD(v).d>12)bad++}else if(typeof v==='string'){const m=/^(\d{1,2})[\/\-.](\d{1,2})/.exec(v.trim());if(m&&+m[1]>12)txt++}}));return{nd,on:nd>0&&txt>0&&bad===0}}
function parseFleet(sh,c,K,swap){const recs=new Map();
  const get=(r,k)=>K[k]==null?null:r[K[k]],str=(r,k)=>{const v=get(r,k);return v==null?'':typeof v==='number'?String(Math.round(v*1000)/1000):String(v).replace(/[​-‏]/g,'').replace(/\s+/g,' ').trim()};
  sh.rows.slice(c.hi+1).forEach((r,ri)=>{const pl=str(r,'plate');if(!pl)return;
    const o={plate:pl,row:c.hi+2+ri,vin:str(r,'vin').toUpperCase(),make:str(r,'make'),cls:str(r,'cls'),year:(n=>n>=1990&&n<=2035?Math.round(n):'')(cnum(get(r,'year'))),color:str(r,'color'),civil:str(r,'civil'),
      user:str(r,'user'),handover:cellDate(get(r,'handover'),swap),entity:str(r,'entity'),start:cellDate(get(r,'start'),swap),owner:str(r,'owner'),months:parseInt(str(r,'months'))||'',type:str(r,'type'),
      monthly:cnum(get(r,'monthly'))||'',phone:str(r,'phone'),pay:str(r,'pay'),tpl:cellDate(get(r,'tpl'),swap),insurer:str(r,'insurer'),insStart:cellDate(get(r,'insStart'),swap),insExp:cellDate(get(r,'insExp'),swap),insCost:cnum(get(r,'insCost'))||''};
    if(/^sold$/i.test(o.user))o.user='';
    const key=normP(pl),ex=recs.get(key);if(!ex){recs.set(key,o);return}for(const k in o)if((ex[k]===''||ex[k]==null)&&o[k]!==''&&o[k]!=null)ex[k]=o[k]});
  return recs}
function planFleet(recs,opt){const cars=[],newCu=[],ks=[],conf=[],noK=[],upd=[],cuP=new Map(),ent={};
  const cust=new Map();D.customers.forEach(c=>cust.set(arN(c.name),c));
  const byVin=new Map(D.cars.filter(c=>String(c.chassis||'').length>=11).map(c=>[String(c.chassis).toUpperCase(),c]));
  const byPl=new Map();D.cars.forEach(c=>{const p=normP(c.plate);byPl.set(p,c);const s=p.split('/');if(s.length===2)byPl.set(s[1]+'/'+s[0],c)});
  const findCu=e=>{for(const x of [e,e.split(/\s[-–]\s/)[0],e.replace(/[a-z]+/gi,' ')]){const c=cust.get(arN(x));if(c)return c}return null};
  const patchCu=(cu,r)=>{const b=cuP.get(cu.id)||{...cu};let ch=0;if(!b.phone&&r.phone){b.phone=r.phone;ch=1}if(!b.civilId&&r.civil&&r.user&&sameP(cu.name,r.user)){b.civilId=r.civil;ch=1}if(ch||cu.imp)cuP.set(cu.id,b)};
  let kno=nextNo('contracts');
  for(const r of recs.values()){const st=statusOf(r.entity);
    const car=(r.vin.length>=11&&byVin.get(r.vin))||byPl.get(normP(r.plate));
    let cu=null;if(r.entity&&!st){cu=findCu(r.entity);if(!cu){cu={id:'xc_'+hashN(arN(r.entity)),imp:1,name:r.entity,phone:''};cust.set(arN(r.entity),cu);newCu.push(cu)}patchCu(cu,r)}
    const ins={};if(r.insurer)ins.insurer=r.insurer;if(r.insExp)ins.insExp=r.insExp;if(r.insStart)ins.insStart=r.insStart;if(r.insCost)ins.insCost=r.insCost;if(r.tpl)ins.tplExp=r.tpl;
    const drv={};if(r.user)drv.driver=r.user;if(r.civil)drv.driverCivil=r.civil;if(r.handover)drv.driverSince=r.handover;
    if(car){const n={...car},ch=[];
      const fill=(k,v,l)=>{if(v!==''&&v!=null&&(car[k]===''||car[k]==null)){n[k]=v;ch.push(l)}},set=(k,v,l)=>{if(v!==''&&v!=null&&String(car[k]??'')!==String(v)){n[k]=v;ch.push(l)}};
      if(r.vin.length>=11)fill('chassis',r.vin,'الشاصي');fill('make',r.make,'الماركة');fill('model',r.cls,'الطراز');fill('year',r.year,'السنة');fill('color',r.color,'اللون');fill('owner',r.owner,'المالك');
      set('insurer',ins.insurer,'شركة التأمين');set('insStart',ins.insStart,'بداية التأمين');set('insExp',ins.insExp,'نهاية التأمين');set('insCost',ins.insCost,'قيمة التأمين');set('tplExp',ins.tplExp,'التأمين ضد الغير');
      set('driver',drv.driver,'المستخدم');set('driverCivil',drv.driverCivil,'مدني المستخدم');set('driverSince',drv.driverSince,'تاريخ الاستلام');if(st)set('status',st,'الحالة');
      if(ch.length){cars.push(n);upd.push([car.plate,ch,r.plate!==car.plate&&normP(r.plate)!==normP(car.plate)?r.plate:''])}
      if(cu){const k=activeK(car.id);
        if(!k)noK.push([car.plate,cu.name]);
        else if(k.customerId!==cu.id)conf.push([car.plate,byId('customers',k.customerId)?.name||'—',r.entity]);
        else{const nk={...k};let kc=0;const kf=(f,v)=>{if(v!==''&&v!=null&&(k[f]===''||k[f]==null)){nk[f]=v;kc=1}};kf('months',r.months);kf('leaseType',r.type);if(PMSET.has(arN(r.pay)))kf('payType',r.pay);if(kc)ks.push(nk)}}}
    else{const id='xs_'+hashN(normP(r.plate));
      ent[id]=r.entity;cars.push({id,imp:1,plate:normP(r.plate),make:r.make,model:r.cls,year:r.year,color:r.color,chassis:r.vin.length>=11?r.vin:'',owner:r.owner,...ins,...drv,status:st||'متاحة',daily:'',monthly:r.monthly,notes:r.vin&&r.vin.length<11?'رقم الشاصي في الشيت مختصر: '+r.vin:''});
      const sd=r.start||r.handover,garage=!!cu&&/كراج/.test(arN(cu.name));
      if(cu&&sd&&(!garage||opt.garage)){const mo=num(r.months)||'',def=garage?12:48;
        ks.push({id:'xk_'+hashN(normP(r.plate)),no:kno++,imp:1,lease:true,customerId:cu.id,carId:id,start:sd+'T09:00',end:addMonths(sd,mo||def)+'T09:00',plan:garage?'يومي':'شهري',rate:garage?GARAGE_RATE:num(r.monthly),months:mo,leaseType:r.type||'',payType:PMSET.has(arN(r.pay))?r.pay:'',kmLimit:0,closed:false,returnAt:'',notes:'من شيت Excel'+(mo?'':' — المدة غير مذكورة في الشيت، افتراضي '+def+' شهر'),created:sd+'T09:00'})}
      else if(cu)noK.push([normP(r.plate),cu.name+(sd?'':' — بدون تاريخ في الشيت')])}}
  const custs=[...newCu.map(c=>cuP.get(c.id)||c),...[...cuP.values()].filter(c=>!c.imp)];
  return{cars,custs,ent,newCu:newCu.length,ks,newK:ks.filter(k=>k.imp&&!byId('contracts',k.id)).length,newCars:cars.filter(c=>!byId('cars',c.id)).length,upd,conf,noK,garageNew:[...recs.values()].some(r=>!((r.vin.length>=11&&byVin.get(r.vin))||byPl.get(normP(r.plate)))&&/كراج/.test(arN(r.entity)))}}

/* ---- preview, then apply ---- */
let UPX=null;
async function upLoad(buf,name,pend){toast('جارٍ قراءة الملف…');let sheets;
  try{sheets=await readXlsx(buf)}catch(e){console.warn(e);return toast(e&&e.message==='nodecomp'?'المتصفح لا يدعم قراءة ملفات Excel — حدّث المتصفح':'تعذّر قراءة الملف — تأكد أنه ملف Excel بصيغة .xlsx')}
  const L=sheets.map(sh=>({sh,c:classify(sh)}));let sw=false,nd=0;
  L.forEach(x=>{if(x.c.type==='fleet'){x.K=fleetKeys(x.sh,x.c);const d=detectSwap(x.sh,x.c,x.K);nd+=d.nd;if(d.on)sw=true}});
  UPX={name,pend,L,nd,opt:{fleet:true,paid:true,garage:true,swap:!!sw}};await upPreview()}
const upSum=(l,v,cls='')=>`<div${cls?' class="'+cls+'"':''}><span>${l}</span><b class="num">${v}</b></div>`;
const upDet=(t,cols,rows)=>rows.length?`<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700">${t} (${rows.length})</summary>${table(cols,rows,'')}</details>`:'';
async function upPreview(){const U=UPX,o=U.opt;let html='',any=0;
  for(const x of U.L){const nm=esc(x.sh.name);
    if(x.c.type==='fleet'){any=1;x.plan=planFleet(parseFleet(x.sh,x.c,x.K,o.swap),o);const p=x.plan;
      html+=`<div class="card" style="margin-bottom:12px"><h3>ورقة «${nm}» — سجل السيارات والعملاء</h3>
      <label class="ck" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="up_fleet"${o.fleet?' checked':''}> أدخل السيارات والمستخدمين والتأمين والعقود الجديدة</label>
      <div class="sum">${upSum('سيارات جديدة',p.newCars)}${upSum('سيارات تُحدَّث بياناتها',p.cars.length-p.newCars)}${upSum('عملاء جدد',p.newCu)}${upSum('عقود جديدة',p.newK)}${upSum('عقود تُكمَّل بياناتها',p.ks.length-p.newK)}${upSum('تعارضات (لن تُغيَّر)',p.conf.length)}</div>
      ${upDet('السيارات الجديدة',['اللوحة','السيارة','الجهة / الحالة','المستخدم'],p.cars.filter(c=>!byId('cars',c.id)).map(c=>{const k=p.ks.find(k=>k.carId===c.id),cu=k&&(byId('customers',k.customerId)||p.custs.find(z=>z.id===k.customerId));return `<tr><td class="num"><b>${esc(c.plate)}</b></td><td>${esc([c.make,c.model,c.year,c.color].filter(Boolean).join(' '))}</td><td>${c.status!=='متاحة'?'<span class="pill m">'+esc(c.status)+'</span>':esc(cu?.name||p.ent[c.id]||'')}${k?'<br><span class="muted small">عقد '+(k.plan==='يومي'?'يومي '+k3(k.rate):'شهري '+k3(k.rate))+' من '+fdE(String(k.start).slice(0,10))+'</span>':''}</td><td class="small">${esc(c.driver||'')}</td></tr>`}))}
      ${upDet('سيارات تُحدَّث',['اللوحة','الحقول'],p.upd.map(([pl,ch,alt])=>`<tr><td class="num"><b>${esc(pl)}</b>${alt?'<br><span class="muted small">في الشيت: '+esc(alt)+'</span>':''}</td><td class="small">${esc(ch.join('، '))}</td></tr>`))}
      ${upDet('عملاء جدد أو تُكمَّل بياناتهم',['العميل','الهاتف','الرقم المدني'],p.custs.map(c=>`<tr><td>${esc(c.name)}${c.imp?' <span class="pill b">جديد</span>':''}</td><td class="num">${esc(c.phone||'')}</td><td class="num">${esc(c.civilId||'')}</td></tr>`))}
      ${upDet('تعارض: السيارة عند عميل آخر في البرنامج — لم تُغيَّر',['اللوحة','في البرنامج','في الشيت'],p.conf.map(([a,b,c])=>`<tr><td class="num"><b>${esc(a)}</b></td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`))}
      ${upDet('بدون عقد مفتوح في البرنامج — لم يُنشأ عقد',['اللوحة','العميل في الشيت'],p.noK.map(([a,b])=>`<tr><td class="num"><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`))}
      ${p.garageNew?`<label class="ck" style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="up_garage"${o.garage?' checked':''}> سيارات الكراج الجديدة: عقد يومي ${k3(GARAGE_RATE)} د.ك من تاريخ الاستلام</label>`:''}</div>`}
    else if(x.c.type==='paid'){any=1;x.pr=parsePaid(x.sh,x.c);x.diff=await diffPaid(x.pr.rows);const d=x.diff;
      html+=`<div class="card" style="margin-bottom:12px"><h3>ورقة «${nm}» — الأقساط المسددة</h3><p class="muted small" style="margin:4px 0">الأشهر من ${mName(x.pr.from)} إلى ${mName(x.pr.to)} · ${x.pr.rows.length} سطر. الأشهر التي لم تتغير لا تُلمس.</p>
      <label class="ck" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="up_paid"${o.paid?' checked':''}> حدّث فواتير الأقساط وسندات القبض</label>
      <div class="sum">${upSum('أشهر تتغير',d.items.length)}${upSum('فواتير شهرية جديدة',d.items.filter(i=>i.isNew).length)}${upSum('سندات قبض جديدة / معدّلة',d.pay.length)}${upSum('سندات تُحذف (صار القسط غير مسدد)',d.del.length)}${upSum('قيم تُتجاهل',d.skipped.length)}</div>
      ${upDet('الأشهر التي تتغير',['العميل','الشهر','المدفوع في البرنامج','المدفوع حسب الشيت'],d.items.map(i=>`<tr><td>${esc(i.cu)}${i.isNew?' <span class="pill b">جديد</span>':''}</td><td class="num">${mName(i.ym)}</td><td class="r">${i.isNew?'—':M(i.old)}</td><td class="r" style="${i.nw<i.old-0.0005?'color:var(--r);font-weight:700':''}">${M(i.nw)}</td></tr>`))}
      ${upDet('قيم تُتجاهل',['السطر'],d.skipped.map(s=>`<tr><td class="small">${esc(s)}</td></tr>`))}</div>`}
    else if(x.c.type==='unknown')html+=`<div class="card" style="margin-bottom:12px"><h3>ورقة «${nm}»</h3><p class="muted">لم أتعرّف على أعمدة هذه الورقة — لن تُستورد.</p></div>`}
  if(!any)html+=`<p class="err">لا توجد في الملف ورقة سيارات أو أقساط معروفة (يلزم عمود «رقم اللوحة»).</p>`;
  if(U.nd)html+=`<label class="ck" style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="up_swap"${o.swap?' checked':''}> التواريخ التي حوّلها Excel مقلوبة (اليوم مكان الشهر) — صحّحها</label>`;
  openDlg('رفع شيت Excel: '+U.name,html,`${any?'<button class="btn p" id="up_go">إدخال البيانات</button>':''}<button class="btn" data-c>إلغاء</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  [['up_fleet','fleet',0],['up_paid','paid',0],['up_garage','garage',1],['up_swap','swap',1]].forEach(([id,k,re])=>{const e=document.getElementById(id);if(e)e.onchange=()=>{o[k]=e.checked;if(re)upPreview()}});
  const g=$('#up_go');if(g)g.onclick=upApply}
async function upApply(){const U=UPX,o=U.opt,b=$('#up_go');b.disabled=true;b.textContent='جارٍ الإدخال…';const msg=[];
  try{if(o.fleet)for(const x of U.L.filter(x=>x.plan)){const p=x.plan;if(p.cars.length||p.custs.length||p.ks.length){await bulk({customers:p.custs,cars:p.cars,contracts:p.ks});msg.push(p.newCars+' سيارة جديدة، '+(p.cars.length-p.newCars)+' محدّثة')}}
    if(o.paid&&U.L.some(x=>x.pr)){const need=o.fleet?U.L.filter(x=>x.plan).flatMap(x=>x.plan.ks.map(k=>k.id)):[];
      for(let t=0;t<40&&need.some(id=>!byId('contracts',id));t++)await new Promise(r=>setTimeout(r,500));
      LIX=null;let n=0;for(const x of U.L.filter(x=>x.pr)){const d=await diffPaid(x.pr.rows);if(d.items.length)await applyPaid(d);n+=d.items.length}msg.push(n+' شهر أقساط')}
    if(U.pend)await putSettings({[U.pend]:1});
    dlg.close();FORCE=true;render();toast('تم الإدخال: '+(msg.join(' · ')||'لا تغييرات'))}
  catch(e){console.warn(e);b.disabled=false;b.textContent='إدخال البيانات';$('#err').textContent='تعذّر الإدخال — حاول مرة أخرى'}}
EXTRA.upXlsx=()=>{const i=document.createElement('input');i.type='file';i.accept='.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  i.onchange=async()=>{const f=i.files[0];if(!f)return;if(/\.xls$/i.test(f.name))return toast('صيغة .xls القديمة غير مدعومة — احفظ الملف بصيغة .xlsx من Excel');upLoad(await f.arrayBuffer(),f.name)};i.click()};
/* the sheet the user sent in chat on 13/12/2026, waiting for review on the dashboard */
EXTRA.upPend=()=>{const e=document.getElementById('pendXlsx');if(!e)return;const b=Uint8Array.from(atob(e.textContent.trim()),c=>c.charCodeAt(0));upLoad(b.buffer,e.dataset.name,'pendXlsx1')};
EXTRA.upPendNo=()=>putSettings({pendXlsx1:1});
const _dashU=R.dashboard;R.dashboard=function(){const h=_dashU.apply(this,arguments),e=document.getElementById('pendXlsx');if(!e||S.pendXlsx1===1||!(mode==='local'||SLOADED)||!allow('upPend'))return h;
  return `<div class="card" style="margin-bottom:16px;border-color:var(--b);display:flex;flex-wrap:wrap;gap:10px;align-items:center"><div style="flex:1 1 260px"><b>شيت «${esc(e.dataset.name)}» جاهز للإدخال</b><br><span class="muted small">السيارات والمستخدمون والتأمين، والأقساط المسددة حتى نوفمبر 2026. تظهر لك كل التغييرات قبل الإدخال.</span></div><button class="btn p" data-a="upPend">مراجعة وإدخال</button><button class="btn" data-a="upPendNo">إخفاء</button></div>`+h};


