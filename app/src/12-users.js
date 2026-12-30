/* ================= watermark ================= */
function applyWM(){const t=S.watermark??'m.moustafa@alkhalidauto.com';let w=document.getElementById('wm');
  if(!w){w=document.createElement('div');w.id='wm';w.setAttribute('aria-hidden','true');document.body.appendChild(w)}
  w.innerHTML=t?Array.from({length:40},()=>`<span>${esc(t)}</span>`).join(''):'';$('#printArea').dataset.wm=t||''}

/* ================= users, roles and permissions (local convenience lock, not real security) ================= */
let CU=null,BASEW=true;
const SECS=VIEWS.map(v=>v[0]).filter(k=>k!=='settings'&&k!=='users');
const users=()=>Array.isArray(S.users)?S.users:[];
const isAdmin=()=>!users().length||CU?.role==='admin';
const uCan=x=>{if(isAdmin())return true;const p=CU?.perms||{};if(x==='edit')return !!p.edit;if(x==='del')return !!p.del;return true};
const canView=k=>{if(k==='settings'||k==='users')return isAdmin();if(isAdmin())return true;return (CU?.perms?.views||[]).includes(k==='invoice'?'invoices':k)};
const VIEW_ACTS=/^(print|x|open|alloc|car$|cust$|arrCar|htmlInv|pdfInv|mailInv|csv|rep)/;
function allow(a){if(VIEW_ACTS.test(a))return true;if(/journal$|^jFor$/.test(a))return canWrite&&isAdmin();if(/^del/.test(a)||a==='mergeCust')return canWrite&&uCan('del');if(a==='saveS'||a==='backup'||a==='wipeDemo'||a==='fleetSeed'||a==='paidSeed'||/^up(Xlsx|Pend)/.test(a)||a==='demo')return canWrite&&isAdmin();return canWrite}
async function hashPw(u,p){const s='dp|'+u+'|'+p;try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(const c of s)h=(Math.imul(h,33)^c.charCodeAt(0))>>>0;return 'x'+h.toString(16)}}
function restoreUser(){const id=sessionStorage.getItem('dp.user');CU=users().find(u=>u.id===id)||null}
function loginView(){return `<div class="card" style="max-width:420px;margin:8vh auto"><h2 style="margin-bottom:6px">تسجيل الدخول</h2><p class="muted">أدخل اسم المستخدم وكلمة المرور.</p><div class="form" style="grid-template-columns:1fr"><label>اسم المستخدم<input id="lg_u" autocomplete="username"></label><label>كلمة المرور<input id="lg_p" type="password" autocomplete="current-password"></label></div><div class="err" id="lg_err"></div><div class="bar" style="margin-top:10px"><button class="btn p" id="lg_go">دخول</button></div></div>`}
function bindLogin(){const go=async()=>{const u=$('#lg_u').value.trim(),p=$('#lg_p').value;const usr=users().find(x=>x.username===u);if(usr&&usr.pass===await hashPw(u,p)){CU=usr;sessionStorage.setItem('dp.user',usr.id);FORCE=true;render()}else $('#lg_err').textContent='اسم المستخدم أو كلمة المرور غير صحيحة'};
  $('#lg_go').onclick=go;$('#lg_p').onkeydown=e=>{if(e.key==='Enter')go()};$('#lg_u').focus()}
function logout(){CU=null;sessionStorage.removeItem('dp.user');location.hash='';FORCE=true;render()}
function railExtra(){return `<div class="rx">${users().length&&CU?`<span class="small">👤 ${esc(CU.name||CU.username)}${CU.role==='admin'?' (مدير)':''}</span><button class="btn s" id="rx_out">خروج</button>`:''}<button class="btn s" id="rx_lang">${LANG==='en'?'عربي':'English'}</button></div>`}
const PERMN={edit:'إضافة وتعديل',del:'حذف'};
R.users=function(){const us=users();
  return top('المستخدمون والصلاحيات',`<button class="btn p" data-a="newUser">+ مستخدم</button>`)+
  `<div class="card" style="margin-bottom:14px"><p class="muted" style="margin:0">${us.length?'كل مستخدم يدخل باسمه وكلمة مروره، ويرى الأقسام المسموح له بها فقط. المدير يرى كل شيء ويدير المستخدمين والإعدادات.':'لا يوجد مستخدمون بعد، والبرنامج مفتوح بدون تسجيل دخول. أضف أولاً حساب المدير، وبعدها سيطلب البرنامج تسجيل الدخول عند فتحه.'}</p><p class="muted small" style="margin:8px 0 0">ملاحظة: هذا قفل تنظيمي داخل الملف. من يملك الملف ويعرف التعامل مع المتصفح يستطيع تجاوزه، فلا تعتمد عليه لحماية بيانات حساسة.</p></div>`+
  table(['الاسم','اسم المستخدم','الدور','الأقسام','الصلاحيات',''],us.map(u=>`<tr><td><b>${esc(u.name)}</b>${CU?.id===u.id?' <span class="pill b">أنت</span>':''}</td><td class="num">${esc(u.username)}</td><td>${u.role==='admin'?'<span class="pill">مدير</span>':'<span class="pill m">مستخدم</span>'}</td><td class="small">${u.role==='admin'?'الكل':(u.perms?.views||[]).map(k=>VIEWS.find(v=>v[0]===k)?.[1]).filter(Boolean).join('، ')||'—'}</td><td class="small">${u.role==='admin'?'الكل':Object.keys(PERMN).filter(k=>u.perms?.[k]).map(k=>PERMN[k]).join('، ')||'عرض فقط'}</td><td><div class="acts"><button class="btn s" data-u="${esc(u.id)}">تعديل</button><button class="btn s d" data-ud="${esc(u.id)}">حذف</button></div></td></tr>`),'لا يوجد مستخدمون.')};
