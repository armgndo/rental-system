
/* ===== advances and insurance payouts are kept apart: they never pay off installments ===== */
const isAdvP=p=>!!(p&&(p.advance||p.insurance));
const noAdv=f=>function(...a){const all=D.payments;D.payments=all.filter(p=>!isAdvP(p));try{return f.apply(this,a)}finally{D.payments=all}};
calc=noAdv(calc);calcLease=noAdv(calcLease);kstat=noAdv(kstat);
const _stmt16=stmtRows;stmtRows=function(id){const R=noAdv(_stmt16)(id);const ks=new Set(D.contracts.filter(k=>k.customerId===id).map(k=>k.id));
  D.payments.filter(p=>p.advance&&ks.has(p.contractId)).forEach(p=>R.push({d:String(p.date).slice(0,10),doc:'سند قبض #'+p.no,desc:'دفعة مقدمة '+money(p.amount)+' (محفوظة، لا تُخصم من الأقساط)'+(p.ref?' · '+p.ref:''),dr:0,cr:0,adv:num(p.amount)}));return R};
const _gl16=autoGL;autoGL=function(){const out=noAdv(_gl16)();const mt=m=>amap('m:'+(m||''))||amap('m:');
  const ADV=byId('accounts','a2106')?'a2106':'a2102',INS=amap('other')&&byId('accounts','a4202')?'a4202':amap('other');
  D.payments.filter(isAdvP).forEach(p=>{const a=num(p.amount);if(!a||!p.date)return;out.push({d:String(p.date).slice(0,10),src:'سند قبض','ref':'#'+p.no,desc:payWho(p).name+'، '+(p.insurance?'تعويض تأمين':'دفعة مقدمة')+(p.note?'، '+p.note:''),l:[[mt(p.method),a,0],[p.insurance?INS:ADV,0,a]],auto:1})});return out};
Object.assign(EN,{'دفعة مقدمة (محفوظة، لا تُخصم من الأقساط)':'Advance (held, not deducted from installments)'});
