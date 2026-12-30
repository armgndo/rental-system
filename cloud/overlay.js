/* ================= standalone build: Supabase backend (auth + shared data + realtime) ================= */
const SB_URL='https://epnbbbpfgcricjjmuohm.supabase.co',SB_KEY='sb_publishable_lt8m640Tgy4OUZV3qpgyMQ_qDiYmMRL';
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'dp.auth'}});
const EMAIL=u=>'dp.'+String(u).trim().toLowerCase()+'@alkhalidauto.com';
const UNRE=/^[a-z0-9._-]{2,30}$/;
let MEMBERS=[],AUTH='loading',HASM=true;
const toU=m=>m&&{id:m.user_id,username:m.username,name:m.name||m.username,role:m.role,perms:m.perms||{}};
async function loadMembers(){const{data,error}=await sb.from('members').select('*').order('created_at');if(error)throw error;MEMBERS=data||[];if(CU){const me=MEMBERS.find(m=>m.user_id===CU.id);CU=toU(me)||null;if(!CU){await sb.auth.signOut();location.reload()}}}

function makeDb(onErr){
  const cache={},subs={};let pend=new Set(),tm=0,loaded=false,started=false;
  const get=c=>cache[c]||(cache[c]=new Map());
  const snap=c=>{const m=get(c);if(c==='settings'){const d=m.get('main');return{exists:!!d,data:()=>d,metadata:{fromCache:false}}}return{docs:[...m.values()].map(d=>({data:()=>d})),metadata:{fromCache:false}}};
  const emit=c=>{if(!loaded)return;pend.add(c);if(!tm)tm=setTimeout(()=>{tm=0;const p=[...pend];pend.clear();p.forEach(c=>(subs[c]||[]).forEach(f=>f(snap(c))))},80)};
  async function loadAll(){const N=1000,fresh={};for(let from=0;;from+=N){const{data,error}=await sb.from('docs').select('col,id,data').order('col').order('id').range(from,from+N-1);if(error)throw error;data.forEach(r=>(fresh[r.col]||(fresh[r.col]=new Map())).set(r.id,r.data));if(data.length<N)break}
    for(const c of new Set([...Object.keys(cache),...Object.keys(fresh)]))cache[c]=fresh[c]||new Map();loaded=true;Object.keys(subs).forEach(emit)}
  function start(){if(started)return;started=true;
    sb.channel('docs-live').on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{if(p.eventType==='DELETE'){const o=p.old||{};if(o.col){get(o.col).delete(o.id);emit(o.col)}}else{const n=p.new;if(n&&n.col){get(n.col).set(n.id,n.data);emit(n.col)}}})
      .on('postgres_changes',{event:'*',schema:'public',table:'members'},()=>{loadMembers().then(()=>{FORCE=true;render()}).catch(()=>{})})
      .subscribe(st=>{if(st==='CHANNEL_ERROR'||st==='TIMED_OUT')setSync(false,'انقطع الاتصال — جارٍ إعادة المحاولة');if(st==='SUBSCRIBED'&&loaded)loadAll().then(()=>setSync(true,canWrite?'متصل — البيانات مشتركة مع فريقك':'عرض فقط')).catch(()=>{})});
    loadAll().catch(e=>{started=false;onErr&&onErr(e)});
    let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(hid&&Date.now()-hid>60000)loadAll().catch(()=>{})})}
  async function write(c,id,o){const{error}=await sb.from('docs').upsert({col:c,id:String(id),data:o,updated_at:new Date().toISOString()});if(error){error.code=error.code==='42501'?'denied':error.code;throw error}get(c).set(String(id),o);emit(c)}
  async function remove(c,id){const{error,count}=await sb.from('docs').delete({count:'exact'}).eq('col',c).eq('id',String(id));if(error)throw error;if(count===0)throw new Error('denied');get(c).delete(String(id));emit(c)}
  const ref=(c,id)=>({set:o=>write(c,id,o),delete:()=>remove(c,id),onSnapshot:(cb,err)=>{(subs[c]||(subs[c]=[])).push(cb);start();if(loaded)cb(snap(c))}});
  return{collection:c=>({doc:id=>ref(c,id),onSnapshot:(cb,err)=>{(subs[c]||(subs[c]=[])).push(cb);start();if(loaded)cb(snap(c))}}),doc:p=>{const[c,id]=p.split('/');return ref(c,id)},
    async bulkRows(rows){for(let i=0;i<rows.length;i+=400){const part=rows.slice(i,i+400);const{error}=await sb.from('docs').upsert(part);if(error)throw error;part.forEach(r=>get(r.col).set(r.id,r.data));setSync(true,'جارِ الرفع '+Math.min(i+400,rows.length)+' / '+rows.length)}[...new Set(rows.map(r=>r.col))].forEach(emit)}}}

