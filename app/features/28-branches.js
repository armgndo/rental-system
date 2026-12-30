
/* ===== branches: company branches, each user belongs to one, records carry their branch, screens show one branch or all ===== */
const BR_COLS=['contracts','invoices','payments','cars','expenses','fines','repls','cases','moves','journal','notes'];
const branches=()=>{const b=Array.isArray(S.branches)&&S.branches.length?S.branches:[{id:'main',name:'الفرع الرئيسي'}];return b};
const brMain=()=>branches()[0].id;
const brName=id=>(branches().find(b=>b.id===(id||brMain()))||{}).name||'—';
const brOf=r=>r&&r.branch&&branches().some(b=>b.id===r.branch)?r.branch:brMain();
const brFree=()=>!CU||CU.role==='admin'||CU.allBr;            // may see every branch
let BRV=sessionStorage.getItem('dp.br')||'';                   // '' = all branches
const brView=()=>{if(branches().length<2)return '';if(!brFree())return CU.branch||brMain();return BRV};
/* stamp new records with the user's branch (or the branch being viewed) */
const _put28=put;put=async function(col,obj){if(BR_COLS.includes(col)&&obj&&!obj.branch){const b=(CU&&CU.branch)||brView()||'';if(b)obj={...obj,branch:b}}return _put28(col,obj)};
/* screens: while drawing, show only the chosen branch */
const _draw28=draw;draw=function(){const b=brView();if(!b)return _draw28();const keep={};
  BR_COLS.forEach(c=>{if(Array.isArray(D[c])){keep[c]=D[c];D[c]=D[c].filter(r=>brOf(r)===b)}});
  const g=typeof GLX!=='undefined'?GLX:null;try{GLX=null}catch(e){}
  try{_draw28()}finally{Object.assign(D,keep);try{GLX=null}catch(e){}}};
/* branch picker next to the user name */
const _rx28=railExtra;railExtra=function(){const h=_rx28();if(branches().length<2)return h;
  const pick=brFree()?`<select id="rx_br" class="small" style="max-width:170px;background:#ffffff14;color:#fff;border:1px solid #ffffff55;border-radius:10px;padding:6px 10px;font-weight:600"><option value="">كل الفروع</option>${branches().map(b=>`<option value="${esc(b.id)}"${BRV===b.id?' selected':''}>${esc(b.name)}</option>`).join('')}</select>`:`<span class="small">🏢 ${esc(brName(CU.branch))}</span>`;
  return h.replace('<div class="rx">','<div class="rx">'+pick)};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='rx_br'){BRV=e.target.value;sessionStorage.setItem('dp.br',BRV);FORCE=true;render()}});
/* car form: which branch the car is at */
if(SCHEMA.cars&&!SCHEMA.cars.f.some(f=>f[0]==='branch'))SCHEMA.cars.f.push(['branch','الفرع',{o:()=>branches().map(b=>[b.id,b.name])}]);
/* user form: branch + see-all-branches */
function brUserFields(){const f=dlg.querySelector('.form');if(!f||document.getElementById('u_branch'))return;const u=BRU;
  f.insertAdjacentHTML('beforeend',`<label>الفرع<select id="u_branch">${branches().map(b=>`<option value="${esc(b.id)}"${(u?.branch||brMain())===b.id?' selected':''}>${esc(b.name)}</option>`).join('')}</select></label><label class="ck"><input type="checkbox" id="u_allBr"${u?.allBr?' checked':''}> يشوف كل الفروع</label>`)}
let BRU=null;const _uf28=userForm;userForm=function(u){BRU=u;_uf28(u);brUserFields()};
const _ps28=putSettings;putSettings=async function(o){if(o&&Array.isArray(o.users)&&document.getElementById('u_branch')){const un=$('#u_user')?.value.trim(),b=$('#u_branch').value,all=!!$('#u_allBr')?.checked;
    o={...o,users:o.users.map(x=>x.username===un?{...x,branch:b,allBr:all}:x)};const r=await _ps28(o);if(CU&&CU.username===un){CU={...CU,branch:b,allBr:all}}return r}return _ps28(o)};