function userForm(u){const isNew=!u,first=!users().length;u=u||{role:first?'admin':'user',perms:{views:['dashboard'],edit:false,del:false}};
  openDlg(isNew?'إضافة مستخدم':'تعديل المستخدم',`<div class="form"><label>الاسم<input id="u_name" value="${esc(u.name)}"></label><label>اسم المستخدم *<input id="u_user" value="${esc(u.username)}" autocomplete="off"></label><label>كلمة المرور${isNew?' *':' (اتركها فارغة لعدم التغيير)'}<input id="u_pass" type="password" autocomplete="new-password"></label><label>الدور<select id="u_role"${first?' disabled':''}><option value="user"${u.role!=='admin'?' selected':''}>مستخدم</option><option value="admin"${u.role==='admin'?' selected':''}>مدير النظام</option></select></label></div>
  <div id="u_perms"><h3 style="margin:16px 0 8px">الأقسام التي يراها</h3><div class="form">${SECS.map(k=>`<label class="ck"><input type="checkbox" class="u_v" value="${k}"${(u.perms?.views||[]).includes(k)?' checked':''}> ${esc(VIEWS.find(v=>v[0]===k)[1])}</label>`).join('')}</div>
  <h3 style="margin:16px 0 8px">ما يستطيع فعله</h3><div class="form">${Object.entries(PERMN).map(([k,l])=>`<label class="ck"><input type="checkbox" id="u_${k}"${u.perms?.[k]?' checked':''}> ${l}</label>`).join('')}</div></div>${first?'<p class="muted small">أول مستخدم يكون مدير النظام.</p>':''}`,
  `<button class="btn p" id="u_save">حفظ</button><button class="btn" data-c>إلغاء</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  const tg=()=>{$('#u_perms').hidden=$('#u_role').value==='admin'};$('#u_role').onchange=tg;tg();
  $('#u_save').onclick=async()=>{const un=$('#u_user').value.trim(),pw=$('#u_pass').value,role=first?'admin':$('#u_role').value;
    if(!un)return $('#err').textContent='اكتب اسم المستخدم';if(isNew&&pw.length<4)return $('#err').textContent='كلمة المرور 4 أحرف على الأقل';
    if(users().some(x=>x.username===un&&x.id!==u.id))return $('#err').textContent='اسم المستخدم مستخدم من قبل';
    if(!isNew&&u.role==='admin'&&role!=='admin'&&users().filter(x=>x.role==='admin').length<2)return $('#err').textContent='يجب أن يبقى مدير واحد على الأقل';
    const o={...u,id:u.id||uid(),name:$('#u_name').value.trim()||un,username:un,role,perms:{views:[...document.querySelectorAll('.u_v:checked')].map(x=>x.value),edit:$('#u_edit').checked,del:$('#u_del').checked}};
    if(pw)o.pass=await hashPw(un,pw);else if(un!==u.username)return $('#err').textContent='عند تغيير اسم المستخدم اكتب كلمة المرور من جديد';
    const list=users().filter(x=>x.id!==o.id);list.push(o);await putSettings({users:list});
    if(first){CU=o;sessionStorage.setItem('dp.user',o.id)}else if(CU?.id===o.id)CU=o;
    dlg.close();toast('تم حفظ المستخدم');FORCE=true;render()}}
EXTRA.newUser=()=>userForm();
function bindUsers(){document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>userForm(users().find(u=>u.id===b.dataset.u)));
  document.querySelectorAll('[data-ud]').forEach(b=>b.onclick=()=>{const u=users().find(x=>x.id===b.dataset.ud);if(!u)return;
    if(u.role==='admin'&&users().filter(x=>x.role==='admin').length<2&&users().length>1)return toast('لا يمكن حذف آخر مدير');
    ask('حذف المستخدم '+u.username+'؟'+(users().length===1?' سيعود البرنامج مفتوحاً بدون تسجيل دخول.':''),async()=>{await putSettings({users:users().filter(x=>x.id!==u.id)});if(CU?.id===u.id){CU=null;sessionStorage.removeItem('dp.user')}toast('تم الحذف');FORCE=true;render()})})}
const _act2=act;act=async(a,id)=>{if(!allow(a))return toast('لا تملك صلاحية لهذا الإجراء');return _act2(a,id)};
const _put=put;put=async(col,obj)=>_put(col,CU&&!obj.by?{...obj,by:CU.username}:obj);