bulk=async function(obj){if(mode!=='cloud')return 0;const rows=[];for(const c of COLS)for(const o of (obj[c]||[])){if(!o||o.id==null)continue;rows.push({col:c,id:String(o.id),data:o,updated_at:new Date().toISOString()})}
  await db.bulkRows(rows);setSync(true,'متصل — تمت المزامنة');return rows.length};

async function afterLogin(session){
  setSync(false,'جارٍ تحميل البيانات…');
  try{const{data,error}=await sb.from('members').select('*').order('created_at');if(error)throw error;MEMBERS=data||[]}catch(e){AUTH='error';FORCE=true;render();return}
  CU=toU(MEMBERS.find(m=>m.user_id===session.user.id))||null;
  if(!CU){AUTH='noaccess';FORCE=true;render();return}
  AUTH='in';db=makeDb(()=>setSync(false,'تعذّر تحميل البيانات — أعد فتح الصفحة'));mode='cloud';
  const timer=setTimeout(()=>setSync(false,'تعذّر الوصول للبيانات بعد — قد تكون قديمة'),15000);
  let got=0;
  COLS.forEach(c=>db.collection(c).onSnapshot(s=>{D[c]=s.docs.map(d=>d.data());if(++got>=COLS.length)clearTimeout(timer);setSync(true,canWrite?'متصل — البيانات مشتركة مع فريقك':'عرض فقط — لا تملك صلاحية التعديل');render()}));
  db.doc('settings/main').onSnapshot(s=>{SLOADED=true;if(s.exists){const x={...s.data()};delete x.users;S={...S,...x}}render()});
  FORCE=true;render()}

init=async function(){
  render();setSync(false,'جارٍ الاتصال…');
  let session=null;try{session=(await sb.auth.getSession()).data.session}catch(e){}
  sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT')location.reload()});
  if(session)return afterLogin(session);
  try{const{data}=await sb.rpc('has_members');HASM=data!==false}catch(e){}
  AUTH=HASM?'login':'setup';setSync(false,'لم يتم تسجيل الدخول');FORCE=true;render()};

restoreUser=function(){};
loginView=function(){
  if(AUTH==='loading')return '<p class="muted" style="margin:8vh auto;text-align:center">جارٍ التحميل…</p>';
  if(AUTH==='error')return `<div class="card" style="max-width:440px;margin:8vh auto"><h2>تعذّر الاتصال</h2><p class="muted">تحقق من الإنترنت ثم أعد فتح الصفحة.</p><button class="btn p" onclick="location.reload()">إعادة المحاولة</button></div>`;
  if(AUTH==='noaccess')return `<div class="card" style="max-width:440px;margin:8vh auto"><h2>الحساب غير مفعّل</h2><p class="muted">هذا الحساب لا يملك صلاحية الدخول. اطلب من مدير النظام إضافتك.</p><button class="btn" id="lg_out">خروج</button></div>`;
  const setup=AUTH==='setup';
  return `<div class="card" style="max-width:420px;margin:8vh auto"><h2 style="margin-bottom:6px">${setup?'إنشاء حساب المدير':'تسجيل الدخول'}</h2><p class="muted">${setup?'هذه أول مرة يُفتح فيها البرنامج. أنشئ حساب مدير النظام، وبعدها تضيف الموظفين من قسم «المستخدمون».':'أدخل اسم المستخدم وكلمة المرور.'}</p><div class="form" style="grid-template-columns:1fr">${setup?'<label>الاسم<input id="lg_n" autocomplete="name"></label>':''}<label>اسم المستخدم (بالإنجليزية)<input id="lg_u" autocomplete="username" autocapitalize="none" dir="ltr"></label><label>كلمة المرور${setup?' (6 أحرف على الأقل)':''}<input id="lg_p" type="password" autocomplete="${setup?'new-password':'current-password'}" dir="ltr"></label></div><div class="err" id="lg_err"></div><div class="bar" style="margin-top:10px"><button class="btn p" id="lg_go">${setup?'إنشاء الحساب والدخول':'دخول'}</button></div></div>`};
