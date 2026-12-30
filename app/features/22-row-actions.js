/* ===== tidy row actions: keep the main buttons, put the rest under "⋯" ===== */
const PRI22={customers:['cust','editcustomers','custKs','custWarn'],contracts:['printK','payK','closeK','invCar','invK'],invoices:['openInv','printInv','payInv'],cars:['newKc','invCar','closeK','car'],payments:[],cases:['caseUp','casePrint','caseWa','editcases']};
document.head.insertAdjacentHTML('beforeend',`<style>
#main .acts{display:flex;flex-wrap:nowrap;gap:6px;align-items:center;justify-content:flex-end}
.mm22{position:relative;display:inline-block}.mm22>.btn{min-width:38px;font-weight:800;letter-spacing:1px}
.mm22 .mmP{position:absolute;top:calc(100% + 4px);inset-inline-end:0;z-index:50;background:var(--card,#fff);border:1px solid var(--line,#ddd);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:6px;display:flex;flex-direction:column;gap:4px;min-width:170px}
.mm22 .mmP[hidden]{display:none}.mm22 .mmP .btn{width:100%;justify-content:flex-start;text-align:start;border-radius:8px;white-space:nowrap}
.mm22.up .mmP{top:auto;bottom:calc(100% + 4px)}
</style>`);
document.addEventListener('click',e=>{if(!e.target.closest('.mm22'))document.querySelectorAll('.mm22 .mmP:not([hidden])').forEach(p=>p.hidden=true)});
const _draw22=draw;draw=function(){_draw22();const v=location.hash.slice(1).split('/')[0]||'',pri=PRI22[v]||[];
  $('#main')?.querySelectorAll('.acts').forEach(a=>{if(a.querySelector(':scope>.mm22'))return;const bs=[...a.children].filter(x=>x.matches('button,a.btn'));if(bs.length<=4)return;
    let keep=pri.map(p=>bs.find(b=>b.dataset.a===p)).filter(Boolean).slice(0,v==='customers'||v==='cases'?4:3);if(keep.length<2)keep=bs.filter(b=>!/^del/.test(b.dataset.a||'')).slice(0,3);
    const rest=bs.filter(b=>!keep.includes(b)).sort((x,y)=>(/^del/.test(x.dataset.a||'')?1:0)-(/^del/.test(y.dataset.a||'')?1:0));
    const w=document.createElement('div');w.className='mm22';w.innerHTML='<button type="button" class="btn s" aria-label="المزيد" title="المزيد">⋯</button><div class="mmP" hidden></div>';
    const P=w.querySelector('.mmP');rest.forEach(b=>{b.classList.add('s');P.appendChild(b)});keep.forEach(b=>a.appendChild(b));a.appendChild(w);
    P.addEventListener('click',()=>setTimeout(()=>P.hidden=true,0));
    w.firstChild.onclick=e=>{e.stopPropagation();const o=P.hidden;document.querySelectorAll('.mm22 .mmP').forEach(p=>p.hidden=true);if(o){P.hidden=false;const r=P.getBoundingClientRect();w.classList.toggle('up',r.bottom>innerHeight-8&&r.height<w.getBoundingClientRect().top)}}})};
Object.assign(EN,{"المزيد":"More"});
