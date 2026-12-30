/* ---------- domain logic ---------- */
const byId=(c,id)=>D[c].find(x=>x.id===id);
const carName=c=>c?[c.make,c.model,c.year].filter(Boolean).join(' '):'—';
const UNIT={'يومي':1,'أسبوعي':7,'شهري':30};
const RATEKEY={'يومي':'daily','أسبوعي':'weekly','شهري':'monthly'};
function calc(k){if(k.lease)return calcLease(k);
  const st=toDate(k.start),en=toDate(k.closed?k.returnAt:k.end)||st;
  const hrs=Math.max(0,(en-st)/36e5-num(S.grace));
  const days=Math.max(1,Math.ceil(hrs/24-1e-9));
  const rent=num(k.rate)*days/(UNIT[k.plan]||1);
  const kmUsed=k.closed?Math.max(0,num(k.kmIn)-num(k.kmOut)):0;
  const limit=num(k.kmLimit);
  const extraKm=k.closed&&limit>0?Math.max(0,kmUsed-limit*days):0;
  const extraKmCost=extraKm*num(k.extraKmPrice??S.extraKm);
  const fines=D.fines.filter(f=>f.contractId===k.id&&f.charge).reduce((a,f)=>a+num(f.amount),0);
  const total=rent+num(k.extras)+extraKmCost+num(k.damages)+num(k.fuelCharge)+fines-num(k.discount);
  const paid=D.payments.filter(p=>p.contractId===k.id).reduce((a,p)=>a+num(p.amount),0);
  const late=!k.closed&&toDate(k.end)<new Date();
  return {days,rent,kmUsed,extraKm,extraKmCost,fines,total,paid,bal:total-paid,late}}
const activeK=carId=>D.contracts.find(k=>!k.closed&&k.carId===carId);
function carState(c){const k=activeK(c.id);if(k)return calc(k).late?['late',k.lease?'انتهى العقد':'متأخرة','r']:['rent','مؤجرة','a'];if(['صيانة','موقوفة','معرض','مباعة','سكراب'].includes(c.status))return['svc',c.status,'m'];return['ok','متاحة','']}
const nextNo=col=>D[col].reduce((m,x)=>Math.max(m,num(x.no)),0)+1;
const kLabel=k=>{const cu=byId('customers',k.customerId),c=byId('cars',k.carId);return '#'+k.no+' — '+(cu?cu.name:'')+' — '+(c?c.plate:'')};
function contractForDate(carId,date){const t=toDate(date);if(!t)return null;return D.contracts.find(k=>k.carId===carId&&toDate(k.start)<=new Date(t.getTime()+864e5-1)&&(toDate(k.closed?k.returnAt:k.end)>=t||!k.closed))}
function alerts(){
  const out=[];
  D.contracts.filter(k=>!k.closed).forEach(k=>{const c=calc(k);if(c.late)out.push(['r','عقد #'+k.no+(k.lease?' ('+(byId('cars',k.carId)?.plate||'')+') انتهت مدته في '+fmtD(k.end)+' ولم يُغلق':' متأخر عن موعد الإرجاع ('+fmtDT(k.end)+')'),'contracts']);else{const d=daysTo(String(k.end).slice(0,10));if(d===0)out.push(['b','عقد #'+k.no+' يُرجع اليوم '+fmtDT(k.end),'contracts']);else if(k.lease&&d!==null&&d>0&&d<=30)out.push(['a','عقد #'+k.no+' ('+(byId('cars',k.carId)?.plate||'')+') ينتهي خلال '+d+' يوم','contracts'])}});
  D.cars.forEach(c=>{
    [['insExp','التأمين'],['tplExp','التأمين ضد الغير'],['regExp','الدفتر (الترخيص)']].forEach(([f,l])=>{const d=daysTo(c[f]);if(d!==null&&d<=30)out.push([d<0?'r':'a',l+' للسيارة '+c.plate+(d<0?' منتهٍ منذ '+(-d)+' يوم':' ينتهي خلال '+d+' يوم'),'cars'])});
    if(num(c.nextServiceKm)>0&&num(c.km)>=num(c.nextServiceKm)-500)out.push([num(c.km)>=num(c.nextServiceKm)?'r':'a','السيارة '+c.plate+' تستحق الصيانة (العداد '+num(c.km).toLocaleString('en')+' / الموعد '+num(c.nextServiceKm).toLocaleString('en')+')','cars'])});
  D.customers.forEach(c=>{const d=daysTo(c.licenseExp);if(d!==null&&d<0&&D.contracts.some(k=>!k.closed&&k.customerId===c.id))out.push(['r','رخصة قيادة العميل '+c.name+' منتهية وله عقد مفتوح','customers'])});
  const ui=D.invoices.filter(i=>invTot(i)-invPaid(i)>0.0005&&daysTo(i.date)!==null&&daysTo(i.date)<-30);if(ui.length)out.push(['a',ui.length+' فاتورة مضى عليها أكثر من 30 يوماً ولم تُسدَّد بالكامل','invoices']);const unpaid=D.fines.filter(f=>!f.paid).length;if(unpaid)out.push(['a',unpaid+' مخالفة مرورية غير مسددة','fines']);
  return out}

