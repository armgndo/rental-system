/* ---------- data store: shared cloud db when available, browser storage otherwise ---------- */
const COLS=['cars','customers','contracts','payments','expenses','fines','invoices','journal'];
const D={};COLS.forEach(c=>D[c]=[]);
let db=null,mode='local',canWrite=true;
const LS='drivepro.v1';
const loadLocal=()=>{try{const o=JSON.parse(localStorage.getItem(LS)||'{}');COLS.forEach(c=>D[c]=Array.isArray(o[c])?o[c]:[]);if(o.settings)S={...S,...o.settings}}catch(e){}};
const saveLocal=()=>{try{const o={settings:S};COLS.forEach(c=>o[c]=D[c]);localStorage.setItem(LS,JSON.stringify(o))}catch(e){toast('تعذّر الحفظ في المتصفح')}};
async function put(col,obj){
  obj={...obj};if(!obj.id)obj.id=uid();obj.updated=Date.now();
  if(mode==='cloud'){try{await db.collection(col).doc(obj.id).set(obj)}catch(e){toast(e&&e.code==='quota_exceeded'?'امتلأت مساحة قاعدة البيانات':'تعذّر الحفظ: ليست لديك صلاحية التعديل');throw e}}
  else{const a=D[col],i=a.findIndex(x=>x.id===obj.id);i<0?a.push(obj):a[i]=obj;saveLocal();render()}
  return obj}
async function del(col,id){
  if(mode==='cloud'){try{await db.collection(col).doc(id).delete()}catch(e){toast('تعذّر الحذف');throw e}}
  else{D[col]=D[col].filter(x=>x.id!==id);saveLocal();render()}}
async function putSettings(o){S={...S,...o};if(mode==='cloud'){try{await db.doc('settings/main').set(S)}catch(e){toast('تعذّر حفظ الإعدادات');throw e}}else{saveLocal()}render()}
const setSync=(ok,t)=>{const e=$('#sync');e.classList.toggle('ok',ok);e.querySelector('span').textContent=t};

let rq=0;const render=()=>{cancelAnimationFrame(rq);rq=requestAnimationFrame(draw)};
async function init(){
  if(!window.claude||!window.claude.use){mode='local';loadLocal();setSync(true,'محفوظ في هذا الجهاز');render();autoFleet().then(autoPaid);return}
  render();
  try{db=await window.claude.use('db')}catch(e){db=null}
  if(!db){mode='local';loadLocal();setSync(false,'بدون سحابة — محفوظ في هذا المتصفح');render();autoFleet().then(autoPaid);return}
  mode='cloud';setSync(false,'جارٍ تحميل البيانات…');
  try{const u=await window.claude.use('user');if(u){const w=await u.can('data.write');if(w===false){canWrite=false;BASEW=false}}}catch(e){}
  const timer=setTimeout(()=>setSync(false,'تعذّر الوصول للبيانات بعد — قد تكون قديمة'),10000);
  let got=0;
  COLS.forEach(c=>db.collection(c).onSnapshot(s=>{D[c]=s.docs.map(d=>d.data());if(!s.metadata.fromCache&&++got>=COLS.length){clearTimeout(timer)}if(!s.metadata.fromCache)setSync(true,canWrite?'متصل — البيانات مشتركة مع فريقك':'عرض فقط — لا تملك صلاحية التعديل');render()},e=>{clearTimeout(timer);setSync(false,'انقطع الاتصال بالبيانات')}));
  db.doc('settings/main').onSnapshot(s=>{SLOADED=true;if(s.exists)S={...S,...s.data()};render()},()=>{});
}

