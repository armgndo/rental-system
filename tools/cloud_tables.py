# Supabase version on the relational tables (db/*.sql), with the speed fixes
# usage: cloud_tables.py IN.html OUT.html
# test build for the new relational tables: same program, new storage layer
import os,sys,tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IN,OUT=sys.argv[1],sys.argv[2]
TMPOV=os.path.join(tempfile.gettempdir(),'ov_tables.js')
src=open(os.path.join(ROOT,'tools','cloud_docs.py')).read()
sys.argv=['x',IN,OUT]
ov=open(os.path.join(ROOT,'cloud','overlay.js'),encoding='utf-8').read()
def o(a,b,n=1):
    global ov
    assert ov.count(a)==n,(a[:70],ov.count(a));ov=ov.replace(a,b)
o("const SB_URL='https://epnbbbpfgcricjjmuohm.supabase.co',SB_KEY='sb_publishable_lt8m640Tgy4OUZV3qpgyMQ_qDiYmMRL';",
  "const SB_URL=window.SB_URL_TEST||'https://jwvhxiayagsrtrfpholj.supabase.co',SB_KEY='sb_publishable_4eUFa6C3mM60qFM8wTeecw_oeQIBNJK';")
o("storageKey:'dp.auth'}});","storageKey:'dp.auth3'},db:{schema:'rental'}});")
o("storageKey:'dp.tmp'}});","storageKey:'dp.tmp3'},db:{schema:'rental'}});")
# storage layer: every collection pages through get_docs; saves go through put_doc / del_doc
o("async function loadAll(){const N=1000,fresh={};for(let from=0;;from+=N){const{data,error}=await sb.from('docs').select('col,id,data').order('col').order('id').range(from,from+N-1);if(error)throw error;data.forEach(r=>(fresh[r.col]||(fresh[r.col]=new Map())).set(r.id,r.data));if(data.length<N)break}",
  "async function loadAll(){const N=1000,fresh={};await Promise.all([...COLS,'settings'].map(async c=>{const m=fresh[c]=new Map();let after='';for(;;){const{data,error}=await sb.rpc('get_docs',{col:c,after,n:N});if(error)throw error;data.forEach(r=>m.set(r.id,r.doc));if(data.length<N)break;after=data[data.length-1].id}}));")
o("sb.channel('docs-live').on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{if(p.eventType==='DELETE'){const o=p.old||{};if(o.col){get(o.col).delete(o.id);emit(o.col)}}else{const n=p.new;if(n&&n.col){get(n.col).set(n.id,n.data);emit(n.col)}}})",
  "sb.channel('rental-live').on('postgres_changes',{event:'*',schema:'rental'},p=>{const t=p.table,o=p.old||{},n=p.new||{};if(t==='members')return;const c=t==='docs'?(n.col||o.col):t==='settings'?'settings':t;if(!c)return;const id=t==='settings'?'main':(n.id||o.id);if(p.eventType==='DELETE'){if(id){get(c).delete(id);emit(c)}return}const d=t==='docs'?n.data:t==='settings'?n.data:(n.doc&&{...n.doc,_v:n.version});if(d&&id){get(c).set(id,d);emit(c)}})")
o(".on('postgres_changes',{event:'*',schema:'public',table:'members'}",".on('postgres_changes',{event:'*',schema:'rental',table:'members'}")
o("async function write(c,id,o){const{error}=await sb.from('docs').upsert({col:c,id:String(id),data:o,updated_at:new Date().toISOString()});if(error){error.code=error.code==='42501'?'denied':error.code;throw error}get(c).set(String(id),o);emit(c)}",
  "const VV={};async function write(c,id,o){o={...o,id:o.id??String(id)};const k=c+':'+id,m=VV[k];if(m&&o._v!=null&&m.old.has(o._v))o._v=m.cur;const sent=o._v;const{data,error}=await sb.rpc('put_doc',{col:c,d:o});if(error)throw arErr(error);if(data&&data.version!=null){o._v=data.version;const x=VV[k]||(VV[k]={old:new Set(),cur:null});if(sent!=null)x.old.add(sent);x.cur=data.version}get(c).set(String(id),o);emit(c)}")
o("async function remove(c,id){const{error,count}=await sb.from('docs').delete({count:'exact'}).eq('col',c).eq('id',String(id));if(error)throw error;if(count===0)throw new Error('denied');get(c).delete(String(id));emit(c)}",
  "async function remove(c,id){const{error}=await sb.rpc('del_doc',{col:c,rid:String(id)});if(error)throw arErr(error);get(c).delete(String(id));emit(c)}")
o("async bulkRows(rows){for(let i=0;i<rows.length;i+=400){const part=rows.slice(i,i+400);const{error}=await sb.from('docs').upsert(part);if(error)throw error;part.forEach(r=>get(r.col).set(r.id,r.data));setSync(true,'جارِ الرفع '+Math.min(i+400,rows.length)+' / '+rows.length)}[...new Set(rows.map(r=>r.col))].forEach(emit)}}}",
  "async bulkRows(rows){const by={};rows.forEach(r=>(by[r.col]||(by[r.col]=[])).push(r.data));let done=0;for(const c of IMPORT_ORDER(Object.keys(by))){const a=c==='accounts'?acctOrder(by[c]):by[c];for(let i=0;i<a.length;i+=300){const part=a.slice(i,i+300);const{error}=await sb.rpc('put_docs',{col:c,ds:part});if(error)throw arErr(error);done+=part.length;setSync(true,'جارِ الرفع '+done+' / '+rows.length)}}await loadAll()}}}")