/* users page: branches card (admin) and each user's branch */
function brCardHTML(){const bs=branches(),used=id=>BR_COLS.reduce((a,c)=>a+(D[c]||[]).filter(r=>brOf(r)===id).length,0)+users().filter(u=>(u.branch||brMain())===id).length;
  const card=`<div class="card" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">فروع الشركة</h3>${isAdmin()?'<button class="btn s p" data-a="brNew">+ فرع جديد</button>':''}</div>
   <p class="muted small" style="margin:6px 0 10px">كل موظف بيتسجل على فرعه، وكل عقد وفاتورة وسند وسيارة بتتسجل على فرع الموظف اللي عملها. الموظف يشوف فرعه بس، إلا لو مدير أو معلم عليه «يشوف كل الفروع». أول فرع هو الرئيسي، والبيانات القديمة محسوبة عليه.</p>
   ${table(['الرمز','الفرع / الاسم التجاري','المنطقة','الرقم الموحد','الهاتف','الموظفين','السجلات',''],bs.map((b,i)=>`<tr><td class="num">${esc(b.code||String(i+1).padStart(2,'0'))}</td><td><b>${esc(b.name)}</b>${i===0?' <span class="pill b">رئيسي</span>':''}${b.trade&&b.trade!==b.name?'<br><span class="muted small">'+esc(b.trade)+'</span>':''}${b.addr?'<br><span class="muted small">'+esc(b.addr)+'</span>':''}${b.rep?'<br><span class="muted small">الممثل القانوني: '+esc(b.rep)+'</span>':''}</td><td>${esc(b.area||'')}</td><td class="num">${esc(b.uno||'')}</td><td class="num">${[b.phone,b.phone2,b.phone3,b.phone4].filter(Boolean).map(esc).join('<br>')}</td><td>${users().filter(u=>(u.branch||brMain())===b.id).map(u=>esc(u.name)).join('، ')||'—'}</td><td class="num">${used(b.id).toLocaleString('en')}</td><td>${isAdmin()?`<div class="acts"><button class="btn s" data-a="brEdit" data-id="${esc(b.id)}">تعديل</button>${i>0&&!used(b.id)?`<button class="btn s d" data-a="brDel" data-id="${esc(b.id)}">حذف</button>`:''}</div>`:''}</td></tr>`))}</div>`;
  return card}
