/* ================= merged: fleet sheet (Universal) — monthly leases, invoices, Excel ================= */
let ED=null,FORCE=false,LIX=null;
const k3=v=>num(v).toLocaleString('en-US',{minimumFractionDigits:3,maximumFractionDigits:3});
const fdE=s=>{if(!s)return '—';const[y,m,d]=String(s).slice(0,10).split('-');return d+'/'+m+'/'+y};
const dnum=s=>{if(!s)return null;const[y,m,d]=String(s).slice(0,10).split('-').map(Number);return Date.UTC(y,m-1,d)/864e5};
const ddays=(a,b)=>{const x=dnum(a),y=dnum(b);return x==null||y==null?0:Math.max(0,y-x)};
const monthOf=ds=>{const[y,m]=ds.split('-').map(Number);const last=new Date(y,m,0).getDate();return[y+'-'+pad(m)+'-01',y+'-'+pad(m)+'-'+pad(last)]};
const monthsBetween=(f,t)=>{const[a1,b1]=f.split('-').map(Number),[a2,b2]=t.split('-').map(Number);return Math.max(1,(a2-a1)*12+(b2-b1)+1)};
const addMonths=(ds,n)=>{const[y,m,d]=ds.split('-').map(Number);const t=new Date(y,m-1+n,d);return t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate())};
const lineAmt=l=>l.mode==='m'?num(l.qty)*num(l.rate):ddays(l.start,l.end)*num(l.rate);
const lineDur=l=>l.mode==='m'?num(l.qty)+(num(l.qty)===1?' MONTH':' MONTHS'):ddays(l.start,l.end)+' DAYS';
const invTot=i=>(i.lines||[]).reduce((a,l)=>a+lineAmt(l),0);
const invPaid=i=>D.payments.filter(p=>p.invoiceId&&p.invoiceId===i.id).reduce((a,p)=>a+num(p.amount),0);
function payShares(i,p){const L=i.lines||[],out=L.map(()=>0),amts=L.map(lineAmt),t=amts.reduce((x,y)=>x+y,0),a=num(p.amount);let rest=a;
  if(Array.isArray(p.alloc)&&p.alloc.length){p.alloc.forEach(e=>{let j=e.li;if(!(L[j]&&(!e.carId||L[j].carId===e.carId)))j=L.findIndex(l=>l.carId===e.carId);if(j>=0){out[j]+=num(e.amount);rest-=num(e.amount)}})}
  if(Math.abs(rest)>0.0005&&t>0)amts.forEach((x,j)=>out[j]+=rest*x/t);
  return out}
const linePaid=(i,skip)=>{const out=(i.lines||[]).map(()=>0);D.payments.forEach(p=>{if(p.invoiceId===i.id&&p.id!==skip)payShares(i,p).forEach((v,j)=>out[j]+=v)});return out};
function LI(){if(LIX)return LIX;const x={k:{},unl:{},unlT:{},carY:{}};const pays={};D.payments.forEach(p=>{if(p.invoiceId)(pays[p.invoiceId]=pays[p.invoiceId]||[]).push(p)});
  const kids=new Set(D.contracts.map(k=>k.id));
  D.invoices.forEach(i=>{const L=i.lines||[],sh=L.map(()=>0);
    (pays[i.id]||[]).forEach(p=>{const y=toDate(p.date)?.getFullYear();payShares(i,p).forEach((v,j)=>{sh[j]+=v;const c=L[j].carId;if(c){const m=(x.carY[c]=x.carY[c]||{});m[y]=(m[y]||0)+v}})});
    L.forEach((l,j)=>{const a=lineAmt(l);
      if(l.contractId&&kids.has(l.contractId)){const o=x.k[l.contractId]||(x.k[l.contractId]={inv:0,share:0});o.inv+=a;o.share+=sh[j]}
      else{const c=i.customerId||'';x.unl[c]=(x.unl[c]||0)+a-sh[j];x.unlT[c]=(x.unlT[c]||0)+a}})});
  return LIX=x}
function calcLease(k){const st=toDate(k.start),en=k.closed?(toDate(k.returnAt)||new Date()):new Date();
  const days=Math.max(0,Math.ceil((en-st)/864e5));const o=LI().k[k.id]||{inv:0,share:0};
  const fines=D.fines.filter(f=>f.contractId===k.id&&f.charge).reduce((a,f)=>a+num(f.amount),0);
  const total=o.inv+num(k.extras)+num(k.damages)+num(k.fuelCharge)+fines-num(k.discount);
  const paid=D.payments.filter(p=>p.contractId===k.id).reduce((a,p)=>a+num(p.amount),0)+o.share;
  const kmUsed=k.closed?Math.max(0,num(k.kmIn)-num(k.kmOut)):0;
  return {days,rent:o.inv,kmUsed,extraKm:0,extraKmCost:0,fines,total,paid,bal:total-paid,late:!k.closed&&toDate(k.end)<new Date(),lease:1}}