bindLogin=function(){
  const o=$('#lg_out');if(o)o.onclick=logout;const g=$('#lg_go');if(!g)return;const err=t=>$('#lg_err').textContent=t;
  const go=async()=>{const u=$('#lg_u').value.trim().toLowerCase(),p=$('#lg_p').value;if(!u||!p)return err('اكتب اسم المستخدم وكلمة المرور');g.disabled=true;
    try{if(AUTH==='setup'){if(!UNRE.test(u)){g.disabled=false;return err('اسم المستخدم: حروف إنجليزية صغيرة وأرقام فقط')}if(p.length<6){g.disabled=false;return err('كلمة المرور 6 أحرف على الأقل')}
        let r=await sb.auth.signUp({email:EMAIL(u),password:p});if(r.error&&/already/i.test(r.error.message))r=await sb.auth.signInWithPassword({email:EMAIL(u),password:p});if(r.error)throw r.error;
        if(!r.data.session){g.disabled=false;return err('يجب إيقاف خيار «Confirm email» في إعدادات Supabase أولاً')}
        const c=await sb.rpc('claim_admin',{p_username:u,p_name:($('#lg_n').value.trim()||u)});if(c.error)throw c.error;if(c.data!==true){await sb.auth.signOut();return}
        return afterLogin(r.data.session)}
      const r=await sb.auth.signInWithPassword({email:EMAIL(u),password:p});if(r.error){g.disabled=false;return err(/invalid/i.test(r.error.message)?'اسم المستخدم أو كلمة المرور غير صحيحة':'تعذّر الدخول: '+r.error.message)}
      afterLogin(r.data.session)}catch(e){g.disabled=false;err('حدث خطأ: '+(e.message||e))}};
  g.onclick=go;$('#lg_p').onkeydown=e=>{if(e.key==='Enter')go()};$('#lg_u').focus()};
logout=async function(){try{await sb.auth.signOut()}catch(e){}location.hash='';location.reload()};

R.users=function(){const us=users();
  return top('المستخدمون والصلاحيات',`<button class="btn p" data-a="newUser">+ مستخدم</button>`)+
  `<div class="card" style="margin-bottom:14px"><p class="muted" style="margin:0">كل موظف يدخل باسم المستخدم وكلمة المرور الخاصة به، ويرى الأقسام المسموح له بها فقط. الصلاحيات محمية في قاعدة البيانات نفسها. المدير يرى كل شيء ويدير المستخدمين والإعدادات.</p></div>`+
  table(['الاسم','اسم المستخدم','الدور','الأقسام','الصلاحيات',''],us.map(u=>`<tr><td><b>${esc(u.name)}</b>${CU?.id===u.id?' <span class="pill b">أنت</span>':''}</td><td class="num">${esc(u.username)}</td><td>${u.role==='admin'?'<span class="pill">مدير</span>':'<span class="pill m">مستخدم</span>'}</td><td class="small">${u.role==='admin'?'الكل':(u.perms?.views||[]).map(k=>VIEWS.find(v=>v[0]===k)?.[1]).filter(Boolean).join('، ')||'—'}</td><td class="small">${u.role==='admin'?'الكل':Object.keys(PERMN).filter(k=>u.perms?.[k]).map(k=>PERMN[k]).join('، ')||'عرض فقط'}</td><td><div class="acts"><button class="btn s" data-u="${esc(u.id)}">تعديل</button>${CU?.id===u.id?'':`<button class="btn s d" data-ud="${esc(u.id)}">حذف</button>`}</div></td></tr>`),'لا يوجد مستخدمون.')};
