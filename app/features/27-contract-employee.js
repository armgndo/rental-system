/* ===== who issued each contract: shown under the contract number, filter by employee ===== */
const empName=by=>{if(!by)return '';const u=users().find(u=>u.username===by||u.name===by);return u?.name||by};
const kIssuer=k=>empName(k&&k.by);
const _draw27=draw;draw=function(){_draw27();const v=location.hash.slice(1).split('/')[0]||'';if(v!=='contracts')return;const M=$('#main');if(!M)return;
  const rows=[...M.querySelectorAll('tbody tr, table tr')].filter(tr=>tr.querySelector('[data-id]'));
  rows.forEach(tr=>{const id=tr.querySelector('[data-id]').dataset.id,k=byId('contracts',id);if(!k)return;const td=tr.querySelector('td');if(!td||td.querySelector('.iss27'))return;
    const n=kIssuer(k);td.insertAdjacentHTML('beforeend',`<br><span class="iss27 muted small" title="الموظف اللي أصدر العقد">👤 ${n?esc(n):'—'}</span>`);tr.dataset.iss=n||'—'});
  if(!M.querySelector('#kEmp')){const emps=[...new Set(D.contracts.map(kIssuer).map(x=>x||'—'))].sort((a,b)=>a.localeCompare(b,'ar'));
    const host=M.querySelector('.search, .sbar, input[type=search]')?.closest('div')||M.querySelector('h1,h2')?.parentElement;
    if(host)host.insertAdjacentHTML('beforeend',`<label class="small" style="display:inline-flex;gap:6px;align-items:center;margin-inline-start:8px">الموظف <select id="kEmp"><option value="">الكل</option>${emps.map(e=>`<option${Q.kemp===e?' selected':''}>${esc(e)}</option>`).join('')}</select></label>`)}
  if(Q.kemp)rows.forEach(tr=>{tr.style.display=tr.dataset.iss===Q.kemp?'':'none'})};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='kEmp'){Q.kemp=e.target.value;render()}});
EN["الموظف"]=EN["الموظف"]||"Employee";EN["الكل"]=EN["الكل"]||"All";
