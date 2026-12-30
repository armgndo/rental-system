/* ================= cars list: filter by status, customer, make, model, year, colour, owner, insurer, insurance, contract type — and search every field ================= */
const CF=['cf','cfu','cfe','cfm','cfd','cfy','cfc','cfo','cfi','cft'],CFMORE=['cfm','cfd','cfy','cfc','cfo','cfi','cft'];
const cfKey=v=>String(v??'').trim().replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[أإآ]/g,'ا').replace(/\s+/g,' ').toLowerCase();
const INSL={exp:'التأمين منتهي','30':'ينتهي خلال 30 يوماً',ok:'التأمين ساري',none:'بدون تاريخ تأمين'};
function carRow(c){const k=activeK(c.id),cu=k&&byId('customers',k.customerId),d=daysTo(c.insExp);return{c,k,cu,s:carState(c),ins:d===null?'none':d<0?'exp':d<=30?'30':'ok'}}
const kType=k=>k?String(k.leaseType||k.plan||'').trim():'';
function carPass(r,skip){const q=id=>id===skip?'':(Q[id]||''),c=r.c;
  const f=q('cf');if(f&&f!=='all'){const s=r.s[0];if(f==='ok'&&s!=='ok')return false;if(f==='rent'&&s!=='rent'&&s!=='late')return false;if(f==='late'&&s!=='late')return false;if(f==='svc'&&s!=='svc')return false;if(f.startsWith('st:')&&r.s[1]!==f.slice(3))return false}
  if(q('cfu')&&(q('cfu')==='-'?!!r.cu:r.cu?.id!==q('cfu')))return false;
  if(q('cfe')&&r.ins!==q('cfe'))return false;
  for(const[id,fld]of [['cfm','make'],['cfd','model'],['cfy','year'],['cfc','color'],['cfo','owner'],['cfi','insurer']])if(q(id)&&(cfKey(c[fld])||'-')!==q(id))return false;
  if(q('cft')&&(cfKey(kType(r.k))||'-')!==q('cft'))return false;
  return match(...Object.values(c).filter(v=>v!=null&&typeof v!=='object'),r.cu?.name,r.cu?.phone,r.cu?.civilId,r.k?.no)}
function carList(){return D.cars.map(carRow).filter(r=>carPass(r)).sort((a,b)=>String(a.c.plate).localeCompare(String(b.c.plate),'en',{numeric:true}))}
/* each list shows its values with how many cars have them under the other filters */
function carFilterBar(){const R0=D.cars.map(carRow);
  const opt=(k,l,v)=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(l)}</option>`;
  const box=(id,all,fixed)=>{const v=Q[id]==='all'?'':(Q[id]||'');return `<select id="${id}" aria-label="${esc(all)}"${v?' class="on"':''}>${opt('',all,v)}${fixed.map(([k,l])=>opt(k,l,v)).join('')}</select>`};
  const facet=(id,keyFn)=>{const m=new Map();R0.filter(r=>carPass(r,id)).forEach(r=>{const[k,l]=keyFn(r);const o=m.get(k)||{l,n:0};o.n++;m.set(k,o)});
    const v=Q[id]||'';if(v&&!m.has(v))m.set(v,{l:v,n:0});
    return [...m.entries()].sort((a,b)=>a[0]==='-'?1:b[0]==='-'?-1:String(a[1].l).localeCompare(String(b[1].l),'ar',{numeric:true})).map(([k,o])=>[k,o.l+' ('+o.n+')'])};
  const fld=(f,none)=>r=>{const x=String(r.c[f]??'').trim();return x?[cfKey(x),x]:['-',none]};
  const base=R0.filter(r=>carPass(r,'cf')),n=t=>base.filter(t).length,svc=new Map();base.filter(r=>r.s[0]==='svc').forEach(r=>svc.set(r.s[1],(svc.get(r.s[1])||0)+1));
  const st=[['ok','متاحة ('+n(r=>r.s[0]==='ok')+')'],['rent','مؤجرة ('+n(r=>r.s[0]==='rent'||r.s[0]==='late')+')'],['late','متأخرة ('+n(r=>r.s[0]==='late')+')'],...[...svc].map(([l,c])=>['st:'+l,l+' ('+c+')'])];
  const more=CFMORE.filter(id=>Q[id]).length,act=CF.filter(id=>Q[id]&&Q[id]!=='all').length+((Q.q||'').trim()?1:0);
  return `<div class="cfbar">${box('cf','كل الحالات',st)}${box('cfu','كل العملاء',facet('cfu',r=>r.cu?[r.cu.id,r.cu.name]:['-','بدون عقد مفتوح']))}${box('cfe','التأمين: الكل',facet('cfe',r=>[r.ins,INSL[r.ins]]))}</div>
  <details class="cfmore"${more?' open':''}><summary>فلاتر أخرى${more?' ('+more+')':''}</summary><div class="cfbar">
  ${box('cfm','كل الماركات',facet('cfm',fld('make','بدون ماركة')))}${box('cfd','كل الطرازات',facet('cfd',fld('model','بدون طراز')))}${box('cfy','كل السنوات',facet('cfy',fld('year','بدون سنة')))}${box('cfc','كل الألوان',facet('cfc',fld('color','بدون لون')))}
  ${box('cfo','كل الملاك',facet('cfo',fld('owner','بدون مالك')))}${box('cfi','كل شركات التأمين',facet('cfi',fld('insurer','بدون شركة')))}${box('cft','كل أنواع العقود',facet('cft',r=>{const t=kType(r.k);return t?[cfKey(t),t]:['-','بدون عقد مفتوح']}))}</div></details>
  <div class="cfsum"><span><b class="num">${carList().length}</b> من <span class="num">${D.cars.length}</span> سيارة</span>${act?'<button class="btn s" id="cfclr">مسح الفلاتر</button>':''}</div>`}
document.head.insertAdjacentHTML('beforeend',`<style id="cfCss">
.cfbar{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;margin:0 0 8px}
.cfbar select{width:100%;min-height:44px;border:1px solid var(--line);background:var(--card);border-radius:10px;padding:6px 10px;font-size:15px}
.cfbar select.on{border-color:var(--nvp);background:var(--nvs);font-weight:700}
.cfmore{margin:0 0 8px}.cfmore summary{cursor:pointer;font-weight:700;color:var(--nvp);padding:6px 2px;min-height:32px}
.cfsum{display:flex;align-items:center;gap:12px;margin:2px 2px 12px;color:var(--mut);font-size:14px}.cfsum b{color:var(--ink)}
</style>`);
document.addEventListener('change',e=>{const t=e.target;if(t&&CF.includes(t.id)&&t.id!=='cf'&&t.closest('#main')){Q[t.id]=t.value;render()}});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#cfclr')){CF.forEach(k=>Q[k]='');Q.q='';render()}});

applyLang();init();
}