const brInject=h=>{const card=brCardHTML(),i=h.indexOf('<div class="card"');return i<0?card+h:h.slice(0,i)+card+h.slice(i)};
const _ru28=R.users;R.users=function(){return brInject(_ru28.call(R))};
const _du28=draw;draw=function(){_du28();if((location.hash.slice(1)||'')!=='users')return;document.querySelectorAll('#main [data-u]').forEach(b=>{const u=users().find(x=>x.id===b.dataset.u),td=b.closest('tr')?.querySelector('td');if(u&&td&&!td.querySelector('.br28'))td.insertAdjacentHTML('beforeend',`<br><span class="br28 muted small">🏢 ${esc(brName(u.branch))}${u.allBr?' · كل الفروع':''}</span>`)})};
function brForm(b){const isNew=!b;b=b||{};
  const nx=String(branches().length+(isNew?1:0)).padStart(2,'0');openDlg(isNew?'فرع جديد':'تعديل الفرع',`<div class="form"><label>الرمز<input id="br_c" value="${esc(b.code||(isNew?nx:String(branches().findIndex(x=>x.id===b.id)+1).padStart(2,'0')))}"></label><label>اسم الفرع *<input id="br_n" value="${esc(b.name||'')}"></label><label>المنطقة<input id="br_ar" value="${esc(b.area||'')}"></label><label>الاسم التجاري<input id="br_t" value="${esc(b.trade||'')}"></label><label>الرقم الموحد<input id="br_u" value="${esc(b.uno||'')}"></label><label class="w">العنوان<input id="br_a" value="${esc(b.addr||'')}"></label><label class="w">اسم الممثل القانوني<input id="br_r" value="${esc(b.rep||'')}"></label><label>تلفون 1<input id="br_p" value="${esc(b.phone||'')}"></label><label>تلفون 2<input id="br_p2" value="${esc(b.phone2||'')}"></label><label>تلفون 3<input id="br_p3" value="${esc(b.phone3||'')}"></label><label>تلفون 4<input id="br_p4" value="${esc(b.phone4||'')}"></label></div>`,'<button class="btn p" id="br_ok">حفظ</button><button class="btn" data-c>إلغاء</button>');
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  $('#br_ok').onclick=async()=>{const n=$('#br_n').value.trim();if(!n)return $('#err').textContent='اكتب اسم الفرع';if(branches().some(x=>x.name===n&&x.id!==b.id))return $('#err').textContent='الاسم ده موجود';
    const o={...b,id:b.id||('br_'+uid().slice(-6)),name:n,code:$('#br_c').value.trim(),area:$('#br_ar').value.trim(),trade:$('#br_t').value.trim(),uno:$('#br_u').value.trim(),addr:$('#br_a').value.trim(),rep:$('#br_r').value.trim(),phone:$('#br_p').value.trim(),phone2:$('#br_p2').value.trim(),phone3:$('#br_p3').value.trim(),phone4:$('#br_p4').value.trim()};if(o.code&&branches().some(x=>x.code===o.code&&x.id!==o.id))return $('#err').textContent='الرمز ده مستخدم لفرع تاني';const list=branches().filter(x=>x.id!==o.id);
    if(isNew)list.push(o);else list.splice(branches().findIndex(x=>x.id===o.id),0,o);await putSettings({branches:list});dlg.close();toast('اتحفظ الفرع');FORCE=true;render()}}
EXTRA.brNew=()=>brForm();EXTRA.brEdit=id=>brForm(branches().find(b=>b.id===id));
EXTRA.brDel=async id=>{const b=branches().find(x=>x.id===id);if(!b)return;await putSettings({branches:branches().filter(x=>x.id!==id)});toast('اتحذف الفرع '+b.name);FORCE=true;render()};
const _allow28=allow;allow=function(a){if(a==='brNew'||a==='brEdit'||a==='brDel')return isAdmin();return _allow28(a)};
/* branch shown in contract list rows when viewing all branches */
const _draw28c=draw;draw=function(){_draw28c();if(branches().length<2||brView())return;const v=(location.hash.slice(1)||'').split('/')[0];if(!['contracts','invoices','cars'].includes(v))return;
  document.querySelectorAll('#main tr').forEach(tr=>{const b=tr.querySelector('[data-id]');if(!b)return;const r=byId(v,b.dataset.id);const td=tr.querySelector('td');if(r&&td&&!td.querySelector('.brr'))td.insertAdjacentHTML('beforeend',`<br><span class="brr muted small">🏢 ${esc(brName(brOf(r)))}</span>`)})};
Object.assign(EN,{"فروع الشركة":"Company branches","فرع جديد":"New branch","+ فرع جديد":"+ New branch","الفرع":"Branch","كل الفروع":"All branches","يشوف كل الفروع":"Sees all branches","تعديل الفرع":"Edit branch","اسم الفرع *":"Branch name *","رئيسي":"Main","الرمز":"Code","المنطقة":"Area","الاسم التجاري":"Trade name","الرقم الموحد":"Unified no.","اسم الممثل القانوني":"Legal representative"});

document.head.insertAdjacentHTML('beforeend','<style>#rx_br option{color:#13244d;background:#fff}#rx_br:focus{outline:2px solid var(--gd,#e2b04a)}.rail:not(.lux .rail) #rx_br{}</style>');