userForm=function(u){const isNew=!u;u=u||{role:'user',perms:{views:['dashboard'],edit:false,del:false}};
  openDlg(isNew?'إضافة مستخدم':'تعديل المستخدم',`<div class="form"><label>الاسم<input id="u_name" value="${esc(u.name)}"></label><label>اسم المستخدم (بالإنجليزية) *<input id="u_user" value="${esc(u.username)}" autocomplete="off" autocapitalize="none" dir="ltr"${isNew?'':' disabled'}></label><label>كلمة المرور${isNew?' * (6 أحرف على الأقل)':' (اتركها فارغة لعدم التغيير)'}<input id="u_pass" type="password" autocomplete="new-password" dir="ltr"></label><label>الدور<select id="u_role"${CU?.id===u.id?' disabled':''}><option value="user"${u.role!=='admin'?' selected':''}>مستخدم</option><option value="admin"${u.role==='admin'?' selected':''}>مدير النظام</option></select></label></div>
  <div id="u_perms"><h3 style="margin:16px 0 8px">الأقسام التي يراها</h3><div class="form">${SECS.map(k=>`<label class="ck"><input type="checkbox" class="u_v" value="${k}"${(u.perms?.views||[]).includes(k)?' checked':''}> ${esc(VIEWS.find(v=>v[0]===k)[1])}</label>`).join('')}</div>
  <h3 style="margin:16px 0 8px">ما يستطيع فعله</h3><div class="form">${Object.entries(PERMN).map(([k,l])=>`<label class="ck"><input type="checkbox" id="u_${k}"${u.perms?.[k]?' checked':''}> ${l}</label>`).join('')}</div></div>`,
  `<button class="btn p" id="u_save">حفظ</button><button class="btn" data-c>إلغاء</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  const tg=()=>{$('#u_perms').hidden=$('#u_role').value==='admin'};$('#u_role').onchange=tg;tg();
  $('#u_save').onclick=async()=>{const E=t=>$('#err').textContent=t,b=$('#u_save');const un=$('#u_user').value.trim().toLowerCase(),pw=$('#u_pass').value,role=CU?.id===u.id?u.role:$('#u_role').value;
    if(isNew&&!UNRE.test(un))return E('اسم المستخدم: حروف إنجليزية صغيرة وأرقام فقط');if((isNew||pw)&&pw.length<6)return E('كلمة المرور 6 أحرف على الأقل');
    if(isNew&&users().some(x=>x.username===un))return E('اسم المستخدم مستخدم من قبل');
    const row={name:$('#u_name').value.trim()||un,role,perms:{views:[...document.querySelectorAll('.u_v:checked')].map(x=>x.value),edit:$('#u_edit').checked,del:$('#u_del').checked}};
    b.disabled=true;
    try{if(isNew){const tmp=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false,storageKey:'dp.tmp'}});
        const r=await tmp.auth.signUp({email:EMAIL(un),password:pw});if(r.error)throw r.error;const id=r.data.user?.id;if(!id)throw new Error('no user');
        const{error}=await sb.from('members').insert({user_id:id,username:un,...row});if(error)throw error}
      else{const{error}=await sb.from('members').update(row).eq('user_id',u.id);if(error)throw error;
        if(pw){const r=await sb.rpc('admin_set_password',{p_user:u.id,p_password:pw});if(r.error)throw r.error}}
      await loadMembers();dlg.close();toast('تم حفظ المستخدم');FORCE=true;render()}
    catch(e){b.disabled=false;E(/already|registered/i.test(e.message||'')?'اسم المستخدم مستخدم من قبل':'تعذّر الحفظ: '+(e.message||e))}}};
bindUsers=function(){document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>userForm(users().find(u=>u.id===b.dataset.u)));
  document.querySelectorAll('[data-ud]').forEach(b=>b.onclick=()=>{const u=users().find(x=>x.id===b.dataset.ud);if(!u)return;
    if(u.role==='admin'&&users().filter(x=>x.role==='admin').length<2)return toast('لا يمكن حذف آخر مدير');
    ask('حذف المستخدم '+u.username+'؟ لن يستطيع الدخول بعد الآن.',async()=>{const r=await sb.rpc('admin_delete_user',{p_user:u.id});if(r.error)return toast('تعذّر الحذف');await loadMembers();toast('تم الحذف');FORCE=true;render()})})};

if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

addEventListener('hashchange',()=>{Q.q='';render();scrollTo(0,0)});
applyLang();init();
}