const custBal=id=>D.contracts.filter(k=>k.customerId===id).reduce((a,k)=>a+calc(k).bal,0)+(LI().unl[id]||0);
const unlinkedAll=()=>Object.values(LI().unl).reduce((a,v)=>a+(v>0?v:0),0);
const lastBilled=kid=>D.invoices.reduce((m,i)=>(i.lines||[]).reduce((mm,l)=>l.contractId===kid&&l.end>mm?l.end:mm,m),'');

/* ---- import the fleet sheet program (embedded 96 cars, its browser data, or its backup file) ---- */
const normN=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
const hashN=s=>Array.from(s).reduce((h,ch)=>(Math.imul(h,31)+ch.charCodeAt(0))>>>0,7).toString(36);
const fleetSeed=()=>JSON.parse(document.getElementById('fleetSeed').textContent);
async function importFleet(src){
  const cars=src.cars||[],invs=src.invs||src.invoices||[];
  const out={cars:[],customers:[],contracts:[],invoices:[]};
  const cust=new Map(D.customers.map(c=>[normN(c.name),c]));const carMap={},kMap={};let kno=nextNo('contracts');
  for(const c of cars){const plate=String(c.plate||'').trim();if(!plate)continue;
    const ex=D.cars.find(x=>String(x.plate).trim()===plate);let carId;
    if(ex&&!ex.fleet){carId=ex.id}
    else{carId=ex?ex.id:'f_'+c.id;out.cars.push({...(ex||{}),id:carId,fleet:1,fid:c.id,plate,make:ex?.make||'',model:c.model||'',year:c.year===''?'':num(c.year)||'',color:c.color||'',chassis:c.vin||'',owner:c.owner||'',monthly:c.monthly===''?'':num(c.monthly),daily:c.daily===''||c.daily==null?'':num(c.daily),notes:c.note||'',status:ex?.status||'متاحة'})}
    carMap[c.id]=carId;
    const name=String(c.customer||'').trim();let cu=null;
    if(name&&name!=='بديلة'){cu=cust.get(normN(name));
      if(!cu){cu={id:'fc_'+hashN(normN(name)),fleet:1,name,phone:c.phone||''};cust.set(normN(name),cu);out.customers.push(cu)}
      else if(!cu.phone&&c.phone){cu={...cu,phone:c.phone};cust.set(normN(name),cu);const i=out.customers.findIndex(x=>x.id===cu.id);i<0?out.customers.push(cu):out.customers[i]=cu}}
    if(c.contract&&cu){const kid='fk_'+c.id,old=D.contracts.find(k=>k.id===kid);
      if(!old&&D.contracts.some(k=>!k.closed&&k.carId===carId))continue;
      const daily=num(c.daily)>0;
      const k={...(old||{}),id:kid,no:old?old.no:kno++,fleet:1,lease:true,customerId:cu.id,carId,start:c.contract+'T09:00',end:addMonths(c.contract,num(c.months)||12)+'T09:00',plan:daily?'يومي':'شهري',rate:daily?num(c.daily):num(c.monthly),months:c.months===''?'':num(c.months),leaseType:c.type||'',payType:c.pay||'',sheetBal:c.balance??'',kmLimit:0,closed:!!c.ret,returnAt:c.ret?c.ret+'T09:00':'',notes:old?.notes||c.note||'',created:old?.created||c.contract+'T09:00'};
      out.contracts.push(k);kMap[c.id]=kid}}
  for(const i of invs){const cu=cust.get(normN(i.billTo));
    out.invoices.push({id:'fi_'+i.id,fleet:1,no:i.no,date:i.date,customerId:cu?.id||'',cid:i.cid||'',billTo:i.billTo||'',loc:i.loc||'',phone:i.phone||'',comments:i.comments||'',notes:i.notes||'',
      lines:(i.lines||[]).map(l=>({...l,carId:carMap[l.carId]||'',contractId:kMap[l.carId]||''})),total:i.total||0})}
  const n=await bulk(out);
  const st={fleetImported:true};if(S.company==='شركتي لتأجير السيارات')st.company='يونيفرسال لتأجير السيارات';
  await putSettings(st);return n}
async function autoFleet(){if(S.fleetImported||!canWrite)return;let src=null;
  try{const o=JSON.parse(localStorage.getItem('universal-fleet-v1')||'null');if(o&&Array.isArray(o.cars)&&o.cars.length)src=o}catch(e){}
  try{const n=await importFleet(src||fleetSeed());toast('تم دمج بيانات برنامج الأسطول: '+n+' سجل')}catch(e){toast('تعذّر دمج بيانات الأسطول')}}
const fleetCard=()=>D.cars.some(c=>c.fleet)||!canWrite?'':`<div class="card" style="margin-bottom:18px;border-color:var(--b)"><h3>سيارات برنامج الأسطول</h3><p class="muted">أضف سيارات الأسطول المسجلة في الشيت (96 سيارة) مع عملائها وعقودها الشهرية إلى هذا البرنامج.</p><div class="bar"><button class="btn p" data-a="fleetSeed">استيراد سيارات الأسطول</button></div></div>`;

