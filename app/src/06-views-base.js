/* ---------- views ---------- */
const ICON={arrears:'M12 8v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',users:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6',invoices:'M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4',journal:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',dashboard:'M3 13h8V3H3zm10 8h8V11h-8zM3 21h8v-6H3zm10-18v6h8V3z',contracts:'M6 2h9l5 5v15H6zM14 3v5h5M9 13h8M9 17h8',cars:'M5 16l1.6-5A2 2 0 0 1 8.5 9.6h7a2 2 0 0 1 1.9 1.4L19 16v4h-2v-2H7v2H5zM7.5 15.5h.01M16.5 15.5h.01',customers:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0',payments:'M3 6h18v12H3zM3 10h18M7 15h4',expenses:'M12 3v18M17 7H9.5a2.5 2.5 0 0 0 0 5h5a2.5 2.5 0 0 1 0 5H6',fines:'M12 3l9 16H3zM12 10v4M12 17h.01',reports:'M4 20V10M10 20V4M16 20v-7M22 20H2',settings:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .3-1.5-1.5L17 5l-3-1-1 2h-2l-1-2-3 1 .3 2L5.8 8.3 4 8 3 11l2 1v0l-2 1 1 3 2-.3 1.5 1.5L7 19l3 1 1-2h2l1 2 3-1-.3-2 1.5-1.5 2 .3 1-3z'};
const VIEWS=[['dashboard','الرئيسية'],['contracts','العقود'],['invoices','الفواتير'],['arrears','المتأخرات'],['cars','السيارات'],['customers','العملاء'],['payments','سندات القبض'],['expenses','المصروفات'],['fines','المخالفات'],['journal','القيود'],['reports','التقارير'],['users','المستخدمون'],['settings','الإعدادات']];
const Q={};
const view=()=>{const h=location.hash.slice(1);if(h==='invoice')return ED?'invoice':'invoices';return VIEWS.some(v=>v[0]===h)?h:'dashboard'};
function draw(){LIX=null;
  applyWM();if(users().length&&!CU)restoreUser();canWrite=BASEW&&uCan('edit');if(users().length&&!CU){$('#nav').innerHTML=railExtra();bindRail();$('#main').innerHTML=loginView();bindLogin();return}
  let v=view();if(!canView(v))v=VIEWS.map(x=>x[0]).find(canView)||'dashboard';if(v==='invoice'&&!FORCE&&document.getElementById('invEd'))return;FORCE=false;
  $('#nav').innerHTML=VIEWS.filter(x=>canView(x[0])).map(([k,l])=>`<a href="#${k}" class="${k===v||(v==='invoice'&&k==='invoices')?'on':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]}"/></svg><span>${l}</span></a>`).join('');
  const keep=document.activeElement&&document.activeElement.id==='q'?[document.activeElement.selectionStart]:null;
  $('#main').innerHTML=R[v]();
  if(keep){const q=$('#q');if(q){q.focus();try{q.setSelectionRange(keep[0],keep[0])}catch(e){}}}
  bind(v)}
const top=(t,btn)=>`<div class="top"><h1>${t}</h1>${repBar()}${canWrite?btn||'':''}</div>`;
const search=(ph,extra='')=>`<div class="bar"><input type="search" id="q" placeholder="${ph}" value="${esc(Q.q||'')}">${extra}</div>`;
const sel=(id,opts,val)=>`<select id="${id}">${opts.map(([a,b])=>`<option value="${esc(a)}"${a===val?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
const match=(...vals)=>{const q=(Q.q||'').trim().toLowerCase();return !q||vals.some(x=>String(x??'').toLowerCase().includes(q))};
const table=(cols,rows,emptyMsg)=>rows.length?`<div class="tbl scroll"><table class="stack"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`:`<div class="tbl"><div class="empty">${emptyMsg}</div></div>`;
const A=(act,id,l,cls='')=>allow(act)?`<button class="btn s ${cls}" data-a="${act}" data-id="${esc(id)}">${l}</button>`:'';