# friendly Arabic errors from the server rules
o("\nbulk=async function(obj){","""
function arErr(e){const m=String(e&&e.message||e||''),c=e&&e.code;let t='تعذّر الحفظ';
  if(/EDIT_CONFLICT/.test(m))t='السجل ده اتعدّل من موظف تاني — اقفل وافتحه تاني';
  else if(c==='P0002'||/السنة مقفلة/.test(m))t=m.replace(/^.*?(السنة مقفلة)/,'$1');
  else if(/cars_plate_active/.test(m))t='اللوحة دي متسجلة لسيارة تانية في الأسطول';
  else if(/cars_chassis_active/.test(m))t='رقم الشاسيه ده متسجل لسيارة تانية في الأسطول';
  else if(/contracts_one_open/.test(m))t='السيارة دي عليها عقد مفتوح';
  else if(/payments_no/.test(m))t='رقم السند ده مستخدم';
  else if(/invoices_company_id_no_key/.test(m))t='رقم الفاتورة ده مستخدم';
  else if(/contracts_company_id_no_key/.test(m))t='رقم العقد ده مستخدم';
  else if(c==='23503'&&/delete/i.test(m))t='مينفعش يتحذف: عليه حركات مرتبطة بيه';
  else if(c==='23503')t='مرتبط بسجل مش موجود (عميل أو سيارة أو حساب)';
  else if(c==='P0001'||c==='P0004'||c==='P0003')t=m;
  else if(c==='42501'||/denied|row-level/.test(m))t='ليست لديك صلاحية';
  const x=new Error(t);x.code=c;x.ar=t;x.raw=m;return x}
const IMPORT_ORDER=cs=>{const f=['accounts','customers','cars','contracts','invoices','payments','expenses','fines','journal','moves','cases','notes','entries'];return [...f.filter(c=>cs.includes(c)),...cs.filter(c=>!f.includes(c))]};
function acctOrder(A){const out=[],done=new Set();let g=0;while(out.length<A.length&&g++<30)for(const a of A)if(!done.has(a.id)&&(!a.parent||done.has(a.parent)||!A.some(x=>x.id===a.parent))){out.push(a);done.add(a.id)}A.forEach(a=>{if(!done.has(a.id))out.push(a)});return out}
bulk=async function(obj){""")
o("bulk=async function(obj){if(mode!=='cloud')return 0;const rows=[];for(const c of COLS)for(const o of (obj[c]||[])){if(!o||o.id==null)continue;rows.push({col:c,id:String(o.id),data:o,updated_at:new Date().toISOString()})}",
  "bulk=async function(obj){if(mode!=='cloud')return 0;const rows=[];for(const c of COLS)for(const o of (obj[c]||[])){if(!o||o.id==null)continue;rows.push({col:c,id:String(o.id),data:o})}")
open(TMPOV,'w',encoding='utf-8').write(ov)
src=src.replace("open(os.path.join(ROOT,'cloud','overlay.js'),encoding='utf-8')","open(TMPOV,encoding='utf-8')")
src=src.replace("print(len(s))","").replace("storageKey:'dp.auth'}});\",\"","storageKey:'dp.auth3'},db:{schema:'rental'}});\",\"").replace("storageKey:'dp.auth'}});try{","storageKey:'dp.auth3'},db:{schema:'rental'}});try{")
# server errors reach the user in Arabic
src+='''
s=open(OUT,encoding='utf-8').read()
a="toast(e&&e.code==='quota_exceeded'?'امتلأت مساحة قاعدة البيانات':'تعذّر الحفظ: ليست لديك صلاحية التعديل');throw e"
assert s.count(a)==1;s=s.replace(a,"toast(e&&e.ar?e.ar:e&&e.code==='quota_exceeded'?'امتلأت مساحة قاعدة البيانات':'تعذّر الحفظ: ليست لديك صلاحية التعديل');throw e")
a="catch(e){toast('تعذّر الحذف');throw e}"
assert s.count(a)==1;s=s.replace(a,"catch(e){toast(e&&e.ar?e.ar:'تعذّر الحذف');throw e}")
a="catch(e){toast('تعذّر حفظ الإعدادات');throw e}"
assert s.count(a)==1;s=s.replace(a,"catch(e){toast(e&&e.ar?e.ar:'تعذّر حفظ الإعدادات');throw e}")
a="for(const c of COLS){setSync(true,'جارٍ مسح '+c);const{error}=await sb.from('docs').delete().eq('col',c);if(error)throw error}"
assert s.count(a)==1,s.count(a);s=s.replace(a,"{setSync(true,'جارٍ مسح البيانات القديمة');const{error}=await sb.rpc('wipe_data');if(error)throw arErr(error)}")
# phase 4: fast lookups (perf4.js replaces byId, which searched the whole list every time)
a="const byId=(c,id)=>D[c].find(x=>x.id===id);"
assert s.count(a)==1
s=s.replace(a,open(os.path.join(ROOT,'cloud','perf4.js'),encoding='utf-8').read())
s=s.replace('<title>','<title>[تجريبي - جداول] ',1)
open(OUT,'w',encoding='utf-8').write(s)
print('built',len(s))
'''
exec(src)
exec(open(os.path.join(ROOT,'tools','patch_perf.py'),encoding='utf-8').read())
