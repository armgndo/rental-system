# phase 4 patches on the built page
P=OUT
s=open(P,encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a));s=s.replace(a,b)
# invoice paid: only that invoice's receipts (was: every receipt for every invoice)
r("const invPaid=i=>RentalCore.invPaid(i,D.payments);","const invPaid=i=>RentalCore.invPaid(i,ixGrpOf('payments','invoiceId',i.id));")
# long lists: first rows now, the rest on request (search and totals still use every record)
r("""const table=(cols,rows,emptyMsg)=>rows.length?`<div class="tbl scroll"><table class="stack"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`""",
  """let TBLMAX=300;addEventListener('hashchange',()=>{TBLMAX=300});document.addEventListener('click',e=>{if(e.target.closest('.more4 button')){e.preventDefault();TBLMAX+=1000;FORCE=true;render()}});
const table=(cols,rows,emptyMsg)=>rows.length?`<div class="tbl scroll"><table class="stack"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(0,TBLMAX).join('')}</tbody></table>${rows.length>TBLMAX?`<div class="more4" style="padding:12px;text-align:center"><button class="btn" type="button">عرض ${Math.min(1000,rows.length-TBLMAX)} كمان — ظاهر ${TBLMAX} من ${rows.length}</button></div>`:''}</div>`""")
open(P,'w',encoding='utf-8').write(s);print('phase4 patches ok')
s=open(P,encoding='utf-8').read()
# receipts excluding advances: worked out once per list, not again for every contract
r("const noAdv=f=>function(...a){const all=D.payments;D.payments=all.filter(p=>!isAdvP(p));try{return f.apply(this,a)}finally{D.payments=all}};",
  "const __NA=new WeakMap();const noAdv=f=>function(...a){const all=D.payments;let na=__NA.get(all);if(!na||na.n!==all.length){na={n:all.length,a:all.filter(p=>!isAdvP(p))};__NA.set(all,na)}D.payments=na.a;try{return f.apply(this,a)}finally{D.payments=all}};")
# a contract's numbers: only its own receipts and fines
r("fines:D.fines,payments:D.payments,lease:k.lease?","fines:ixGrpOf('fines','contractId',k.id),payments:ixGrpOf('payments','contractId',k.id),lease:k.lease?")
# what each invoice line has been paid: only that invoice's receipts
r("const linePaid=(i,skip)=>{const out=(i.lines||[]).map(()=>0);D.payments.forEach(p=>{if(p.invoiceId===i.id&&p.id!==skip)payShares(i,p).forEach((v,j)=>out[j]+=v)});return out};",
  "const linePaid=(i,skip)=>{const out=(i.lines||[]).map(()=>0);ixGrpOf('payments','invoiceId',i.id).forEach(p=>{if(p.id!==skip)payShares(i,p).forEach((v,j)=>out[j]+=v)});return out};")
# periods already billed for a contract: invoice lines indexed by contract once
r("function billedRanges(kid){const r=[];D.invoices.forEach(i=>{if(ED&&i.id&&i.id===ED.id)return;(i.lines||[]).forEach(x=>{if(x.contractId!==kid||!x.start||!x.end)return;const a=isoD(x.start),b=x.mode==='m'?dayAfter(x.end):isoD(x.end);if(b>a)r.push([a,b])})});return r}",
  "function linesByK(){const e=ixOf(D.invoices);if(!e.g.__lk){const m=new Map();for(const i of D.invoices)for(const x of (i.lines||[])){if(!x.contractId)continue;let l=m.get(x.contractId);if(!l)m.set(x.contractId,l=[]);l.push([i,x])}e.g.__lk=m}return e.g.__lk}\nfunction billedRanges(kid){const r=[];(linesByK().get(kid)||[]).forEach(([i,x])=>{if(ED&&i.id&&i.id===ED.id)return;if(!x.start||!x.end)return;const a=isoD(x.start),b=x.mode==='m'?dayAfter(x.end):isoD(x.end);if(b>a)r.push([a,b])});return r}")
open(P,'w',encoding='utf-8').write(s);print('phase4 patches 2 ok')
s=open(P,encoding='utf-8').read()
# money format: one number formatter reused (toLocaleString built a new one for every amount)
r("const money=v=>num(v).toLocaleString('en-US',{minimumFractionDigits:S.dec,maximumFractionDigits:S.dec});",
  "const __NF={};const money=v=>{const d=S.dec;const f=__NF[d]||(__NF[d]=new Intl.NumberFormat('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}));return f.format(num(v))};")
# top customers in the reports: one pass over the receipts instead of all receipts for every customer
r("const best=D.customers.map(cu=>{const ks=new Set(D.contracts.filter(k=>k.customerId===cu.id).map(k=>k.id));return {cu,v:D.payments.filter(p=>ks.has(p.contractId)||(p.invoiceId&&byId('invoices',p.invoiceId)?.customerId===cu.id)).reduce((a,p)=>a+num(p.amount),0),n:ks.size}})",
  "const __kc=new Map(D.contracts.map(k=>[k.id,k.customerId])),__ct=new Map();for(const p of D.payments){const o=new Set(),a=__kc.get(p.contractId);if(a!=null)o.add(a);if(p.invoiceId){const iv=byId('invoices',p.invoiceId);if(iv&&iv.customerId!=null)o.add(iv.customerId)}for(const c of o)__ct.set(c,(__ct.get(c)||0)+num(p.amount))}\n  const best=D.customers.map(cu=>({cu,v:__ct.get(cu.id)||0,n:ixGrpOf('contracts','customerId',cu.id).length}))")
open(P,'w',encoding='utf-8').write(s);print('phase4 patches 3 ok')
