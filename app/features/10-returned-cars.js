
/* ===== cars that came back or were replaced: the person says what each one is now ===== */
const CST=[['مباعة','مباعة'],['معرض','في المعرض'],['متاحة','متاحة للتأجير'],['صيانة','في الصيانة'],['سكراب','سكراب'],['قانونية','محولة قانونية']];
const lastK=c=>D.contracts.filter(k=>k.carId===c.id&&k.closed).sort((a,b)=>String(b.billTo||b.returnAt||b.end).localeCompare(String(a.billTo||a.returnAt||a.end)))[0];
function stCars(){return D.cars.filter(c=>{if(activeK(c.id))return false;if(c.review)return true;const k=c.status==='متاحة'||!c.status?lastK(c):null;return k&&k.lease&&!(c.stOk&&c.stOk>=isoD(k.billTo||k.returnAt||''))}).map(c=>({c,k:lastK(c)}))}
const exCars=()=>D.contracts.filter(k=>!k.closed&&k.lease&&isoD(k.end)&&isoD(k.end)<today()).sort((a,b)=>String(a.end).localeCompare(b.end));
EXTRA.setSt=async v=>{const[id,s]=String(v).split('|'),c=byId('cars',id);if(!c)return;try{await put('cars',{...c,status:s,stOk:today(),review:''});toast(c.plate+': '+(CST.find(x=>x[0]===s)||[])[1])}catch(e){}};
const _allow10=allow;allow=function(a){return a==='setSt'?canWrite&&uCan('edit'):_allow10(a)};
const _al10=alerts;alerts=function(){const o=_al10(),n=D.cars.length?stCars().length:0;if(n)o.unshift(['a',cn(n)+' رجعت أو استُبدلت وتحتاج تحديد حالتها','dashboard']);return o};
const _dash10=R.dashboard;R.dashboard=function(){let h=_dash10.call(R);const i=h.indexOf('<div class="duo">');if(i<0)return h;const A1=stCars(),B=exCars(),ed=allow('setSt');if(!A1.length&&!B.length)return h;
  const row=(c,k,t,b)=>`<div class="sr">${pic(c)}<div class="si">${plate(c)} <span class="small muted">${esc(c.model||'')}</span><br><span class="small">${t}</span></div><div class="sb">${b}</div></div>`;
  return h.slice(0,i)+`<section class="card stc" id="stc"><h2>سيارات تحتاج تحديث حالتها</h2>${A1.length?`<h3>رجعت أو استُبدلت <span class="pill a num">${A1.length}</span></h3>${A1.map(({c,k})=>row(c,k,[k?'كانت مع '+esc(byId('customers',k.customerId)?.name||''):'',k&&(k.billTo||k.returnAt)?(k.endU?'آخر فاتورة حتى ':'حتى ')+'<span class="num">'+fmtD(k.billTo||k.returnAt)+'</span>':'',k?.replBy?'حلّت محلها '+esc(k.replBy):'',c.review?'<b class="late">'+esc(c.review)+'</b>':''].filter(Boolean).join('، '),ed?CST.map(([s,l],j)=>`<button class="btn s${j<2?' p':''}" data-a="setSt" data-id="${esc(c.id)}|${s}">${l}</button>`).join(''):'')).join('')}`:''}
  ${B.length?`<h3>انتهى عقدها وما زال مفتوحًا <span class="pill r num">${B.length}</span></h3>${B.slice(0,Q.stAll?500:6).map(k=>{const c=byId('cars',k.carId);return c?row(c,k,esc(byId('customers',k.customerId)?.name||'')+'، انتهى <span class="num">'+fmtD(k.end)+'</span>',allow('closeCars')?`<button class="btn s p" data-a="closeOne" data-id="${esc(k.id)}">رجعت أو اتباعت</button>${A('editK',k.id,'تمديد')}`:''):''}).join('')}${B.length>6&&!Q.stAll?`<button class="btn s" data-a="openStAll">عرض الكل (${B.length})</button>`:''}`:''}</section>`+h.slice(i)};
EXTRA.openStAll=()=>{Q.stAll=1;render()};EXTRA.closeOne=id=>{const k=byId('contracts',id);if(k)EXTRA.closeCars(k.customerId,id)};

/* a car can also be held for a legal case: not available for rent */
if(!OPT.status.includes('قانونية'))OPT.status.push('قانونية');
const _cs10=carState;carState=function(c){const r=_cs10(c);return r[0]==='ok'&&c&&c.status==='قانونية'?['svc','محولة قانونية','m']:r};
Object.assign(EN,{"محولة قانونية":"Held for legal case","قانونية":"Legal"});
document.head.insertAdjacentHTML('beforeend','<style>.stc .sb{gap:6px}.stc .sb .btn{padding:6px 11px;font-size:13px;min-height:34px}</style>');
